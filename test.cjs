'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const {render} = require('./build.cjs');
const {output,csp} = render();
test('reproducible build, restrictive policy, exact hashes', () => {
  assert.deepEqual(render().output,output);
  assert.match(csp,/connect-src 'none'/);
  assert.match(csp,/default-src 'none'/);
  assert.doesNotMatch(csp,/unsafe-|https?:/);
  for (const [name,body] of output) if (name.endsWith('.js')) {
    new vm.Script(body);
    const token = 'sha256-' + createHash('sha256').update(body).digest('base64');
    assert.ok(csp.includes("'"+token+"'"));
    assert.ok(output.get('index.html').includes('integrity="'+token+'" src="'+name+'"'));
  }
});
test('no unexpected files, service URLs, images or network calls', t => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'track-test-'));
  t.after(() => fs.rmSync(tmp,{recursive:true,force:true}));
  const src = path.join(tmp,'src');
  fs.cpSync(path.join(__dirname,'src'),src,{recursive:true});
  assert.deepEqual(render(tmp).output,output);
  const js = path.join(src,'game.js');
  for (const bad of ['https://test.invalid','new WebSocket(s)','fetch(s)','asset.webp','<svg>','url(//test.invalid)','localStorage.x']) {
    fs.writeFileSync(js,bad);
    assert.throws(()=>render(tmp),/Unexpected reference/);
  }
  fs.writeFileSync(js,output.get('game.js'));
  for (const file of ['x.png','.env','bundle.js']) {
    fs.writeFileSync(path.join(src,file),'test');
    assert.throws(()=>render(tmp),/Unexpected file/);
    fs.unlinkSync(path.join(src,file));
  }
});
test('four-round CPU loop: all levels with and without visual effects', () => {
  for (const value of [1,4,7,10]) for (const checked of [false,true]) {
    const nodes = {};
    let effects = 0, time = 0, seed = 45, keydown;
    const queue = [];
    const element = () => {
      const classes = new Set();
      return {classes, classList:{
        add(name){if(name==='active') effects++; classes.add(name);},
        remove(...names){names.forEach(name=>classes.delete(name));},
        toggle(name,on){if(on) classes.add(name); else classes.delete(name);}
      },
      replaceChildren(...items){this.children = items;},
      getContext(){return {clearRect(){},beginPath(){},arc(){},fill(){}};}
    }; };
    const id = key => nodes[key] ??= element();
    id('level').value = String(value);
    const context = vm.createContext({
      document:{getElementById:id,addEventListener(name,fn){ if (name === "keydown") keydown = fn; },querySelector:id,createElement:element},
      performance:{now:()=>time},matchMedia:()=>({matches:checked}),
      setTimeout:fn=>queue.push(fn),requestAnimationFrame:fn=>queue.push(fn),
      random:()=>((seed = seed*16807 % 2147483647)/2147483647)
    });
    vm.runInContext('Math.random = random',context);
    for (const file of ['cpu.js','motion.js','tunnel.js']) vm.runInContext(output.get(file),context);
    context.checkVisible = (points) => {
      assert.equal(id('veil').classes.has('active'),false,'CPU received an obscured frame');
      for (const p of points) assert.equal(Object.keys(p).sort().join(','),'x,y');
    };
    vm.runInContext(`
      const makeUnwrapped = TrackCPU.makeObserver;
      TrackCPU.makeObserver = (...args) => {
        const observer = makeUnwrapped(...args);
        return {
          sample(time,points){checkVisible(points);observer.sample(time,points);},
          pick(points){checkVisible(points);return observer.pick(points);}
        };
      };
    `,context);
    vm.runInContext(output.get('game.js'),context);
    for (let i=1;i<=4;i++) {
      id('next').onclick();
      assert.ok(id('next').disabled);
      assert.ok(id('choices').children.every(button=>button.disabled));
      const before = id('score').textContent;
      keydown({key:'1'});
      assert.equal(id('score').textContent,before);
      let ticks = 0;
      while (queue.length) {
        assert.ok(++ticks < 500);
        queue.shift()(time+=32);
      }
      const choices = id('choices').children;
      assert.equal(choices.length, value < 4 ? 3 : value < 9 ? 4 : 5);
      const correct = vm.runInContext('answer',context);
      assert.equal(choices[correct].disabled,false);
      assert.equal(id('veil').classes.size,0);
      keydown({key:String(correct+1),repeat:true});
      keydown({key:String(correct+1),ctrlKey:true});
      assert.equal(id('score').textContent,before);
      if (i%2) keydown({key:String(correct+1)});
      else choices[correct].onclick();
      const after = id('score').textContent;
      choices[correct].onclick();
      keydown({key:String(correct+1)});
      assert.equal(id('score').textContent,after);
      assert.ok(id('score').textContent.startsWith('YOU '+i+' : '));
      assert.equal(id('next').disabled,false);
    }
    assert.equal(effects, checked || value < 7 ? 0 : 4);
    assert.equal(id('next').textContent,'もう一度');
    id('next').onclick();
    assert.equal(id('score').textContent,'YOU 0 : 0 CPU');
  }
});

