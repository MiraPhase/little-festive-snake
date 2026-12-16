import { SnakeGame, dailyFor, dayKey, seeded } from './engine.js';
import { THEMES, byId, seasonal, restore, save, bankRound, summary, countBits, mergeProgress, storageKey } from './holidays.js';
import { icon, foodIcon, drawIcons, refreshIllustrations, cornerIcon, getScene, backgroundUrl, friend, mascotStyle } from './illustrations.js';
import { copy, goalName } from './words.js';
import { acceptsPad, paceMessage, extraFeedback, directionsTo, questHint } from './playfeel.js';
import { Music } from './music.js';
import { Scene } from './renderer.js';
import { paintPostcard } from './postcard.js';

const $=id=>document.getElementById(id);
const label=(id,name)=>{ $(id).setAttribute('aria-label',name);$(id).title=name; };
const speak=value=>{ $('game-announcement').textContent=value; };
const storage=()=>window.localStorage;
const album=restore(storage);
const remember=()=>save(storage,album);
const game=new SnakeGame(), music=new Music(), panel=$('panel'), board=$('board');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const scene=new Scene(board,$('game-canvas'),$('celebration-canvas'),reduced);
const touch=matchMedia('(max-width:740px),(pointer:coarse),(max-height:595px)');
let lang=album.language,t=copy[lang],theme=album.theme ? byId(album.theme):seasonal(dayKey()),selection=theme;
let masks={},flavors={},flavor=0,last=0,swipe=null,unlocked=[],noticeTimer,taps=0,upcomingRainbow=false,rainbow=false;
let request=0,countdown=0,panelMode='',panelTheme,oldHUD='',cardRequest=0,sceneryGeneration=0,playDay;
let transitionPause=false,returnFocus=null,pendingDay=null,lastTick=0;
let newBest=false,newSticker=null,lastSpeed=1,resuming=false,firstTrip=false;
const picked=()=>masks[theme.id]||0;
const state=()=>game.status;
const home=()=>state()==='ready';
const isActive=()=>state()==='running';
const render=now=>scene.draw(game,theme,flavor,now,rainbow);
const today=()=>dailyFor();
// A short impact flash is easy to miss on a phone. Let the player inspect
// the exact last grid for as long as they want, without restarting the clock.
function outcome(inspect=false,revisit=false) {
  const lost=state()==='lost', toggle=$('review-knot');
  toggle.hidden=!lost;
  $('task-hint').hidden=lost;
  $('message').hidden=inspect||!(lost||state()==='won');
  $('message').classList.toggle('reviewed',revisit);
  if(!lost)return;
  toggle.innerHTML=icon(inspect?'trophy':'close')+'<span>'+(inspect?t.backToScore:t.reviewKnot)+'</span>';
  toggle.dataset.reviewing=String(inspect);
  if(inspect&&game.collision)speak(t.knotAt(game.collision.y+1,game.collision.x+1));
  else if(revisit)speak(t.afterScore(game.points));
}
function stateUI(){
  const ready=home();
  $('game-section').dataset.state=state();
  $('welcome').hidden=!ready;$('playing').hidden=ready;
  outcome();
  $('rest-actions').hidden=state()!=='paused';
  $('pause-button').disabled=!['running','paused'].includes(state());
  $('pause-button').hidden=['lost','won'].includes(state());
  $('pause-button').innerHTML=icon(state()==='paused'?'play':'pause');
  label('pause-button',state()==='paused'?t.resumeLabel:t.pauseLabel);
  $('theme-button').disabled=Boolean(game.daily)||!['running','paused'].includes(state());
  for(const key of $('direction-pad').children)key.disabled=!isActive();
  $('album-button').hidden=!ready;
  $('stamp-count').textContent=summary(album).postcards+'/6';
  $('daily-button').querySelector('[data-icon]').innerHTML=icon(album.day?.won && album.day.date===dayKey()?'check':'calendar');
  updateHud(true);
}
function pickers(where){
  where.innerHTML=THEMES.map(item=>{
    const name=lang==='en'?(item.short||item.en):item.zh;
    const held=album.holidays[item.id].date;
    return '<button class="festival-tab" type="button" data-choice="'+item.id+'" aria-label="'+item[lang]+(held?', '+t.earn:'')+'" aria-pressed="'+(item.id===theme.id)+'" title="'+item[lang]+'">'+
      foodIcon(item,item.emblem)+'<span>'+name+'</span>'+(held?'<span class="earn">'+icon('check')+'</span>':'')+'</button>';
  }).join('');
  refreshIllustrations(where);
}
function sceneChange(next){
  const generation=++sceneryGeneration;
  document.documentElement.dataset.theme=next.id;
  document.querySelector('meta[name="theme-color"]').content=getComputedStyle(document.documentElement).getPropertyValue('--world').trim();
  const image=getScene(next),back=$('scenery');
  if(back.lastElementChild!==image){
    const show=()=>{
      if(generation!==sceneryGeneration)return;
      image.alt='';image.className='enter';
      back.append(image);
      for(const other of [...back.children].slice(0,-2))other.remove();
      const removeOld=()=>{if(generation===sceneryGeneration)for(const old of [...back.children])if(old!==image)old.remove();};
      if(reduced.matches)removeOld();else image.addEventListener('animationend',removeOld,{once:true});
    };
    if(image.naturalWidth)show();else image.addEventListener('load',show,{once:true});
  }
  $('mascot').style.cssText=mascotStyle(next);
  $('result-friend').style.cssText=mascotStyle(next);
  $('corner-top').innerHTML=cornerIcon(next,false);
  $('corner-bottom').innerHTML=cornerIcon(next,true);
  $('theme-button').innerHTML=game.daily
    ? '<span>'+t.daily+'</span><i class="daymark">'+icon('calendar')+'</i>'+icon('speed')
    : foodIcon(next,next.emblem)+'<span>'+next[lang]+'</span>';
  if(!reduced.matches && home())$('charm').animate([{opacity:0,transform:'translateY(-11px) rotate(6deg) scale(.94)'},{opacity:1,transform:'translateY(0) rotate(0)'}],{duration:275,easing:'ease-out'});
  refreshIllustrations();
}
function select(next,permanent=true){
  theme=next;
  // Keep each stop on its own flavor cycle if the player changes holidays mid-round.
  if(!home()){
    if(flavors[next.id]===undefined)flavors[next.id]=flavor;
    flavor=flavors[next.id];
  }
  if(permanent) {selection=next;album.theme=next.id;remember();}
  sceneChange(next);
  for(const opt of $('festival-picker').children)opt.setAttribute('aria-pressed',String(opt.dataset.choice===next.id));
  hideToast();
  updateHud(true);
  if(!home())render(performance.now());
}
function localize(){
  t=copy[lang];document.documentElement.lang=lang==='zh'?'zh-CN':'en';
  document.title=lang==='zh'?'小蛇过节 · Little Snake':'Little Snake · 小蛇过节';
  for(const el of document.querySelectorAll('[data-i18n]'))el.textContent=t[el.dataset.i18n];
  const title=document.querySelector('h1');
  title.setAttribute('aria-label',t.title);
  title.innerHTML=(lang==='en'?t.title.split(' '):[...t.title]).map(x=>'<span>'+x+'</span>').join('');
  $('subtitle').textContent=t.subtitle;
  $('pause-language').textContent=$('language-button').textContent=lang==='zh'?'EN':'中';
  for(const [id,name] of Object.entries({'language-button':t.languages,'pause-language':t.languages,'pause-help':t.help,'help-button':t.help,'board':t.board,
    'festival-picker':t.festivals,'game-section':t.game,'direction-pad':t.directions,'charm':t.charm,'panel-close':t.close})) {
    $(id).setAttribute('aria-label',name);
  }
  for (const button of $('direction-pad').children)button.setAttribute('aria-label',t[button.dataset.direction]);
  updateAudio();
  pickers($('festival-picker'));sceneChange(theme);stateUI();
  if(countdown>0){lastTick=0;showCount();}
  if(!isActive()&&!home())showResult(false);
  hideToast();
}
function updateAudio(){
  for(const id of ['sound-button','pause-sound']){
    $(id).innerHTML=icon(music.active?'sound':'mute');
    $(id).setAttribute('aria-pressed',String(music.active));
    label(id,music.active?t.soundOff:t.soundOn);
  }
}
function weather(){
  const rng=seeded('blossoms');
  $('weather').innerHTML=Array.from({length:34},()=>'<i style="--x:'+rng()*100+'%;--size:'+(3+rng()*6)+'px;--delay:'+(-rng()*19)+'s;--speed:'+(10+rng()*16)+'s;--alpha:'+(rng()*.61+.21)+'"></i>').join('');
}
function hideToast(){clearTimeout(noticeTimer);$('tiny-toast').hidden=true;}
function toast(msg){
  hideToast();$('tiny-toast').textContent=msg;$('tiny-toast').hidden=false;
  noticeTimer=setTimeout(hideToast,2200);
}
function foodStrip(item,mask,style){
  return Array.from({length:5},(_,i)=>{
    const name=(lang==='zh'?item.foods:item.names)[i],has=Boolean(mask & (1<<i));
    let f=foodIcon(item,i).replace('class="food"', 'class="food '+(has?'found':'missing')+'"');
    if(style==='detail')return '<span class="'+(has?'found':'missing')+'">'+f+name+'</span>';
    return f;
  }).join('');
}
function updateHud(force=false){
  const mask=picked();
  const badge=game.star?Math.ceil(game.starLeft/1000):0;
  const stamp=[game.seconds,game.points,game.progress,theme.id,mask,badge,game.daily?.type,state()].join(':');
  if(!force && oldHUD===stamp)return;
  oldHUD=stamp;
  $('seconds').textContent=game.seconds;$('score').textContent=game.points;
  $('scorebox').setAttribute('aria-label',t.points(game.points));
  $('timer').setAttribute('aria-label',t.seconds(game.seconds));
  $('timer').classList.toggle('urgent',game.seconds<=10 && isActive());
  const top=$('theme-button');
  top.setAttribute('aria-label',game.daily?t.daily+' · '+t.speed(game.speedTier):theme[lang]+' · '+t.switchTheme);
  top.dataset.speed=game.daily?String(game.speedTier):'';
  top.classList.toggle('speed-change',!!paceMessage(game,t));
  const task=$('task-progress');
  if(game.daily) {
    const d=game.daily;
    const met=game.progress>=game.target, progress=Math.min(game.progress,game.target);
    const kind=met?icon('check'):d.type==='stars'?icon('star'):d.type==='bites'?foodIcon(theme,flavor):icon('trophy');
    task.classList.toggle('fulfilled',met);
    task.setAttribute('aria-label',t.dailyProgress(progress,game.target));
    task.innerHTML=kind+'<span>'+progress+' / '+game.target+'</span>';
    delete task.dataset.mask;
  } else if(force || task.dataset.mask!==String(mask)){
    task.classList.remove('fulfilled');
    task.innerHTML=foodStrip(theme,mask);
    task.dataset.mask=String(mask);
    task.setAttribute('aria-label',t.bites(countBits(mask)));
    if(newSticker!==null&&!reduced.matches)task.children[newSticker]?.classList.add('stuck');
  }
  newSticker=null;
  refreshIllustrations(task);
  const hint=$('task-hint');
  const warning=paceMessage(game,t);
  hint.classList.toggle('active',!!warning||!!badge&&isActive());
  hint.textContent=questHint(game,mask,t);
}
function begin(daily=null,initial=null){
  closePanel(true);hideToast();unlocked=[];swipe=null;playDay=dayKey();
  game.start({daily, initial,opening:true});
  flavor=daily ? Math.floor(seeded(daily.date)()*5) : Math.floor(Math.random()*5);
  masks={};flavors={};newBest=false;newSticker=null;lastSpeed=1;
  firstTrip=!daily&&!summary(album).treats;
  rainbow=upcomingRainbow;upcomingRainbow=false;
  $('score-pop').textContent='';
  for(const animation of $('score-pop').getAnimations())animation.cancel();
  scene.clear();stateUI();
  select(daily?THEMES[daily.themeIndex]:selection,false);
  scene.resize();render(performance.now());
  board.focus({preventScroll:true});
  speak(daily?t.dailyGoal+goalName(t,daily):t.stampGoal);
  countIn(initial?0:2000);
}
function countIn(duration){
  last=0;countdown=duration;lastTick=0;resuming=duration===1000;
  $('ready-count').hidden=!duration;
  if(duration)showCount();
  else music.jingle([67,72]);
  ensureFrame();
}
function showCount(){
  const number=Math.ceil(countdown/1000);
  if(number===lastTick)return;
  lastTick=number;
  const goal=game.daily?goalName(t,game.daily):t.stampGoal;
  const text=resuming?t.resuming:firstTrip&&number===2?(touch.matches?t.touchStart:t.keyboardStart):goal;
  $('ready-count').innerHTML='<b>'+number+'</b><small>'+text+'</small>';
  music.note(number===1?79:74);
}
function ensureFrame(){if(!request)request=requestAnimationFrame(frame);}
function frame(now){
  request=0;
  const delta=last?now-last:0; last=now;
  if(isActive()) {
    if(delta>750){pause();return;}
    if(countdown>0){
      countdown=Math.max(0,countdown-delta);
      if(!countdown){$('ready-count').hidden=true;music.jingle([72,79]);}
      else showCount();
    } else {
      const events=game.advance(delta);
      if(game.speedTier!==lastSpeed&&isActive()){
        lastSpeed=game.speedTier;
        music.jingle([72,79,84],.07);speak(t.spedUp(lastSpeed));
      }
      for(const event of events) {
        if(event==='eat'||event==='star'){
          if(event==='eat'){
            const name=(lang==='zh'?theme.foods:theme.names)[flavor];
            if(!(picked() & (1<<flavor)))newSticker=flavor;
            masks[theme.id]=picked()|(1<<flavor);
            const page=album.holidays[theme.id];
            if(!(page.mask & (1<<flavor))){
              page.mask|=1<<flavor;
              remember();
            }
            flavor=(flavor+1)%5;flavors[theme.id]=flavor;
            speak(t.plusTreat(name,game.points));
            if(newSticker!==null&&picked()===31)music.jingle([72,76,79,84],.08);
            else music.jingle([72+(game.score%5)*2,79+(game.score%5)*2],.065);
          }else music.jingle([76,81,86]);
          scene.bite(game.snake[0],now);
          const pop=$('score-pop');
          pop.textContent=event==='star'?'+2':'+1';
          if(!reduced.matches)pop.animate([{opacity:1,transform:'translateY(5px)'},{opacity:0,transform:'translateY(-16px)'}],{duration:450});
          if(event==='star')speak(t.starTaken);
        }
        if(event==='won'||event==='lost'){finish(now);break;}
      }
      if(isActive())music.pulse(theme,game.elapsed);
      updateHud();
    }
    render(now);
  }
  scene.drawEffects(now);
  if(isActive()||scene.fxDirty)ensureFrame();
}
function pause(){
  if(!isActive())return;
  $('ready-count').hidden=true;
  game.pause();countdown=0;swipe=null;last=0;
  stateUI();render(performance.now());showResult();
}
function resume(){
  if(state()!=='paused'||panel.open)return;
  game.resume();stateUI();board.focus({preventScroll:true});countIn(1000);
}
function reset(){
  closePanel(true);
  game.reset();scene.clear();swipe=null;last=0;countdown=0;masks={};flavors={};
  $('ready-count').hidden=true;
  stateUI();select(selection,false);pickers($('festival-picker'));$('start-button').focus({preventScroll:true});
}
function finish(now){
  swipe=null;
  newBest=extraFeedback(game,theme,masks,album);
  unlocked=bankRound(album,game,masks,playDay);remember();
  stateUI();showResult();
  if(state()==='won'){
    scene.celebrate(now);music.jingle([67,72,76,79,84],.113);
  }else music.jingle([72,67,64],.1);
}
function showResult(focus=true){
  const paused=state()==='paused', won=state()==='won', daily=game.daily;
  if(paused){
    const goal=daily&&game.progress>=game.target?t.survive:daily?goalName(t,daily):t.stampGoal;
    speak(t.paused+' '+goal+' '+directionsTo(game,t,lang));
    if(focus)$('resume-round').focus({preventScroll:true});
    return;
  }
  const title=!won?t.lost:daily?(game.earned?t.wonDaily:t.missed):unlocked.length?t.complete:t.won;
  let line=t.afterScore(game.points)+'  ·  '+t.bites(game.score)+'  ·  '+t.stars(game.stars);
  if(!won)line+='\n'+t.turnTip;
  else if(won&&daily&&!game.earned)line+='\n'+t.missingDaily(daily.type,game.target-game.progress);
  else if(won&&!daily&&!unlocked.length&&masks[theme.id]!==31)line+='\n'+t.need(5-countBits(masks[theme.id]||0));
  const tag=$('result-tag');
  const notice=newBest ? (daily?t.todayRecord:t.record):daily&&unlocked.length?t.newCard:'';
  tag.hidden=!notice;
  tag.innerHTML=notice?icon(newBest?'trophy':'card')+'<span>'+notice+'</span>':'';
  $('message-title').textContent=title;$('message-subtitle').textContent=line;
  $('message-primary').textContent=t.again;
  $('message-secondary').textContent=t.rest;
  $('message-card').hidden=!won||(!unlocked.length&&!album.holidays[theme.id].date);
  if(focus){
    speak(title+' '+line+' '+notice);$('message-primary').focus({preventScroll:true});
  }
}
function steer(direction){
  if(panel.open)return;
  if(home()){begin(null,direction);return;}
  if(!isActive())return;
  if(countdown>0){
    countdown=0;$('ready-count').hidden=true;last=0;
    if(!game.daily && !game.elapsed && !game.steps){
      game.start({initial:direction,opening:true});render(performance.now());return;
    }
  }
  game.turn(direction);
}
function openPanel(mode,title,html,focusBack=null){
  if(!panel.open){
    returnFocus=focusBack || document.activeElement;
    transitionPause=isActive();
    if(transitionPause)pause();
  }
  panelMode=mode;
  $('panel-title').textContent=title;$('panel-body').innerHTML=html;
  if(!panel.open)panel.showModal();
  refreshIllustrations(panel);
  panel.querySelector('.panel-paper').scrollTop=0;
  $('panel-close').focus({preventScroll:true});
}
function closePanel(silent=false){
  if(!panel.open)return;
  const continueGame=transitionPause;
  transitionPause=false;cardRequest++;panelMode='';
  panel.close();
  if(!silent) {
    if(continueGame)resume();
    else if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  }
}
function help(){
  const art=[icon('up'),foodIcon(theme,theme.emblem),icon('star'),icon('calendar')];
  openPanel('help',t.help,'<div class="guides">'+t.how.map((text,i)=>'<div class="guide-row"><span>'+art[i]+'</span><p>'+(i===0?'<b>'+(touch.matches?t.touch:t.keyboard)+'</b> ':'')+text+'</p></div>').join('')+
    '</div><button class="big primary main-btn" data-action="close">'+t.close+'</button>');
}
function invitation(){
  pendingDay=today();
  const d=pendingDay,item=THEMES[d.themeIndex];
  const record=album.day?.date===d.date?album.day:null;
  openPanel('daily',t.daily,'<p class="caption">'+d.date.replace(/-/g,'.')+'  ·  '+item.scene[Number(lang==='en')]+'</p>'+
    '<div class="almanac" style="background-image:url('+backgroundUrl(item)+')">'+friend(item)+'</div><p class="goal-title">'+t.dailyGoal+goalName(t,d)+'</p>'+
    '<p class="goal-copy">'+t.dailyNote+'</p>'+
    (record?'<p class="book-tip">'+(record.won?t.cleared+' · ':'')+t.dailyBest(record.best)+'</p>':'')+
    '<button class="big primary main-btn" data-action="start-daily">'+t.dailyPlay+'</button>');
}
function journal(){
  const content=THEMES.map(item=>{
    const page=album.holidays[item.id],complete=!!page.date;
    return '<button class="book-row" data-page="'+item.id+'" aria-label="'+item[lang]+' · '+t.best(page.best)+' · '+(complete?t.earn:countBits(page.mask)+'/5')+'">'+
      friend(item)+'<span class="detail"><b>'+item[lang]+'</b><span class="record">'+t.best(page.best)+'</span><span class="book-foods">'+foodStrip(item,page.mask)+'</span></span>'+
      '<span class="stamp'+(complete?' yes':'')+'">'+(complete?icon('check'):countBits(page.mask)+'/5')+'</span></button>';
  }).join('');
  openPanel('book',t.album,'<p class="caption">'+t.journal(summary(album))+'</p><div class="book-grid">'+content+'</div><p class="book-tip">'+t.journalTip+'</p>'+
    (album.writable?'':'<p class="storage-error">'+t.storage+'</p>'));
}
async function detail(item){
  panelTheme=item;
  const page=album.holidays[item.id],earned=!!page.date;
  const entry=++cardRequest;
  const vista=earned?'<div class="album-art"><canvas id="postcard-art" width="1500" height="1050"></canvas></div>':
    '<div class="almanac" style="background-image:url('+backgroundUrl(item)+')">'+friend(item)+'</div>';
  openPanel('detail',item.scene[Number(lang==='en')],vista+
    '<div class="detail-foods">'+foodStrip(item,page.mask,'detail')+'</div><p class="goal-copy">'+(earned?t.unlockedDate(page.date):t.journalTip)+'</p>'+
    '<div class="panel-actions"><button class="big secondary" data-action="'+(home()?'journal':'close')+'">'+(home()?t.back:t.close)+'</button>'+
    (earned?'<a class="big primary" aria-disabled="true" id="save-card" download="Little-Snake-'+item.id+'-'+page.date+'.png">'+t.saving+'</a>':'<button class="big primary" data-action="start-holiday">'+t.tryNow+'</button>')+'</div>');
  if(!earned)return;
  try{
    const url=await paintPostcard($('postcard-art'),item,lang,page.date);
    if(panel.open&&panelMode==='detail'&&cardRequest===entry){
      const a=$('save-card');a.href=url;a.removeAttribute('aria-disabled');a.textContent=t.download;
    }
  }catch{
    if(entry===cardRequest&&panelMode==='detail')$('save-card').replaceWith(t.printFail);
  }
}
function themes(){
  if(!['running','paused'].includes(state())||game.daily)return;
  openPanel('themes',t.changeTrip,'<p class="caption">'+t.another+'</p><div class="festival-picker" id="extra-picker"></div>');
  pickers($('extra-picker'));
}

