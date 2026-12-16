import { THEMES } from './holidays.js';
export {THEMES};

// Measured once on the original art. Don't read back millions of canvas pixels on every phone.
const rectangles = {"holiday-foods":[[17,20,141,137],[179,24,143,129],[331,34,147,114],[484,45,161,102],[654,22,134,137],[21,169,135,154],[184,167,134,156],[339,168,133,155],[502,169,126,154],[651,171,132,146],[16,339,144,131],[175,345,151,126],[332,339,146,133],[483,349,167,128],[652,323,131,160],[15,488,143,137],[177,487,141,134],[329,486,147,139],[487,499,150,123],[644,492,145,130],[13,648,159,122],[183,631,132,149],[324,644,158,125],[488,647,148,127],[645,640,142,135],[19,774,137,163],[178,780,139,149],[333,791,148,139],[487,790,157,130],[645,788,145,141]],"holiday-corners":[[71,34,270,287],[380,132,233,210],[779,19,297,272],[1105,136,290,220],[67,378,280,311],[382,514,286,192],[810,377,267,263],[1100,495,262,212],[99,734,260,266],[381,882,244,170],[760,732,317,312],[1111,858,278,201]],"friends":[[58,10,399,488],[583,6,353,492],[1077,14,367,485],[92,508,354,514],[558,516,404,506],[1081,508,392,514]]};
const atlases = {};
for (const id of Object.keys(rectangles)) {
  const img = new Image();
  img.addEventListener('load', () => refreshIllustrations());
  img.src = './assets/' + id + '.webp';
  atlases[id] = img;
}
export function mascotStyle(theme) {
  const [x,y,w,h] = rectangles.friends[theme.sprite];
  return 'aspect-ratio:'+w+'/'+h+'; background-size:'+(153600/w)+'% '+(102400/h)+'%; background-position:'+(100*x/(1536-w))+'% '+(100*y/(1024-h))+'%;';
}
export function friend(theme) {
  return '<span class="mascot" aria-hidden="true" style="'+mascotStyle(theme)+'"></span>';
}
export function foodIcon(theme, variant = 0) {
  return '<canvas class="food" width="104" height="104" data-food="'+(theme.row*5+variant)+'" aria-hidden="true"></canvas>';
}
export function cornerIcon(theme, bottom) {
  return '<canvas class="corner-illustration" width="362" height="362" data-corner="'+(theme.row*2+Number(bottom))+'" aria-hidden="true"></canvas>';
}
function draw(ctx,id,index,x,y,size) {
  const img = atlases[id];
  if (!img?.naturalWidth) return false;
  const [left,top,w,h] = rectangles[id][index], r = size/Math.max(w,h);
  ctx.drawImage(img,left,top,w,h,x-w*r/2,y-h*r/2,w*r,h*r);
  return true;
}
export function drawFood(ctx,row,column,x,y,size) { return draw(ctx,'holiday-foods',row*5+column,x,y,size); }
export function drawFriend(ctx,theme,x,y,size) { return draw(ctx,'friends',theme.sprite,x,y,size); }
export function refreshIllustrations(scope = document) {
  for (const canvas of scope.querySelectorAll('canvas[data-food],canvas[data-corner]')) {
    const key = canvas.dataset.food != null ? 'food' : 'corner';
    if (canvas.dataset.drawn === canvas.dataset[key]) continue;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (draw(ctx,key==='food'?'holiday-foods':'holiday-corners',+canvas.dataset[key],canvas.width/2,canvas.height/2,canvas.height))
      canvas.dataset.drawn = canvas.dataset[key];
  }
}
export const backgroundUrl = theme => './assets/'+theme.id+'.webp';
const cache = new Map();
export function getScene(theme) {
  if (!cache.has(theme.id)) {
    const image = new Image();
    image.src = backgroundUrl(theme);
    cache.set(theme.id,image);
  }
  return cache.get(theme.id);
}
export async function awaitArtwork(theme) {
  const pictures = [getScene(theme), atlases.friends, atlases['holiday-foods']];
  await Promise.all([document.fonts.ready, ...pictures.map(img=>img.decode())]);
  return pictures[0];
}

const glyphs={
  book:'<path d="M5 3h13a2 2 0 0 1 2 2v15H6a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2Zm-2 14a3 3 0 0 1 3-3h14M8 3v11"/><path d="m12 8 1.5 1.5L17 6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2.5 2.5L16 13"/>',
  mute:'<path d="m11 4-6 5H2v6h3l6 5V4Zm5 5 6 6m0-6-6 6"/>',
  sound:'<path d="m11 4-6 5H2v6h3l6 5V4Zm4 4q4 4 0 8m3-11q7 7 0 14"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M8.7 9a3.3 3.3 0 1 1 5.4 2.4c-1.4.9-2.1 1.3-2.1 2.4m0 3.1v.1"/>',
  clock:'<circle cx="12" cy="13.5" r="8"/><path d="M12 9v5l3 1M9 2h6m-3 0v3m6 3 2-2"/>',
  star:'<path d="M12 2c.9 0 2.6 5.9 3.6 6.4s6.3.4 6.4 1.5-4.3 4.3-4.6 5.1 1.5 6-.1 6.5-4.6-2.9-5.3-2.9-4.8 3.4-5.8 2.7.6-5.8.3-6.6S1.7 11 2 9.8s5.3-.8 6.4-1.4S11 2 12 2Z" fill="#ffce45" stroke="#854922" stroke-width="1.7"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4.3"/>',
  up:'<path d="m4 15 8-8 8 8" stroke-width="3.5"/>',
  close:'<path d="M6 6l12 12M6 18 18 6" stroke-width="3"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M4 16l5-5 3 3 2-2 5 5m-3-9h.2v.2H16z"/>',
  check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
  play:'<path d="M6 4v16l13-8Z" fill="currentColor"/>',
  speed:'<path d="m3 6 4.5 6L3 18"/><path d="m10 6 4.5 6-4.5 6"/><path d="M17 6l4.5 6-4.5 6"/>',
  trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0Zm0 2H3c0 5 1 6 5 6m9-6h4q0 6-5 6m-4 2v5m-4 1h8"/>',
  home:'<path d="m3 11 9-8 9 8m-16-2v12h5v-7h4v7h5V9"/>'
};
export const icon=name=>'<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+glyphs[name]+'</svg>';
export function drawIcons(root=document) {
  for(const span of root.querySelectorAll('[data-icon]')) span.innerHTML = icon(span.dataset.icon);
}
