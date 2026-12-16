import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { GRID, SnakeGame, DIRECTIONS, dailyFor, distance, seeded } from '../docs/engine.js';
import { restore, bankRound, save, storageKey, summary, THEMES } from '../docs/holidays.js';
import { copy, goalName } from '../docs/words.js';
import { displacement, crumbs, questHint, paceMessage, directionsTo, acceptsPad, extraFeedback } from '../docs/playfeel.js';

const p=(x,y)=>({x,y});
const points=list=>list.map(({x,y})=>p(x,y));
const mem=()=>{
  let data=null;
  return ()=>({
    getItem(key){assert.equal(key,storageKey);return data;},
    setItem(key,value){assert.equal(key,storageKey);data=value;}
  });
};

test('each language covers the same keys and all daily start, score, miss and speed variants', async()=>{
  const {zh,en}=copy;
  assert.deepEqual(Object.keys(zh).sort(),Object.keys(en).sort());
  const app=await readFile(new URL('../docs/app.js',import.meta.url),'utf8');
  for(const [,key] of app.matchAll(/\bt\.(\w+)\(/g)) {
    for(const t of [zh,en])assert.equal(typeof t[key],'function',key);
  }
  for(const key of Object.keys(zh))assert.equal(typeof zh[key],typeof en[key],key);
  assert.equal(zh.dailyProgress(0,12),'已完成 0，目标 12');
  assert.equal(en.dailyProgress(0,12),'0 of 12');
  for(const type of ['stars','bites','points'])for(const t of [zh,en]) {
    for(const n of [1,2,3]){
      const d={type,goal:n};
      for(const s of [goalName(t,d),t.missingDaily(type,n),t.dailyProgress(n,5),t.spedUp(n),t.faster(n)])
        assert.ok(s.includes(String(n))&&!s.includes('undefined'),s);
    }
  }
  assert.equal(en.missingDaily('stars',1),'1 star short');
  assert.equal(en.missingDaily('points',2),'2 points short');
  assert.equal(en.seconds(1),'1 second left');
});

test('the countdown and pause actions live outside the actual playfield; all bound elements exist once',async()=>{
  const [html,app]=await Promise.all(['index.html','app.js'].map(file=>readFile(new URL('../docs/'+file,import.meta.url),'utf8')));
  const ids=Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>m[1]), set=new Set(ids);
  assert.equal(ids.length,set.size);
  for(const [,id] of app.matchAll(/\$\('([\w-]+)'\)/g))
    assert.ok(set.has(id)||['save-card','postcard-art','extra-picker'].includes(id),id);
  const grid=html.slice(html.indexOf('id="board"'),html.indexOf('id="quest"'));
  assert.ok(grid.includes('id="game-canvas"'));
  for(const id of ['ready-count','pause-tools','resume-round','rest-actions','review-knot']){
    assert.ok(set.has(id)&&!grid.includes('id="'+id+'"'),id);
  }
});

test('signed distances for all 83,521 cell pairs take the short way around connected edges',()=>{
  for(let a=0;a<GRID*GRID;a++)for(let b=0;b<GRID*GRID;b++){
    const from=p(a%GRID,Math.floor(a/GRID)), to=p(b%GRID,Math.floor(b/GRID));
    const d=displacement(from,to);
    assert.equal(Math.abs(d.x)+Math.abs(d.y),distance(from,to));
    assert.equal((from.x+GRID+d.x)%GRID,to.x);
    assert.equal((from.y+GRID+d.y)%GRID,to.y);
  }
});

test('approach guides align through the edge, never point into the body or obscure a star',()=>{
  const g={status:'running',snake:[p(15,4),p(14,4)],direction:'right',food:p(0,1)};
  const route=crumbs(g);
  assert.deepEqual(points(route),[p(0,2),p(0,3),p(0,4)]);
  assert.equal(route.at(-1).turn,true);
  assert.deepEqual(points(crumbs({...g,star:p(0,2)})),[p(0,3),p(0,4)]);
  for(const block of [p(16,4),p(0,4),p(0,3)])assert.deepEqual(crumbs({...g,snake:g.snake.concat([block])}),[]);
  assert.deepEqual(crumbs({...g,direction:'left'}),[]);
  assert.deepEqual(crumbs({...g,status:'lost'}),[]);
  assert.deepEqual(crumbs({...g,food:p(-1,-1)}),[]);
});

