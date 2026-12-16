import { GRID, DIRECTIONS, distance, STAR_MS } from './engine.js';
import { crumbs } from './playfeel.js';
import {drawFood} from './illustrations.js';
const TAU = Math.PI*2, black='#392810', green='#395024';
const dot=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
const line=(c,x,y,x1,y1,w,color)=>{
  c.strokeStyle=color; c.lineWidth=w; c.beginPath(); c.moveTo(x,y); c.lineTo(x1,y1); c.stroke();
};
function star(c,x,y,r){
  c.save(); c.translate(x,y); c.beginPath();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5-Math.PI/2, l=r*(i%2 ? .54 : 1);
    c.lineTo(Math.cos(a)*l,Math.sin(a)*l);
  }
  c.closePath(); c.strokeStyle='#a5581f'; c.lineWidth=.1; c.stroke(); c.fillStyle='#ffcf32'; c.fill();
  dot(c,-.12,-.05,.04,black);dot(c,.12,-.05,.04,black); c.restore();
}
function hat(c,id) {
  if(id==='christmas' || id==='birthday' || id==='halloween') {
    const winter=id==='christmas', purple=id==='halloween';
    c.lineWidth=.048; c.strokeStyle=black;
    c.beginPath(); c.moveTo(-.48,-.29);
    if(winter) {
      c.quadraticCurveTo(-.36,-.95,.06,-.82);
      c.lineTo(.52,-.53); c.lineTo(.24,-.55);
    } else if(purple) {
      c.lineTo(-.14,-.82);c.lineTo(.18,-1.03);c.lineTo(.14,-.69);
    } else c.lineTo(.03,-.97);
    c.lineTo(.39,-.34); c.closePath();
    c.fillStyle=winter?'#ef4131':purple?'#684290':'#f05b92';c.fill();c.stroke();
    line(c,-.45,-.28,.4,-.36,.23,black);
    line(c,-.45,-.28,.4,-.36,.142,purple?'#9c71c5':winter?'#fffbee':'#ffd250');
    if(winter || !purple) {
      const x=winter ? .5 : .04,y=winter ? -.54 : -.96;
      dot(c,x,y,.154,black); dot(c,x,y,.12,winter?'#fffef3':'#ffcb34');
    } else dot(c,-.05,-.41,.1,'#ffb936');
  } else if(id==='moon'){
    for(const s of [-1,1]) {
      line(c,.19*s,-.3,.28*s,-.86,.31,black);
      line(c,.19*s,-.3,.28*s,-.86,.242,'#fffdf6');
      line(c,.23*s,-.56,.28*s,-.83,.111,'#ffa49e');
    }
  } else if(id==='sakura') {
    for(const x of [-.35,0,.35]) {
      const y=Math.abs(x) - .61;
      for(let i=0;i<5;i++){const a=i*TAU/5;dot(c,x+.112*Math.cos(a),y+.112*Math.sin(a),.106,'#eb5584')}
      dot(c,x,y,.078,'#ffdd73');
    }
  } else {
    dot(c,0,-.46,.38,black);dot(c,0,-.46,.345,'#e73f32');dot(c,0,-.86,.099,'#ffcb30');
    line(c,-.41,-.36,.41,-.36,.205,black);
    line(c,-.41,-.36,.41,-.36,.135,'#ffbf33');
    dot(c,0,-.49,.135,'#ffe841');dot(c,0,-.49,.077,'#b62523');
  }
}

function head(c,d,id,time,pulse,reduced) {
  c.save();
  c.rotate(d.x*.19);
  c.scale(1+pulse*.14,1-pulse*.1);
  if(!reduced && time%3400>2960 && d.y>=0) {
    const x=d.x*.76, y=.13+d.y*.66;
    line(c,0,.16,x,y,.079,'#e34857');
    line(c,x,y,x+.1*d.y,y+.12,.065,'#e34857');
  }
  dot(c,0,.025,.589,green);
  dot(c,0,.012,.525,'#b5d952');
  c.beginPath();c.ellipse(0,.187,.447,.30,0,0,TAU);c.fillStyle='#f9e887';c.fill();
  const blink=!reduced && time%4800>4670;
  for(const sign of [-1,1]) {
    const x=sign*.218+d.x*.05, y=.015+d.y*.04;
    dot(c,x+.069*sign,y+.127,.082,'#f48b60');
    if(blink) line(c,x-.06,y,x+.06,y,.055,black);
    else {dot(c,x,y,.105,black);dot(c,x+.024,y-.035,.031,'#fff')}
  }
  c.beginPath();c.moveTo(-.09,.18);c.quadraticCurveTo(0,.285,.09,.18);c.lineWidth=.047;c.strokeStyle=black;c.stroke();
  hat(c,id); c.restore();
}

