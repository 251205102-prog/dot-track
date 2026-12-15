"""Check a built, clean working tree or stage a manually approved Pages demo."""
import hashlib
import io
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
ASSETS = {'index.html', 'style.css', 'cpu.js', 'motion.js', 'tunnel.js', 'game.js'}
FILES = {'src/' + name for name in ASSETS} | {
    '.gitattributes', '.gitignore', 'README.md', 'CONTRIBUTING.md', 'SECURITY.md',
    'THIRD_PARTY_NOTICES.md', 'PROVENANCE.md', 'ROADMAP.md', 'build.cjs', 'serve.cjs', 'test.cjs',
    '.github/workflows/ci.yml', '.github/workflows/pages.yml', 'tools/pages.py'
}
LICENSE_HASH = '0d96a4ff68ad6d4b6f1f30f713b18d5184912ba8dd389f86aa7710db079abcb0'
APPROVED = 'Release status: AGPL-3.0-only approved.'
REVIEW = 'Release status: review only (no license granted).'
SECRET_TEXT = re.compile(
    rb'-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----|'
    rb'\b(?:sb_(?:secret|publishable)_[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9_]{25,}|'
    rb'github_pat_[A-Za-z0-9_]{25,}|GOCSPX-[A-Za-z0-9_-]{20,}|(?:AKIA|ASIA)[A-Z0-9]{16})\b|'
    rb'postgres(?:ql)?://[^\s/:@]+:[^\s/@]+@'
)


def require(ok, message):
    if not ok:
        raise ValueError(message)


def check_files(files, stage):
    require(set(files) in (FILES, FILES | {'LICENSE'}), 'Review the source file list')
    for name, data in files.items():
        require(not SECRET_TEXT.search(data), 'Credential-like value in ' + name)
    lines = files['README.md'].decode().splitlines()
    if stage or 'LICENSE' in files:
        require(APPROVED in lines and REVIEW not in lines, 'Approval missing in README')
        require(hashlib.sha256(files.get('LICENSE', b'')).hexdigest() == LICENSE_HASH,
                'Missing or mismatched approved LICENSE')
    else:
        require(REVIEW in lines and APPROVED not in lines, 'Review status missing')


def snapshot(root):
    files = {}
    for folder in ('', 'src', '.github', '.github/workflows', 'tools'):
        for item in (root / folder).iterdir():
            path = item.relative_to(root).as_posix()
            require(not item.is_symlink(), 'No symlinks allowed')
            if path in ('.git', 'dist', 'src', '.github', '.github/workflows', 'tools'):
                require(item.is_dir(), 'Expected directory')
                continue
            require(path in FILES | {'LICENSE'} and item.is_file(), 'Unreviewed source path')
            files[path] = item.read_bytes()
    return files


def make_site(files, built, sha):
    require(re.fullmatch('[0-9a-f]{40}', sha), 'Invalid commit')
    require(set(built) == ASSETS | {'_headers'}, 'Unexpected build output')
    site = {name: built[name] for name in ASSETS}
    for name, data in site.items():
        if name != 'index.html':
            require(data == files['src/' + name].replace(b'\r\n', b'\n'), 'Stale build')
        require(not re.search(rb'@font-face|@import|url\s*\(|(?:https?|wss?):|\b(?:href|src)\s*=\s*["\x27]/', data, re.I),
                'External or absolute asset reference')
    html = built['index.html'].decode()
    require(html.count('</footer>') == 1 and "connect-src 'none'" in html, 'Missing footer or CSP')
    prefix = 'dot-track-' + sha
    archive = io.BytesIO()
    with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as z:
        for name in sorted(files):
            z.writestr(prefix + '/' + name, files[name])
    with zipfile.ZipFile(archive) as z:
        require({p: z.read(prefix + '/' + p) for p in files} == files, 'ZIP verification failed')
    site[prefix + '.zip'] = archive.getvalue()
    site['LICENSE.txt'] = files['LICENSE']
    links = (f'<br><a href="./{prefix}.zip" download>対応ソース / Source ZIP ({sha[:10]})</a>'
             ' · <a href="./LICENSE.txt">AGPL-3.0-only</a>')
    site['index.html'] = html.replace('</footer>', links + '</footer>').encode()
    site['style.css'] += b'\nfooter a {color:#5bebcf;text-decoration:underline}\n'
    return site


def main():
    require(sys.argv[1:] in (['--check'], ['--stage']), 'Use --check or --stage')
    stage = sys.argv[1] == '--stage'
    files = snapshot(ROOT)
    check_files(files, stage)
    dist = ROOT / 'dist'
    built = {}
    for item in dist.iterdir():
        require(item.name in ASSETS | {'_headers'} and not item.is_symlink() and
                item.is_file() and item.stat().st_nlink == 1, 'Unexpected output')
        built[item.name] = item.read_bytes()
    rendered = json.loads(subprocess.check_output([
        'node', '-e',
        'process.stdout.write(JSON.stringify(Object.fromEntries(require("./build.cjs").render().output)))'
    ], cwd=ROOT))
    require(built == {name: value.encode() for name, value in rendered.items()},
            'Stale output; run node build.cjs first')
    if not stage:
        # Exercise the ZIP and relative links in memory; no grant, no output site.
        sample = {**files, 'LICENSE': files.get('LICENSE', b'TEST FIXTURE')}
        demo = make_site(sample, built, '0' * 40)
        for name in ('dot-track-' + '0' * 40 + '.zip', 'LICENSE.txt'):
            require(f'href="./{name}"'.encode() in demo['index.html'], 'Broken download')
        print('Source inventory, offline build, ZIP and project-relative links OK')
        return

    def git(*args):
        return subprocess.check_output(['git', *args], cwd=ROOT)

    sha = git('rev-parse', 'HEAD').decode().strip()
    require(os.environ.get('GITHUB_SHA') == sha and os.environ.get('APPROVAL') == 'PUBLISH ' + sha
            and os.environ.get('GITHUB_REF') == 'refs/heads/main'
            and os.environ.get('GITHUB_EVENT_NAME') == 'workflow_dispatch', 'Unapproved dispatch')
    require(set(git('ls-tree', '-r', '--name-only', '-z', sha).decode().split('\0')[:-1]) == set(files),
            'Unexpected commit tree')
    for path, data in files.items():
        require(git('show', sha + ':' + path) == data, 'Working tree differs from commit')
    site = make_site(files, built, sha)
    out = dist / 'demo'
    out.mkdir()
    for name, data in site.items():
        (out / name).write_bytes(data)


if __name__ == '__main__':
    main()