test('approach guides in each direction stop at the head and avoid suggesting a U-turn',()=>{
  for(const [direction,d] of Object.entries(DIRECTIONS)) {
    const g={status:'running',direction,snake:[p(8,8)]};
    const ahead=n=>p(8+d.x*n,8+d.y*n);
    assert.deepEqual(points(crumbs({...g,food:ahead(4)})),[ahead(3),ahead(2),ahead(1)]);
    assert.deepEqual(crumbs({...g,food:ahead(-2)}),[]);
    const blocked={...g,food:ahead(4),snake:g.snake.concat([ahead(2)])};
    assert.deepEqual(crumbs(blocked),[]);
  }
});

test('touches from the second thumb make it into the turn buffer; mouse right-clicks do not',()=>{
  const g=new SnakeGame();g.start();
  for(const [dir,primary] of [['right',true],['up',false]]) {
    const e={pointerType:'touch',button:0,isPrimary:primary};
    assert.equal(acceptsPad(e),true);assert.equal(g.turn(dir),true);
  }
  assert.equal(acceptsPad({pointerType:'mouse',button:2,isPrimary:true}),false);
  assert.equal(acceptsPad({pointerType:'pen',button:0,isPrimary:true}),true);
  assert.equal(acceptsPad({pointerType:'mouse',button:0,isPrimary:false}),false);
  g.advance(400);assert.equal(g.direction,'up');assert.deepEqual(g.snake[0],p(10,6));
});

test('a timed collision identifies the exact occupied square and replay clears the mark',()=>{
  const g=new SnakeGame();g.start({initial:'right'});
  g.turn('up');g.turn('left');g.advance(400);g.turn('down');
  const headBefore=g.snake[0];
  assert.deepEqual(g.advance(200),['lost']);
  assert.deepEqual(g.collision,p(7,8));assert.deepEqual(g.snake[0],headBefore);
  assert.equal(copy.zh.knotAt(g.collision.y+1,g.collision.x+1),'撞在第 9 行，第 8 列。');
  assert.equal(copy.en.knotAt(g.collision.y+1,g.collision.x+1),'Knot at row 9, column 8.');
  g.advance(20000);assert.equal(g.status,'lost');assert.deepEqual(g.collision,p(7,8));
  assert.deepEqual(crumbs(g),[]);
  g.start();assert.equal(g.collision,null);
});

test('pausing describes queued heading, treat, and a bonus across the edge, in both languages',()=>{
  const g={snake:[p(16,0)],food:p(1,16),star:p(14,0),direction:'right',queue:['up']};
  assert.equal(directionsTo(g,copy.zh,'zh'),'前进方向：向上。点心：向右 2，向上 1。星星：向左 2。');
  assert.equal(directionsTo(g,copy.en,'en'),'Heading: Up. Treat: Right 2, Up 1. Star: Left 2.');
  assert.equal(directionsTo({...g,star:null,queue:[]},copy.en,'en'),'Heading: Right. Treat: Right 2, Up 1.');
});

test('speed notices show only in the three seconds before each shift, and freeze on pause',()=>{
  const g=new SnakeGame();g.start({daily:dailyFor('2026-12-14')});
  for(const [ms,level] of [[20000,2],[40000,3]]) {
    g.advance(ms-3001-g.elapsed);assert.equal(paceMessage(g,copy.zh),'');
    g.advance(1);
    for(let left=3;left>0;left--){
      assert.equal(paceMessage(g,copy.zh),left+' 秒后加速');
      assert.equal(questHint(g,0,copy.en),'Faster in '+left+'s');
      g.pause();assert.equal(paceMessage(g,copy.en),'');assert.equal(questHint(g,0,copy.zh),'已暂停');
      g.advance(10000);g.resume();g.advance(1000);
    }
    assert.equal(g.speedTier,level);assert.equal(paceMessage(g,copy.en),'Speed up · '+level);
    g.advance(1000);assert.equal(paceMessage(g,copy.zh),'');
  }
  const free=new SnakeGame();free.start();free.advance(18800);assert.equal(paceMessage(free,copy.en),'');
});