const travel = d=>d>GRID/2?d-GRID:d< -GRID/2?d+GRID:d;
function wraps(x,y,fn){
  fn(x,y);
  if(x<1.3) fn(x+GRID,y);
  if(x>GRID-1.3) fn(x-GRID,y);
  if(y<1.3) fn(x,y+GRID);
  if(y>GRID-1.3) fn(x,y-GRID);
}
function edgeSignals(c,p,d){
  const along=d.x ? p.x : p.y, sign=d.x||d.y;
  const near=sign>0?GRID-along:along;
  if(near>2.7 || near<0)return;
  c.save();
  c.globalAlpha=Math.min(.85,(2.7-near)*.65);
  c.strokeStyle='#30775b';c.lineWidth=.085;
  c.beginPath();
  for(const edge of [.06,GRID-.06]){
    for(const side of [-1,1]){
      const across=(d.x?p.y:p.x)+side*.9;
      if(d.x){c.moveTo(edge,across);c.lineTo(edge===.06 ? .14 : GRID-.14,across-side*.18);}
      else {c.moveTo(across,edge);c.lineTo(across-side*.18,edge===.06 ? .14 : GRID-.14);}
    }
  }
  c.stroke();c.restore();
}

function hit(c,point){
  const x=point.x+.5, y=point.y+.5;
  wraps(x,y,(x,y)=>{
    dot(c,x,y,.59,'#fff8e8');
    dot(c,x,y,.50,'#cf3b34');
    for(const a of [-1,1])line(c,x-.18,y+.18*a,x+.18,y-.18*a,.113,'#fff9ed');
  });
}

