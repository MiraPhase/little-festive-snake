import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, access} from 'node:fs/promises';
import {DIRECTIONS, GRID, SnakeGame, STAR_MS, dailyFor, dayKey, seeded, distance} from '../docs/engine.js';
import {THEMES, byId, restore, save, bankRound, summary, countBits, seasonal} from '../docs/holidays.js';
import {copy, goalName} from '../docs/words.js';

const key = p=>p.y*GRID+p.x;
const move = (p,d)=>({x:(p.x+GRID+d.x)%GRID,y:(p.y+GRID+d.y)%GRID});
const fakeStorage=(value=null)=>{
  let raw=value;
  return ()=>({getItem:()=>raw,setItem:(_k,json)=>{raw=json}});
};
function route(g,goal) {
  // Plan one step using only publicly visible board state. No injected scores or teleporting.
  const prev=new Map(g.snake.map(p=>[key(p),null]));
  const q=[{pos:g.snake[0],first:null}];
  for(const {pos,first} of q){
    for(const [dir,d] of Object.entries(DIRECTIONS)){
      const p = move(pos,d), k=key(p);
      if(prev.has(k))continue;
      if(k===key(goal))return first||dir;
      prev.set(k,true);q.push({pos:p,first:first||dir});
    }
  }
  return null;
}
function play(daily){
  const g=new SnakeGame();
  g.start({daily});
  let sent=0;
  while(g.status==='running' && sent++<600){
    const heading = g.progress>=g.target ? null : route(g,g.star||g.food);
    if(heading && heading!==g.direction) g.turn(heading);
    const dt=g.tickDuration || g.stepMs;
    g.advance(dt-g.accumulator);
    const occupied=new Set(g.snake.map(key));
    assert.equal(occupied.size,g.snake.length);
    assert.ok(!occupied.has(key(g.food)));
    if(g.star){
      assert.ok(!occupied.has(key(g.star)));
      assert.notEqual(key(g.food),key(g.star));
    }
    assert.equal(g.points,g.score+2*g.stars);
    assert.equal(g.snake.length,6+g.score-3*g.stars);
  }
  assert.ok(sent<600);
  return g;
}
test('same day produces the same goal, starting position, and sequence under identical input',()=>{
  const d=dailyFor('2026-12-14');
  const a = play(d), b=play(dailyFor('2026-12-14'));
  assert.deepEqual([a.score,a.stars,a.food,a.snake,a.status],[b.score,b.stars,b.food,b.snake,b.status]);
  assert.ok(a.earned);
});
test('the holiday calendar contains all six worlds and three different quests; real legal paths can clear each',()=>{
  const worlds=new Set(), objectives=new Set();
  let won=0;
  for(let i=0;i<31;i++){
    const d=dailyFor(dayKey(new Date(2026,11,1+i,0,1)));
    assert.equal(d.date,'2026-12-'+String(i+1).padStart(2,'0'));
    assert.ok(THEMES[d.themeIndex]);worlds.add(d.themeIndex);objectives.add(d.type);
    const g=play(d);if(g.earned)won++;
  }
  assert.equal(worlds.size,6);assert.equal(objectives.size,3);
  assert.ok(won>=24,won+' of 31');
});
test('every challenge in the 2026 calendar has a legal, full-minute solution',()=>{
  const goals=new Set(),stops=new Set();
  for(let i=0;i<365;i++) {
    const d=dailyFor(dayKey(new Date(2026,0,i+1,12)));
    const g=play(d);
    assert.equal(g.elapsed,60_000,d.date);assert.ok(g.earned,d.date);
    goals.add(d.type+'-'+d.goal);stops.add(d.themeIndex);
  }
  assert.equal(stops.size,6);assert.equal(goals.size,12);
});
test('speed increases only at a step boundary and never during pause',()=>{
  const g=new SnakeGame();g.start({daily:dailyFor('2027-01-05')});
  assert.equal(g.stepMs,185);g.advance(19999);assert.equal(g.stepMs,185);
  g.advance(1);assert.equal(g.tickDuration,185);assert.equal(g.stepMs,160);
  g.pause();g.advance(50000);assert.equal(g.seconds,40);g.resume();
  g.advance(20000);assert.equal(g.stepMs,135);g.advance(20000);
  assert.equal(g.status,'won');assert.equal(g.earned,false);
});
test('photogenic opening: every direction has a reachable first bite, followed by open food space',()=>{
  for(const initial of Object.keys(DIRECTIONS)){
    const g=new SnakeGame(seeded(initial));g.start({initial});
    assert.equal(distance(g.food,g.snake[0]),4);
    assert.equal(g.score,0);assert.deepEqual(g.advance(800),['eat']);assert.equal(g.points,1);
    assert.ok(distance(g.food,g.snake[0])>=3);
  }
});
test('star expires at the exact deadline; collecting one trims three and adds two',()=>{
  function spawn(){
    const g=new SnakeGame(seeded('star'));g.start({opening:true});
    for(let i=0;i<3;i++) {
      g.food=move(g.snake[0],DIRECTIONS[g.direction]);
      assert.deepEqual(g.advance(200),['eat']);
    }
    assert.ok(g.star);assert.equal(g.starLeft,STAR_MS);return g;
  }
  const a=spawn();a.star.x=3; // Leave the star outside the snake's path.
  a.advance(STAR_MS-1);assert.equal(a.starLeft,1);a.pause();a.advance(3000);assert.equal(a.starLeft,1);
  a.resume();a.advance(1);assert.equal(a.star,null);
  const b=spawn();  // The seeded star is six steps ahead, across the whole board.
  assert.deepEqual(b.advance(1200),['star']);assert.equal(b.stars,1);assert.equal(b.points,5);assert.equal(b.snake.length,6);assert.equal(b.star,null);
  b.start();assert.equal(b.stars,0);assert.equal(b.points,0);assert.equal(b.elapsed,0);
});
test('persistence: keep stickers on loss, require one full run for a postcard, retain first date',()=>{
  const store=fakeStorage(), a=restore(store);
  const g=new SnakeGame();g.start();g.score=6;g.status='lost';
  assert.deepEqual(bankRound(a,g,{moon:7},'2026-12-15'),[]);
  g.status='won';g.score=5;
  assert.deepEqual(bankRound(a,g,{moon:24},'2026-12-16'),[]);
  assert.equal(a.holidays.moon.mask,31);assert.equal(a.holidays.moon.date,null);
  assert.deepEqual(bankRound(a,g,{moon:31},'2026-12-17'),['moon']);
  assert.deepEqual(bankRound(a,g,{moon:31},'2026-12-18'),[]);
  a.language='en';a.theme='moon';save(store,a);
  const b=restore(store);assert.equal(b.holidays.moon.date,'2026-12-17');assert.equal(b.language,'en');assert.equal(b.theme,'moon');
  assert.deepEqual(summary(b),{treats:5,postcards:1,best:6});
});
test('switching festivals never applies the same sticker, postcard, or score to the wrong page',()=>{
  const a=restore(fakeStorage());
  const won={status:'won',points:13};
  assert.deepEqual(bankRound(a,won,{lunar:31,birthday:14},'2026-12-15'),['lunar']);
  assert.equal(countBits(a.holidays.birthday.mask),3);assert.equal(a.holidays.birthday.date,null);
  assert.equal(summary(a).best,0);
});
test('a missed retry never erases a daily win or higher score',()=>{
  const a=restore(fakeStorage()),daily=dailyFor('2026-12-15');
  for(const [earned,points] of [[true,30],[false,5]]) bankRound(a,{daily,earned,points,status:'won'},{},daily.date);
  assert.deepEqual(a.day,{date:daily.date,best:30,won:true});
  bankRound(a,{daily:dailyFor('2026-12-16'),points:5,status:'lost'}, {}, '2026-12-16');
  assert.deepEqual(a.day,{date:'2026-12-16',best:5,won:false});
});
test('storage disabled or malformed: play remains available, invalid historic values do not become HTML',()=>{
  const denied=()=>{throw Error('denied')},a=restore(denied);
  save(denied,a);assert.equal(a.writable,false);
  const b=restore(fakeStorage('{invalid'));assert.equal(summary(b).best,0);
  const c=restore(fakeStorage(JSON.stringify({day:{date:'x'},language:'x',theme:'x',holidays:{moon:{mask:128,best:-1,date:'<script>'}}})));
  assert.equal(c.day,null);assert.equal(c.language,'zh');assert.equal(c.theme,null);
  assert.deepEqual(c.holidays.moon,{mask:0,best:0,date:null});
});
test('all theme modules, images and fonts are local, translated, and included',async()=>{
  const index=await readFile(new URL('../docs/index.html',import.meta.url),'utf8');
  const welcome=index.split('<section id="welcome">')[1].split('</section>')[0];
  assert.ok(welcome.includes('<a class="maker-link" href="https://github.com/MiraPhase/little-festive-snake" target="_blank" rel="noopener noreferrer">'));
  assert.equal(new Set(THEMES.map(t=>t.row)).size,6);assert.equal(new Set(THEMES.map(t=>t.sprite)).size,6);
  for(const t of THEMES){
    assert.equal(byId(t.id),t);assert.equal(t.foods.length,5);assert.equal(t.names.length,5);
    const image=await readFile(new URL('../docs/assets/'+t.id+'.webp',import.meta.url));
    assert.equal(image.toString('ascii',8,12),'WEBP');
  }
  for(const [,file] of index.matchAll(/(?:src|href)="\.\/([^"]+)"/g))await access(new URL('../docs/'+file,import.meta.url));
  for(const lang of ['zh','en']) {
    for(const [,key] of index.matchAll(/data-i18n="([^"]+)"/g))assert.equal(typeof copy[lang][key],'string');
    for(const type of ['points','stars','bites'])assert.ok(goalName(copy[lang],{type,goal:12}).includes('12'));
  }
  assert.equal(seasonal('2026-12-01').id,'christmas');assert.equal(seasonal('2027-02-08').id,'lunar');
});
