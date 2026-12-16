// Deterministic 17 × 17 torus. Simulation time is active playing time, never wall time.
export const GRID = 17, ROUND_MS = 60_000, STEP_MS = 200, STAR_MS = 5700;
export const DIRECTIONS = Object.freeze({
  up: { x: 0, y: -1 }, right: { x: 1, y: 0 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }
});
const wrap = n => (n + GRID) % GRID;
const same = (a,b) => a != null && b != null && a.x === b.x && a.y === b.y;
const code = p => p.y * GRID + p.x;
const valid = key => Object.hasOwn(DIRECTIONS, key);
export const distance = (a,b) => {
  const x = Math.abs(a.x - b.x), y = Math.abs(a.y - b.y);
  return Math.min(x, GRID - x) + Math.min(y, GRID - y);
};

// Local calendar day, not UTC: challenge changes at the player's midnight.
export function dayKey(d = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return [d.getFullYear(), pad(d.getMonth()+1), pad(d.getDate())].join('-');
}
export function seeded(seed) {
  let state = 2166136261;
  for (const c of String(seed)) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
  return () => {
    state = (Math.imul(state,1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
export function dailyFor(date = dayKey()) {
  const rnd = seeded('festival-journey:v1:' + date);
  const type = ['points','stars','bites'][Math.floor(rnd()*3)];
  const goal = {points: 13, stars: 2, bites: 9}[type] +
    Math.floor(rnd() * (type === 'stars' ? 2 : 5));
  return { date, type, goal, themeIndex: Math.floor(rnd()*6) };
}

export class SnakeGame {
  constructor(random = Math.random) {
    this.defaultRandom = random;
    this.reset();
  }
  reset() {
    this.random = this.defaultRandom;
    this.snake = Array.from({length:6},(_,i)=>({x:9,y:7-i}));
    this.direction = 'down';
    this.queue = [];
    this.food = {x:8,y:3};
    this.elapsed = this.accumulator = this.score = this.stars = this.steps = 0;
    this.status = 'ready';
    this.tickDuration = this.reason = this.star = this.daily = this.previous = null;
    this.collision = null;
  }
  start({daily = null, initial, opening = false} = {}) {
    this.reset();
    this.daily = daily;
    if (daily) this.random = seeded('trail:v1:' + daily.date);
    if (initial && valid(initial) && !daily) {
      this.direction = initial;
      const d = DIRECTIONS[initial];
      this.snake = this.snake.map((_,i)=>({x:8-i*d.x,y:8-i*d.y}));
    }
    if (daily) {
      this.placeFood(5,9);
    } else if (opening || initial) {
      const h = this.snake[0], d = DIRECTIONS[this.direction];
      this.food = {x:h.x+4*d.x, y:h.y+4*d.y};
    }
    this.status = 'running';
  }
  get speedTier() { return this.daily ? (this.elapsed < 20_000 ? 1 : this.elapsed < 40_000 ? 2 : 3) : 1; }
  get stepMs() {
    return this.daily ? 210 - this.speedTier * 25 : STEP_MS;
  }
  get points() { return this.score + this.stars * 2; }
  get seconds() { return Math.max(0, Math.ceil((ROUND_MS-this.elapsed)/1000)); }
  get starLeft() { return this.star ? Math.max(0,this.star.until - this.elapsed) : 0; }
  get progress() {
    if (!this.daily) return this.score;
    return this.daily.type === 'stars' ? this.stars : this.daily.type === 'points' ? this.points : this.score;
  }
  get target() { return this.daily?.goal || 5; }
  get earned() { return this.status === 'won' && this.progress >= this.target; }
  pause() { if (this.status === 'running') this.status = 'paused'; }
  resume() { if (this.status === 'paused') this.status = 'running'; }

  turn(direction) {
    if (this.status !== 'running' || !valid(direction) || this.queue.length >= 2) return false;
    const last = this.queue.at(-1) || this.direction;
    const a = DIRECTIONS[last], b = DIRECTIONS[direction];
    if (last === direction || a.x + b.x === 0 && a.y + b.y === 0) return false;
    this.queue.push(direction);
    return true;
  }

  advance(delta, onEat) {
    if (this.status !== 'running' || !Number.isFinite(delta) || delta <= 0) return [];
    const events = [];
    let remaining = Math.min(delta, ROUND_MS - this.elapsed);
    while (remaining > 0 && this.status === 'running') {
      // Use the current step's speed until it ends, also across a speed ramp.
      const dt = this.tickDuration || this.stepMs;
      this.tickDuration = dt;
      const slice = Math.min(remaining, dt - this.accumulator, ROUND_MS - this.elapsed);
      this.elapsed += slice;
      this.accumulator += slice;
      remaining -= slice;
      if (this.star && this.elapsed >= this.star.until) this.star = null;
      if (this.elapsed >= ROUND_MS - 1e-7) {
        this.elapsed = ROUND_MS;
        this.status = 'won';
        events.push('won');
      } else if (this.accumulator >= dt - 1e-7) {
        this.accumulator = 0;
        this.tickDuration = null;
        const event = this.step();
        if (event) events.push(event);
        if (event === 'eat') onEat?.(this.snake[0]);
      }
    }
    return events;
  }

  step() {
    if (this.status !== 'running') return null;
    if (this.queue.length) this.direction = this.queue.shift();
    const d = DIRECTIONS[this.direction], head = this.snake[0];
    const next = {x:wrap(head.x+d.x),y:wrap(head.y+d.y)};
    const eating = same(next,this.food);
    const body = eating ? this.snake : this.snake.slice(0,-1);
    if (body.some(p=>same(p,next))) {
      this.status = 'lost'; this.reason = 'self'; this.collision = next; return 'lost';
    }
    this.previous = this.snake;
    this.snake = [next, ...body];
    this.steps++;
    if (same(next,this.star)) {
      this.stars++;
      this.star = null;
      this.snake.length = Math.max(Math.min(6,this.snake.length), this.snake.length-3);
      return 'star';
    }
    if (!eating) return null;
    this.score++;
    this.placeFood(3);
    if (this.score % 3 === 0 && !this.star) {
      const p = this.chooseCell(this.food, 4, 8);
      if (p) this.star = {...p,until:this.elapsed + STAR_MS};
    }
    return 'eat';
  }
  chooseCell(except, min = 0, max = Infinity) {
    const occupied = new Set(this.snake.map(code));
    if (except) occupied.add(code(except));
    const candidates = [], free = [];
    for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
      const p = {x,y};
      if (occupied.has(code(p))) continue;
      const len = distance(this.snake[0],p);
      if (len >= min && len <= max) candidates.push(p);
      free.push(p);
    }
    const cells = candidates.length ? candidates : free;
    return cells[Math.max(0, Math.min(cells.length-1, Math.floor(this.random()*cells.length)))] || null;
  }
  placeFood(min = 0, max = Infinity) {
    this.food = this.chooseCell(this.star,min,max) || {x:-1,y:-1};
  }
}