test('at the bell the HUD reflects the actual result, even if a star was still available',()=>{
  const g=new SnakeGame();g.start({daily:dailyFor('2026-12-14')});
  assert.equal(g.target,12);
  g.score=14;g.stars=1;assert.equal(questHint(g,31,copy.en),copy.en.survive);
  g.star={x:1,y:1,until:65000};g.advance(60000);
  assert.equal(g.earned,true);assert.equal(questHint(g,31,copy.zh),'今日已通关');
  assert.equal(questHint(g,31,copy.en),'Cleared today');
  g.score=10;assert.equal(questHint(g,31,copy.en),'2 treats short');
  g.start({opening:true});g.status='lost';
  assert.equal(questHint(g,3,copy.zh),copy.zh.saved);
  g.status='won';assert.equal(questHint(g,31,copy.en),copy.en.unlock);
});

test('records are personal bests, not ties, mixed trips, or scores carried from yesterday',()=>{
  const album=restore(mem()),theme=THEMES[0],m={christmas:7};
  const g={points:12};
  assert.equal(extraFeedback(g,theme,m,album),false);
  album.holidays.christmas.best=10;
  assert.equal(extraFeedback(g,theme,m,album),true);
  assert.equal(extraFeedback({...g,points:10},theme,m,album),false);
  assert.equal(extraFeedback(g,theme,{...m,lunar:1},album),false);
  g.daily=dailyFor('2026-12-15');
  album.day={best:7,date:'2026-12-14',won:false};
  assert.equal(extraFeedback(g,theme,m,album),false);
  album.day.date=g.daily.date;
  assert.equal(extraFeedback(g,theme,m,album),true);
});

test('interleaved writes from two tabs preserve all stickers, first-dated cards and best scores',()=>{
  assert.equal(storageKey,'little-festive-snake:album:v1');
  const s=mem(),a=restore(s),b=restore(s);
  const old='2026-12-14',current='2026-12-15',d=dailyFor(old);
  bankRound(a,{daily:d,earned:true,status:'won',points:16},{halloween:31},old);save(s,a);
  b.language='en';b.theme='sakura';
  bankRound(b,{daily:d,earned:false,status:'lost',points:2},{sakura:5},old);save(s,b);
  const c=restore(s);assert.deepEqual(c.day,{date:old,won:true,best:16});
  assert.deepEqual(summary(c),{treats:7,postcards:1,best:16});
  bankRound(c,{daily:dailyFor(current),earned:false,status:'lost',points:4},{sakura:10},current);save(s,c);
  bankRound(a,{daily:d,earned:false,status:'lost',points:5},{sakura:16},old);save(s,a);
  const e=restore(s);assert.equal(e.holidays.sakura.mask,31);
  assert.equal(e.holidays.sakura.date,null);
  assert.deepEqual(e.day,{date:current,won:false,best:4});
  assert.deepEqual(e.holidays.halloween,{mask:31,best:16,date:old});
});

test('an impossible calendar date cannot block the current day or award a postcard',()=>{
  const s=mem();s().setItem(storageKey,JSON.stringify({day:{date:'9999-99-99',best:99,won:true},holidays:{moon:{mask:15,best:6,date:'2026-02-29'},lunar:{date:'2028-02-29'}}}));
  const a=restore(s);assert.equal(a.day,null);
  assert.equal(a.holidays.moon.date,null);assert.equal(a.holidays.lunar.date,'2028-02-29');
  assert.equal(a.holidays.moon.mask,15);
  bankRound(a,{daily:dailyFor('2026-12-15'),earned:true,status:'won',points:16},{moon:31},'2026-12-15');
  save(s,a);
  assert.equal(restore(s).day.date,'2026-12-15');
});

test('HUD helpers and render probes never change a challenge or random sequence',()=>{
  const d=dailyFor('2026-12-14'),a=new SnakeGame(seeded('a')),b=new SnakeGame(seeded('b'));
  a.start({daily:d});b.start({daily:d});
  for(let i=0;i<850 && a.status==='running';i++){
    crumbs(a);paceMessage(a,copy.zh);questHint(a,0,copy.en);directionsTo(a,copy.zh,'zh');
    if(i%39===0){
      const key=['left','up','right','down'][Math.floor(i/39)%4];a.turn(key);b.turn(key);
    }
    assert.deepEqual(a.advance(73.4),b.advance(73.4));
    assert.deepEqual(a.snake,b.snake);
    assert.deepEqual([a.food,a.star,a.score,a.stars,a.seconds,a.elapsed],[b.food,b.star,b.score,b.stars,b.seconds,b.elapsed]);
  }
  assert.equal(a.elapsed,60000);
});

