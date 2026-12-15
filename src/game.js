'use strict';
const id = name => document.getElementById(name);
const ctx = document.querySelector('canvas').getContext('2d');
const next = id('next');
const level = id('level');
const veil = id('veil');
const comfort = id("comfort");
comfort.checked = matchMedia("(prefers-reduced-motion: reduce)").matches;
let round = 0, player = 0, cpu = 0;
const tiers = new Map([['1',0], ['4',1], ['7',2], ['10',3]]);
let slots, chips, target, answer, cpuPick;
const tier = () => tiers.get(level.value) ?? 0;
// Separate state for the shuffle and observer. This is game randomness.
function roundRandom() {
  let state = 1 + Math.floor(Math.random() * 2147483646);
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}
let accepting = false;

function draw(mark = null) {
  ctx.clearRect(0, 0, 960, 400);
  for (const chip of chips) {
    ctx.beginPath();
    ctx.arc(chip.x, chip.y, 57, 0, Math.PI * 2);
    ctx.fillStyle = chip === mark ? '#ffcd64' : '#5bebcf';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(chip.x, chip.y, 40, 0, Math.PI * 2);
    ctx.fillStyle = chip === mark ? '#fff7db' : '#173b55';
    ctx.fill();
  }
}

function setup() {
  const count = [3,4,4,5][tier()];
  slots = Array.from({length:count}, (_,i) => ({x:(i+.5)*960/count,y:200}));
  chips = slots.map(p => ({...p}));
  id('choices').replaceChildren(...slots.map((_,i) => {
    const button = document.createElement('button');
    button.textContent = String(i+1);
    button.disabled = true;
    button.onclick = () => guess(i);
    return button;
  }));
  draw();
}

function allow(value) {
  accepting = value;
  for (const button of id('choices').children) button.disabled = !value;
}

function scoreboard() {
  id('score').textContent = 'YOU ' + player + ' : ' + cpu + ' CPU';
  id('round').textContent = 'ROUND 0' + round + ' / 04';
}

function start() {
  if (round === 4) round = player = cpu = 0;
  round++;
  scoreboard();
  comfort.disabled = level.disabled = next.disabled = true;
  next.textContent = '追跡中';
  setup();
  const plan = TrackMotion.schedule(tier(), roundRandom());
  target = chips[plan.highlight];
  const observer = TrackCPU.makeObserver(tier(), {x:target.x, y:target.y}, roundRandom());
  const effect = TrackVeil.create(veil, {
    reduced: comfort.checked,
    mode: ['none','none','tunnel','dark'][tier()],
    now: () => performance.now()
  });
  draw(target);
  id('message').textContent = '黄色のコマを覚えよう';
  id('hint').textContent = '動きが止まるまで待ってください。';
  setTimeout(() => {
    id('message').textContent = 'どこへ移動する？';
    function move(i) {
      const action = plan.rounds[i];
      const place = TrackMotion.prepare(slots, action);
      const started = performance.now();
      if (i === Math.floor(plan.rounds.length/2)) effect.begin();
      function frame(now) {
        const t = Math.min(1, Math.max(0, (now - started)/action.ms));
        const hidden = effect.obscured(now);
        place(chips,t);
        draw();
        const positions = chips.map(({x,y}) => ({x,y})).sort((a,b) => a.x-b.x);
        if (!hidden) observer.sample(now,positions);
        if (t < 1) return requestAnimationFrame(frame);
        chips.sort((a,b) => a.x-b.x);
        if (i+1 < plan.rounds.length) return move(i+1);
        effect.clear();
        answer = chips.indexOf(target);
        cpuPick = observer.pick(positions);
        id('message').textContent = '左から何番目？';
        id('hint').textContent = '番号を選んで答え合わせ。';
        next.textContent = '回答待ち';
        allow(true);
      }
      requestAnimationFrame(frame);
    }
    move(0);
  }, 1300);
}

function guess(i) {
  if (!accepting || !slots[i]) return;
  allow(false);
  player += Number(i === answer);
  cpu += Number(cpuPick === answer);
  draw(target);
  scoreboard();
  const summary = '正解 ' + (answer+1) + ' ／ あなた ' + (i+1) + ' ／ CPU ' + (cpuPick+1);
  id('hint').textContent = summary;
  id('message').textContent = i === answer ? '正解！' : '惜しい！';
  if (round === 4) {
    id('message').textContent = player === cpu ? '引き分け' : player > cpu ? 'あなたの勝ち！' : 'CPUの勝ち';
    comfort.disabled = level.disabled = false;
  }
  next.disabled = false;
  next.textContent = round === 4 ? 'もう一度' : '次のラウンド';
}
document.addEventListener('keydown', event => {
  if (!event.defaultPrevented && !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey && /^[1-5]$/.test(event.key)) guess(Number(event.key)-1);
});
level.onchange = setup;
next.onclick = start;
setup();
