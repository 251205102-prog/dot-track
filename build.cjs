'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const js = ['cpu.js','motion.js','tunnel.js','game.js'];
const files = [...js,'index.html','style.css'];
const hash = text => 'sha256-' + createHash('sha256').update(text).digest('base64');
const forbidden = /(?:https?|wss?|data|blob|javascript):|\/\/\w+\.|\.(png|webp|jpe?g|gif|svg|ico|avif)\b|<\s*(?:img|svg|iframe|base|object|embed|audio|video)\b|url\s*\(|@import|\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|RTCPeerConnection|Worker|importScripts|localStorage|sessionStorage|indexedDB|supabase|PeerJS|service_role|sb_secret_)\b|\bimport\s*\(|\bwindow\.open\b|\blocation\s*[.=]|\x00/i;
function exactDir(dir, names) {
  if (!fs.lstatSync(dir).isDirectory()) throw Error('Not a directory: '+dir);
  for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
    if (!entry.isFile() || !names.includes(entry.name)) throw Error('Unexpected file: '+entry.name);
  }
}
function render(root=__dirname) {
  const dir = path.join(root,'src');
  exactDir(dir,files);
  const output = new Map();
  for (const name of files) {
    const source = fs.readFileSync(path.join(dir,name),'utf8').replace(/\r\n?/g,'\n');
    if (forbidden.test(source)) throw Error('Unexpected reference: '+name);
    output.set(name,source);
  }
  let html = output.get('index.html');
  const hashes = [];
  for (const name of js) {
    const opening = '<script defer src="'+name+'">';
    const integrity = hash(output.get(name));
    if (html.split(opening).length !== 2) throw Error('Check script tag: '+name);
    html = html.replace(opening, '<script defer integrity="'+integrity+'" src="'+name+'">');
    hashes.push("'"+integrity+"'");
  }
  const base = "default-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none'; script-src ";
  const policy = base + hashes.join(' ') + "; style-src 'self'";
  if (!html.includes(base+"'self'; style-src 'self'") || (html.match(/<script/gi)||[]).length !== js.length) throw Error('Check policy and script list');
  output.set('index.html', html.replace(base+"'self'; style-src 'self'",policy));
  const csp = policy + "; frame-ancestors 'none'";
  output.set('_headers','/*\n  Content-Security-Policy: '+csp+'\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n');
  return {output,csp};
}
if (require.main === module) {
  if (process.argv.length !== 2) throw Error('Offline build takes no options');
  const {output} = render();
  const dir = path.join(__dirname,'dist');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir);
  exactDir(dir,[...output.keys()]);
  for (const [name,body] of output) {
    const file = path.join(dir,name);
    if (fs.existsSync(file) && fs.lstatSync(file).nlink !== 1) throw Error('Unexpected link');
    fs.writeFileSync(file,body);
  }
  console.log('Offline build: dist/');
}
module.exports = {render};
