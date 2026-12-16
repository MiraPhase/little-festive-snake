export const THEMES = [
  {id:'christmas', zh:'圣诞节', en:'Christmas', row:1, sprite:0, emblem:2, short:'Xmas',
    foods:['姜饼人','拐杖糖','圣诞树饼干','圣诞袜饼干','金铃饼干'],
    names:['Gingerbread','Candy cane','Tree cookie','Stocking','Golden bells'],
    scene:['初雪面包房','Snowfall Bakery'], note:['雪落在鼻尖，糖化在舌尖。','Snow on my nose, sugar on my tongue.'],
    secret:['听，雪地里有细碎的铃声。','Tiny bells are ringing in the snow.']},
  {id:'lunar',zh:'春节',en:'Lunar New Year',row:2,sprite:1,emblem:2,short:'New Year',
    foods:['小笼包','汤圆','橘子','年糕','糖葫芦'],names:['Dumplings','Rice balls','Mandarin','Rice cake','Hawthorn candy'],
    scene:['灯火小镇','Lantern Town'], note:['绕过整座小镇，还是家里的灯最亮。','Of all the lanterns in town, home shines brightest.'],
    secret:['把好运，悄悄装进口袋。','A little luck, tucked in your pocket.']},
  {id:'sakura',zh:'樱花季',en:'Sakura',row:4,sprite:2,emblem:4,
    foods:['樱饼','三色团子','鲷鱼烧','草莓大福','樱花饼干'],names:['Sakura mochi','Dango','Taiyaki','Berry daifuku','Blossom cookie'],
    scene:['樱花野餐会','Petal Picnic'], note:['春风拐了个弯，把花瓣送进了茶杯。','Spring took a turn and left a petal in my tea.'],
    secret:['一朵樱花，只送给你。','One tiny blossom, just for you.']},
  {id:'moon',zh:'中秋节',en:'Mid-Autumn',row:3,sprite:3,emblem:1,short:'Moon',
    foods:['月饼','玉兔月饼','柚子','桂花糕','柿子'],names:['Mooncake','Bunny cake','Pomelo','Osmanthus cake','Persimmon'],
    scene:['月光码头','Moonlit Pier'], note:['咬一小口月亮，给你留一大半。','Just one bite of the moon. The rest is for you.'],
    secret:['月亮替你许了一个愿。','The moon made a wish for you.']},
  {id:'halloween',zh:'万圣节',en:'Halloween',row:0,sprite:4,emblem:1,short:'Boo!',
    foods:['小幽灵','南瓜糖','缤纷糖果','蝙蝠饼干','猫咪饼干'],names:['Tiny ghost','Pumpkin candy','Fruit candy','Bat cookie','Cat cookie'],
    scene:['南瓜山谷','Pumpkin Valley'],note:['那团追了我一路的影子，原来是尾巴。','That shadow chasing me? My very own tail.'],
    secret:['嘘，小幽灵在给你加油。','Psst. A tiny ghost is cheering for you.']},
  {id:'birthday',zh:'生日','en':'Birthday',row:5,sprite:5,emblem:0,
    foods:['纸杯蛋糕','草莓蛋糕','甜甜圈','彩虹糖','星星饼干'],names:['Cupcake','Berry cake','Doughnut','Rainbow candy','Star biscuit'],
    scene:['奶油云朵岛','Frosting Island'],note:['先别吹蜡烛，我把这一分钟送给你。','Before you blow the candles out, this minute is yours.'],
    secret:['今天的愿望，都会发芽。','May your little wishes bloom.']}
];
export const byId = id => THEMES.find(h=>h.id === id) || THEMES[0];
export const countBits = mask => (mask & 31).toString(2).split('1').length-1;
export function seasonal(day) {
  const [year,month,date] = day.split('-').map(Number);
  if (month === 12) return THEMES[0];
  if (month === 1 || month === 2) return THEMES[1];
  if (month >= 3 && month <= 5) return THEMES[2];
  if (month === 9 || month === 10 && date < 10) return THEMES[3];
  if (month === 10 || month === 11) return THEMES[4];
  return THEMES[5];
}

export const storageKey='little-festive-snake:album:v1';
const int=(n,max=999)=>Number.isInteger(n) && n>=0 && n<=max ? n : 0;
const validDate=value=>typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value;
export function restore(storage) {
  let raw = {}, writable = true;
  try { raw = JSON.parse(storage().getItem(storageKey) || '{}') || {}; }
  catch { writable = false; }
  const holidays = {};
  for (const {id} of THEMES) {
    const {best, mask, date} = raw.holidays?.[id] || {};
    holidays[id] = {
      best:int(best), mask:int(mask,31),
      date:validDate(date) ? date : null
    };
  }
  const validDay = validDate(raw.day?.date);
  return {
    holidays, writable, theme:THEMES.some(t=>t.id===raw.theme) ? raw.theme : null,
    language:raw.language === 'en' ? 'en' : 'zh',
    day: validDay ? {date:raw.day.date, best:int(raw.day.best), won:raw.day.won===true} : null
  };
}
// A second tab may have earned a stamp since this one was opened. Merge only
// progress, never the current run or the language and holiday being played.
export function mergeProgress(album,saved) {
  for(const {id} of THEMES) {
    const page=album.holidays[id], old=saved.holidays[id];
    page.mask|=old.mask;
    page.best=Math.max(page.best,old.best);
    if(old.date && (!page.date || old.date<page.date))page.date=old.date;
  }
  if(!saved.day)return;
  if(!album.day || saved.day.date>album.day.date)album.day={...saved.day};
  else if(saved.day.date===album.day.date){
    album.day.best=Math.max(album.day.best,saved.day.best);
    album.day.won ||= saved.day.won;
  }
}
export function save(storage,album) {
  try {
    mergeProgress(album,restore(storage));
    const {holidays,theme,language,day} = album;
    storage().setItem(storageKey, JSON.stringify({holidays,theme,language,day}));
    album.writable = true;
  } catch { album.writable = false; }
}
export function summary(album) {
  const rows=Object.values(album.holidays);
  return {
    treats:rows.reduce((n,h)=>n + countBits(h.mask),0),
    postcards:rows.filter(h=>h.date).length,
    best:Math.max(0,...rows.map(h=>h.best))
  };
}

// Always bank eaten stickers, even when the player knots up before the bell.
// Postcards require all five flavors of that festival in one completed minute.
export function bankRound(album, game, masks, date) {
  const unlocked = [];
  const best = Object.keys(masks).length === 1;
  for (const [id,mask] of Object.entries(masks)) {
    const page = album.holidays[id];
    if (!page) continue;
    page.mask |= mask;
    if (best) page.best = Math.max(page.best, game.points);
    if (game.status === 'won' && mask === 31 && !page.date) {
      page.date = date;
      unlocked.push(id);
    }
  }
  if (game.daily) {
    const earlier = album.day?.date === game.daily.date ? album.day : null;
    album.day = {
      date:game.daily.date, best:Math.max(earlier?.best || 0, game.points),
      won:Boolean(earlier?.won || game.earned)
    };
  }
  return unlocked;
}