export class Scene {
  constructor(board,canvas,effects,motion) {
    this.board=board;this.canvas=canvas;this.effects=effects;
    this.c=canvas.getContext('2d');this.fx=effects.getContext('2d');this.motion=motion;
    this.particles=[];this.fxDirty=false;
    this.observer=new ResizeObserver(()=>this.resize());
    this.observer.observe(board);
  }
  resize(){
    const width = this.board.clientWidth;
    if(!width) return;
    this.crumbSize=Math.max(.084,1.86*GRID/width);
    const px=Math.round(width*Math.min(devicePixelRatio||1,2.5));
    if(this.canvas.width===px && this.pixel===px) return;
    for (const c of [this.canvas,this.effects]) {
      c.width=px;c.height=px;
      const ctx=c.getContext('2d'),scale=px/GRID;
      ctx.setTransform(scale,0,0,scale,0,0);ctx.lineCap='round';ctx.lineJoin='round';
      ctx.imageSmoothingQuality='high';
    }
    this.pixel=px;
    if(this.last) this.draw(...this.last);
  }
  clear(){
    this.particles=[];this.bumpUntil=0;this.last=null;this.guideToken=null;this.guide=[];
    this.fx.clearRect(0,0,GRID,GRID);this.fxDirty=false;
  }
  burst(x,y,time,count=15,force=1){
    if(this.motion.matches) return;
    const colors=['#ea605f','#e6a52e','#7cba45','#fe97bc','#629bc8','#c588df'];
    for(let i=0;i<count;i++){
      const angle=(i/count*Math.PI*2)+Math.random()*.27;
      const speed=(1.5+Math.random()*4.6)*force;
      this.particles.push({x,y,vx:speed*Math.cos(angle),vy:speed*Math.sin(angle),color:colors[i%6],birth:time,life:force>1?1200:470});
    }
    this.fxDirty=true;
  }
  bite(point,time){
    this.bumpUntil=time+255;
    this.burst(point.x+.5,point.y+.5,time);
  }
  celebrate(time){
    for (const [x,y,delay] of [[3,5,0],[14,4,220],[8.5,7,520]]) this.burst(x,y,time+delay,45,2);
  }
  drawEffects(now){
    if(!this.fxDirty) return;
    const c=this.fx; c.clearRect(0,0,GRID,GRID);
    this.particles=this.particles.filter(p=>now-p.birth<p.life);
    for (const p of this.particles){
      const t=(now-p.birth)/1000;if(t<0)continue;
      c.globalAlpha=Math.max(0,1-t*1000/p.life);
      const x=p.x+p.vx*t, y=p.y+p.vy*t+5*t*t;
      line(c,x,y,x+.13*Math.sin(11*t+p.vx),y+.15*Math.cos(13*t+p.vy),.103,p.color);
    }
    c.globalAlpha=1;this.fxDirty=this.particles.length!==0;
  }
  draw(game,theme,flavor,time,rainbow){
    this.last=[game,theme,flavor,time,rainbow];
    const c=this.c,reduced=this.motion.matches;
    c.clearRect(0,0,GRID,GRID);
    const food=game.food;
    if(this.guideToken!==game.snake || this.guideStar!==game.star || this.guideFood!==food){
      this.guideToken=game.snake;this.guideStar=game.star;this.guideFood=food;this.guide=crumbs(game);
    }
    if(!game.collision)for(const p of this.guide) {
      const x=p.x+.5,y=p.y+.5;
      c.globalAlpha=p.alpha;
      if(p.turn)dot(c,x,y,Math.max(.19,this.crumbSize*1.75),'#ffe6a3');
      dot(c,x,y,p.turn?this.crumbSize*1.36:this.crumbSize,p.turn?'#b25d0c':'#c88828');
      c.globalAlpha=1;
    }
    if(food.x>=0) {
      const x=food.x+.5,y=food.y+.5,close=distance(food,game.snake[0])<=4;
      const s=reduced?1:1+.057*Math.sin(time/220);
      dot(c,x,y,.69*s,close?'#ffd76458':'#ffc46f42');
      dot(c,x,y,.594*s,close?'#e49b37':'#efb453');
      dot(c,x,y,.544*s,'#fff9e1');
      if(!drawFood(c,theme.row,flavor,x,y,1.05*s)) dot(c,x,y,.36,'#d74330');
    }
    if(game.star){
      const x=game.star.x+.5,y=game.star.y+.5;
      c.strokeStyle='#e79223';c.lineWidth=.09;c.beginPath();
      c.arc(x,y,.672,-Math.PI/2,TAU*game.starLeft/STAR_MS-Math.PI/2);c.stroke();
      star(c,x,y,.513+(!reduced ? Math.sin(time/158)*.055:0));
    }
    const d=DIRECTIONS[game.direction];
    const progress=Math.min(1,game.accumulator/(game.tickDuration||game.stepMs));
    // Lead with the face as a turn commits; ease into the last part of a cell.
    // The paused board represents actual grid positions, not a half-interpolated
    // frame. Hold those positions through the resume cue to avoid sliding back.
    if(game.status==='paused')this.frozen=game.snake;
    const alpha=game.previous&&!game.collision&&!reduced&&this.frozen!==game.snake ? 1-(1-progress)**1.5:1;
    const path=game.snake.map((p,i)=>{
      const old=game.previous?.[Math.min(i,game.previous.length-1)] || p;
      return {x:old.x+travel(p.x-old.x)*alpha+.5, y:old.y+travel(p.y-old.y)*alpha+.5};
    });
    if(!game.collision)edgeSignals(c,path[0],d);
    const size=i=>.385-.137*Math.pow(i/Math.max(1,path.length-1),2);
    const tint=i=>rainbow ? 'hsl('+((time/44+i*31)%360)+' 73% 63%)' : ['#9dcb45','#afda59','#a3cc40'][i%3];
    for(let outline=1;outline>=0;outline--){
      for(let i=path.length-1;i>=0;i--){
        const pt=path[i],next=path[i-1],r=size(i)+outline*.048;
        const dx=next?travel(next.x-pt.x):0, dy=next?travel(next.y-pt.y):0;
        const color=outline ? green : tint(i);
        wraps(pt.x,pt.y,(x,y)=>{
          if(next)line(c,x,y,x+dx,y+dy,2*r,color);
          else dot(c,x,y,r,color);
          if(!outline && i>0) {
            dot(c,x-.065,y-.076,r*.41,i%2?'#d8eb7c':'#83ad35');
            dot(c,x+.14,y+.07,r*.19,'#e6ee80');
            if(i===1)dot(c,x,y,r*.89,'#d65242');
          }
        });
      }
    }
    const pulse=reduced || !(time<this.bumpUntil)?0:Math.sin(Math.PI*(this.bumpUntil-time)/255);
    wraps(path[0].x,path[0].y,(x,y)=>{
      c.save();c.translate(x,y);head(c,d,theme.id,time,pulse,reduced);c.restore();
    });
    if(game.collision)hit(c,game.collision);
  }
}