const moduleContext = vm.createContext({});
for (const file of ['cpu.js','motion.js','tunnel.js']) vm.runInContext(output.get(file),moduleContext);
const modules = vm.runInContext('[TrackCPU,TrackMotion,TrackVeil]', moduleContext);
const [trackCPU,trackMotion,trackVeil] = modules;
const rng = initial => () => (initial = initial * 16807 % 2147483647) / 2147483647;
const slotsFor = count => Array.from({length:count},(_,i)=>({x:(i+.5)*960/count,y:200}));

test('all seeded shuffles: variety, no overlap, bounds and identity', () => {
  for (const [tier,count] of [3,4,4,5].entries()) {
    const positions = slotsFor(count);
    const firstCircuits = new Set();
    for (let seed = 1; seed <= 160; seed++) {
      const chipSet = positions.map((p,id)=>({...p,id}));
      const move = trackMotion.schedule(tier,rng(seed*983));
      assert.equal(move.rounds.length,[6,9,12,15][tier]);
      let ids = '';
      for (const [stepIndex,action] of move.rounds.entries()) {
        assert.ok(Number.isFinite(action.ms) && action.ms >= 375 && action.ms <= 1000);
        const draw = trackMotion.prepare(positions, action);
        const originalOrder = chipSet.slice();
        for (let frame=0; frame<=20; frame++) {
          draw(chipSet,frame/20);
          assert.deepEqual(chipSet.slice(),originalOrder);
          for (const [i,a] of chipSet.entries()) {
            assert.equal(a,originalOrder[i]);
            assert.ok(a.x>=57 && a.x<=903 && a.y>=57 && a.y<=343);
            for (let j=i+1;j<count;j++) {
              const b = chipSet[j];
              assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=114-1e-9,
                'overlap at tier '+tier+', seed '+seed+', step '+stepIndex+', frame '+frame);
            }
          }
        }
        if (stepIndex === 0) assert.notEqual(chipSet[move.highlight].x,positions[move.highlight].x);
        chipSet.sort((a,b)=>a.x-b.x);
        assert.deepEqual(chipSet.map(({x,y})=>({x,y})),positions);
        ids += chipSet.map(({id})=>id).join('')+';';
      }
      firstCircuits.add(ids);
    }
    assert.ok(firstCircuits.size>10,'insufficient seeded variation');
  }
});

test('observer uses anonymous coordinates and returns a valid answer after a gap', () => {
  for (const [tier,count] of [3,4,4,5].entries()) {
    const positions = slotsFor(count);
    const origin = {x:positions[1].x,y:positions[1].y};
    Object.defineProperty(origin,'truth',{get(){throw Error('Hidden origin read');}});
    const a = trackCPU.makeObserver(tier,origin,rng(84));
    const b = trackCPU.makeObserver(tier,origin,rng(84));
    for (const time of [0,16,270,2200,2250]) {
      const copy = positions.map(({x,y}) => new Proxy({x,y},{get(obj,key){
        assert.ok(key==='x' || key==='y','Unexpected point read: '+String(key)); return obj[key];
      }}));
      a.sample(time,copy);
      b.sample(time,positions.map(p=>({...p})));
      const pick = a.pick(copy);
      assert.equal(pick,b.pick(positions));
      assert.ok(Number.isInteger(pick) && pick >= 0 && pick < count);
    }
  }
});

test('visibility effect has one fixed window and leaves no overlay', () => {
  for (const [mode,ms] of [['none',0],['tunnel',1200],['dark',350]]) for (const reduced of [true,false]) {
    let clock = 123;
    const classes = new Set();
    const el = {classList:{
      add(s){classes.add(s);},
      remove(...names){names.forEach(s=>classes.delete(s));},
      toggle(s,flag){if(flag) classes.add(s); else classes.delete(s);}
    }};
    const effect = trackVeil.create(el,{mode,reduced,now:()=>clock});
    assert.equal(effect.obscured(clock),false);
    effect.begin();
    if (ms && !reduced) {
      assert.ok(classes.has('active'));
      assert.equal(classes.has('full-dark'),mode==='dark');
      const stop = clock+ms;
      clock+=ms-1;
      effect.begin();
      assert.equal(effect.obscured(clock),true);
      assert.equal(effect.obscured(stop),false);
    } else assert.equal(effect.obscured(clock),false);
    assert.equal(classes.size,0);
    effect.clear();
    effect.clear();
    effect.begin();
    assert.equal(classes.size,0);
    assert.equal(effect.obscured(clock),false);
  }
});