$('start-button').onclick=()=>begin();
$('daily-button').onclick=invitation;$('album-button').onclick=journal;
$('pause-help').onclick=$('help-button').onclick=help;
$('pause-language').onclick=$('language-button').onclick=()=>{lang=lang==='zh'?'en':'zh';album.language=lang;remember();localize();};
$('pause-sound').onclick=$('sound-button').onclick=async()=>{
  try { await music.toggle();updateAudio(); }
  catch {if(home())toast(t.noSound);else speak(t.noSound);}
};
$('festival-picker').onclick=e=>{
  const item=e.target.closest('[data-choice]');
  if(item){select(byId(item.dataset.choice));music.jingle([69+theme.sprite,76+theme.sprite]);}
};
$('charm').onclick=()=>{
  taps++;
  if(!reduced.matches)$('charm').animate([{transform:'scale(1)'},{transform:'translateY(-8%) rotate(6deg) scale(1.04)'},{transform:'scale(1.06,.96)'},{transform:'none'}],{duration:530});
  upcomingRainbow=upcomingRainbow||taps%5===0;
  toast(upcomingRainbow?t.rainbow:theme.secret[Number(lang==='en')]);
  music.jingle(upcomingRainbow?[72,76,79,84]:[69,74],.066);
};
$('theme-button').onclick=themes;
$('pause-button').onclick=()=>isActive()?pause():resume();
$('review-knot').onclick=()=>outcome(!$('message').hidden,true);
$('message-primary').onclick=()=>begin(game.daily);
$('resume-round').onclick=resume;
$('rest-button').onclick=$('message-secondary').onclick=reset;
$('message-card').onclick=()=>detail(byId(unlocked[0]||theme.id));
$('panel-close').onclick=()=>closePanel();
panel.addEventListener('cancel',e=>{e.preventDefault();closePanel();});
panel.addEventListener('click',e=>{
  if(e.target===panel){closePanel();return;}
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.choice){select(byId(b.dataset.choice));closePanel();return;}
  if(b.dataset.page){detail(byId(b.dataset.page));return;}
  switch(b.dataset.action){
    case 'journal':journal();break;
    case 'close':closePanel();break;
    case 'start-daily':begin(pendingDay);break;
    case 'start-holiday':select(panelTheme);begin();break;
  }
});
const pad=$('direction-pad');
pad.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-direction]');
  if(b&&!b.disabled&&acceptsPad(e)){e.preventDefault();steer(b.dataset.direction);}
});
pad.addEventListener('click',e=>{
  const b=e.target.closest('[data-direction]');
  if(b&&e.detail===0)steer(b.dataset.direction);
});
const keymap={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'left',d:'right',w:'up',s:'down'};
document.addEventListener('keydown',e=>{
  if(panel.open||e.altKey||e.ctrlKey||e.metaKey||e.target?.isContentEditable)return;
  const dir=keymap[e.key]||keymap[e.key.toLowerCase()];
  if(dir){e.preventDefault();if(!e.repeat)steer(dir);}
  else if(e.code==='Space'||e.key===' '){
    if(e.repeat){e.preventDefault();return;}
    if(e.target.closest('button,a'))return;
    e.preventDefault();
    if(home())begin();else if(isActive())pause();else if(state()==='paused')resume();
  }else if(e.key==='Escape'&&isActive()){e.preventDefault();pause();}
  else if(e.key==='Enter'&&!e.target.closest('button,a')&&home()){e.preventDefault();begin();}
});
function swipeStart(event){
  if(swipe||!event.isPrimary||event.button!==0||event.target.closest('button,#message,nav,a')||panel.open||(!isActive()&&!home()))return;
  swipe={x:event.clientX,y:event.clientY,id:event.pointerId};
  event.currentTarget.setPointerCapture(event.pointerId);
}
function swipeMove(event){
  if(swipe?.id!==event.pointerId)return;
  const dx=event.clientX-swipe.x,dy=event.clientY-swipe.y;
  const x=Math.abs(dx),y=Math.abs(dy);
  if(Math.max(x,y)<Math.max(10,Math.min(16,board.clientWidth*.034))||Math.max(x,y)<Math.min(x,y)*1.12)return;
  swipe.x=event.clientX;swipe.y=event.clientY;
  steer(x>y?(dx>0?'right':'left'):(dy>0?'down':'up'));
}
function endSwipe(e){if(swipe?.id===e.pointerId)swipe=null;}
for(const scope of [$('playing'),$('welcome')]){
  scope.addEventListener('pointerdown',swipeStart);
  scope.addEventListener('pointermove',swipeMove);
  scope.addEventListener('pointerup',e=>{swipeMove(e);endSwipe(e);});
  scope.addEventListener('lostpointercapture',endSwipe);
  scope.addEventListener('pointercancel',endSwipe);
}
function leaveGame(){
  if(isActive())pause();
  if(panel.open)transitionPause=false;
  last=0;
}
window.addEventListener('blur',leaveGame);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)leaveGame();
  else if(home()&&!panel.open)stateUI();
});
window.addEventListener('storage',event=>{
  if(event.key!==storageKey||event.newValue===null)return;
  mergeProgress(album,restore(storage));
  if(home()&&!panel.open){stateUI();pickers($('festival-picker'));}
});
reduced.addEventListener('change',()=>{
  scene.clear();
  if(!home())render(performance.now());
});
drawIcons();weather();localize();
