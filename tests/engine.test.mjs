import test from 'node:test';
import assert from 'node:assert/strict';
import { SnakeGame, STEP_MS, ROUND_MS, GRID } from '../docs/engine.js';

test('ready does not consume time; each new round clears the score and timer',()=>{
  const g=new SnakeGame();g.advance(10000);assert.equal(g.elapsed,0);
  g.start();g.advance(500);g.score=7;g.start();assert.equal(g.score,0);assert.equal(g.seconds,60);assert.equal(g.snake.length,6);
});
test('turn queue rejects reversals, including fast multiple key presses',()=>{
  const g=new SnakeGame();g.start();assert.equal(g.turn('up'),false);
  assert.equal(g.turn('right'),true);assert.equal(g.turn('left'),false);
  assert.equal(g.turn('up'),true);assert.equal(g.turn('left'),false);
  g.advance(STEP_MS);assert.equal(g.direction,'right');g.advance(STEP_MS);assert.equal(g.direction,'up');
});
test('all four board edges connect to the opposite side',()=>{
  for(const [direction,head,expected] of [
    ['left',{x:0,y:8},{x:GRID-1,y:8}],['right',{x:GRID-1,y:8},{x:0,y:8}],
    ['up',{x:8,y:0},{x:8,y:GRID-1}],['down',{x:8,y:GRID-1},{x:8,y:0}],
  ]){
    const g=new SnakeGame();g.start();g.snake=[head];g.direction=direction;g.food={x:4,y:4};
    g.advance(STEP_MS);assert.equal(g.status,'running',direction);assert.deepEqual(g.snake[0],expected,direction);
  }
});
test('a body collision across a connected edge still ends the round',()=>{
  const g=new SnakeGame();g.start();g.snake=[{x:0,y:8},{x:0,y:9},{x:GRID-1,y:9},{x:GRID-1,y:8},{x:GRID-1,y:7}];
  g.direction='left';g.food={x:4,y:4};g.advance(STEP_MS);assert.equal(g.status,'lost');assert.equal(g.reason,'self');
});
test('body collision loses, moving into the vacated tail is legal',()=>{
  const g=new SnakeGame();g.start();g.snake=[{x:2,y:2},{x:2,y:3},{x:3,y:3},{x:3,y:2}];g.direction='up';g.food={x:9,y:9};
  g.turn('right');g.advance(STEP_MS);assert.equal(g.status,'running');assert.deepEqual(g.snake[0],{x:3,y:2});
  g.snake=[{x:2,y:2},{x:2,y:3},{x:3,y:3},{x:3,y:2},{x:3,y:1}];g.direction='up';g.queue=[];g.turn('right');g.advance(STEP_MS);
  assert.equal(g.status,'lost');assert.equal(g.reason,'self');
});
test('eating grows one segment and places food only on empty cells',()=>{
  const g=new SnakeGame(()=>0);g.start();g.food={x:9,y:8};
  const bites=[];
  const events=g.advance(STEP_MS*2,position=>bites.push(position));
  assert.deepEqual(events,['eat']);assert.equal(g.score,1);assert.equal(g.snake.length,7);
  assert.deepEqual(bites,[{x:9,y:8}]);
  assert.deepEqual(g.snake[0],{x:9,y:9});
  assert.ok(!g.snake.some(p=>p.x===g.food.x&&p.y===g.food.y));
  for(let i=0;i<100;i++){g.placeFood();assert.ok(g.food.x>=0&&g.food.x<GRID);assert.ok(g.food.y>=0&&g.food.y<GRID);}
});
test('pause freezes active time and position until explicit resume',()=>{
  const g=new SnakeGame();g.start();g.advance(300);g.pause();const before=structuredClone(g.snake);g.advance(ROUND_MS);
  assert.equal(g.elapsed,300);assert.deepEqual(g.snake,before);g.resume();g.advance(200);assert.equal(g.elapsed,500);
});
test('a real path through connected edges wins at exactly sixty seconds, never early',()=>{
  const g=new SnakeGame();g.start();
  assert.deepEqual(g.advance(ROUND_MS-1),[]);assert.equal(g.status,'running');assert.equal(g.seconds,1);
  const events=g.advance(1);assert.deepEqual(events,['won']);assert.equal(g.status,'won');
  assert.equal(g.elapsed,60000);assert.equal(g.seconds,0);assert.deepEqual(g.advance(1000),[]);
});
test('invalid deltas and terminal states cannot move the snake',()=>{
  const g=new SnakeGame();g.start();for(const delta of [0,-1,NaN,Infinity])g.advance(delta);assert.equal(g.elapsed,0);
  g.advance(ROUND_MS);const before=structuredClone(g.snake);g.advance(5000);assert.deepEqual(g.snake,before);
});
