import { GRID, DIRECTIONS } from './engine.js';
import { goalName } from './words.js';
import { countBits } from './holidays.js';

// The shortest signed distance over the joined edges. The board is odd-sized, so ties never arise.
export function displacement(from,to) {
  const half=(GRID-1)/2;
  const signed=(a,b)=>((b-a+GRID+half)%GRID)-half;
  return {x:signed(from.x,to.x),y:signed(from.y,to.y)};
}

// A handful of gold "crumbs" light up on the food's row or column as the turn approaches.
// Never suggest turning into the snake or over the back of the board in the wrong direction.
export function crumbs(game) {
  const head=game.snake[0], food=game.food, d=DIRECTIONS[game.direction];
  if (!food || food.x<0 || game.status==='lost')return [];
  const delta=displacement(head,food);
  const along=d.x*delta.x+d.y*delta.y, across=d.x?delta.y:delta.x;
  if (along<0 || (across!==0 && along>3))return [];
  const length=across ? Math.abs(across):along;
  const dx=across ? (d.x?0:Math.sign(across)):d.x;
  const dy=across ? (d.y?0:Math.sign(across)):d.y;
  const result=[];
  const cell=(p,x,y)=>p?.x===x&&p.y===y;
  if(across){
    for(let i=1;i<=along;i++){
      const x=(head.x+i*d.x+GRID)%GRID,y=(head.y+i*d.y+GRID)%GRID;
      if(game.snake.some(p=>cell(p,x,y)))return [];
    }
  }
  for(let i=1;i<=length;i++){
    if(i===length&&(!across||!along))break;
    const x=(food.x-i*dx+GRID)%GRID, y=(food.y-i*dy+GRID)%GRID;
    if(game.snake.some(p=>cell(p,x,y)))return [];
    if(!cell(game.star,x,y))result.push({x,y,turn:i===length,alpha:across?1-along*.16:1});
  }
  return result;
}

// Same input works with a mouse, a stylus and two overlapping thumb presses.
export function acceptsPad(e) {
  return e.button===0 && (e.isPrimary || e.pointerType==='touch');
}

// Countdown for a scheduled speed-up is separate from the actual step-clock.
export function paceMessage(game, t) {
  if (!game.daily || game.status!=='running')return '';
  const n=game.seconds;
  if(n===40||n===20)return t.spedUp(game.speedTier);
  for(const at of [40,20])if(n>at&&n<=at+3)return t.faster(n-at);
  return '';
}

export function extraFeedback(game, theme, masks, album) {
  if (game.points<=0) return false;
  if(game.daily)return album.day?.date===game.daily.date&&game.points>album.day.best;
  const touched=Object.keys(masks);
  return touched.length===1 && touched[0]===theme.id && album.holidays[theme.id].best>0 && game.points>album.holidays[theme.id].best;
}

// Keep the quest bar in sync with the *current* outcome. A timer at 0s
// should never be paired with an instruction to keep going.
export function questHint(game,mask,t) {
  const count=countBits(mask);
  if(game.status==='paused')return t.onPause;
  if(game.status==='lost')return game.daily?t.fellShort:count?t.saved:t.again;
  if(game.status==='won') {
    if(game.daily)return game.earned?t.cleared:t.missingDaily(game.daily.type, game.target-game.progress);
    return count===5?t.unlock:t.need(5-count);
  }
  const pace=paceMessage(game,t);
  if(pace)return pace;
  if(game.star)return t.starHint(Math.ceil(game.starLeft/1000));
  if(game.daily)return game.progress>=game.target?t.survive:goalName(t,game.daily);
  return count===5?t.gotAll:count===0?t.task:t.need(5-count);
}

export function directionsTo(game,t,lang) {
  const end=lang==='zh'?'。':'. ';
  function locate(point){
    const {x,y}=displacement(game.snake[0],point), parts=[];
    if(x)parts.push((x>0?t.right:t.left)+' '+Math.abs(x));
    if(y)parts.push((y>0?t.down:t.up)+' '+Math.abs(y));
    return parts.join(lang==='zh'?'，':', ')+end;
  }
  const heading=t.pauseDirection+t[game.queue?.[0]||game.direction]+end;
  const treat=game.food.x>=0?t.snackLocation+locate(game.food):'';
  return (heading+treat+(game.star?t.starLocation+locate(game.star):'')).trim();
}
