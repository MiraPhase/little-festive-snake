import {awaitArtwork, drawFriend, drawFood} from './illustrations.js';

export async function paintPostcard(canvas,theme,lang,date) {
  const img=await awaitArtwork(theme), en=lang==='en';
  canvas.width=1500;canvas.height=1050;
  const c=canvas.getContext('2d');
  c.imageSmoothingQuality='high';
  c.fillStyle='#fff5d9'; c.fillRect(0,0,1500,1050);
  c.drawImage(img,28,28,1444,813);
  c.fillStyle='#52372540';
  c.beginPath();c.ellipse(748,680,170,25,0,0,Math.PI*2);c.fill();
  drawFriend(c,theme,750,454,465);
  c.textAlign='center';
  c.fillStyle='#fff6dc';c.strokeStyle='#302738';c.lineWidth=13;c.lineJoin='round';
  c.font=en?'bold 86px Caveat, cursive':'bold 65px "PingFang SC", "Microsoft Yahei", sans-serif';
  const title=theme.scene[Number(en)];
  c.strokeText(title,750,152,790);c.fillText(title,750,152,790);
  c.textAlign='left';c.fillStyle='#4c2d22';
  c.font=en?'bold 48px Caveat, cursive':'bold 42px "PingFang SC","Microsoft Yahei",sans-serif';
  c.fillText(theme.note[Number(en)],76,937,987);
  c.font='bold 46px Caveat, cursive';
  c.fillStyle='#82614c';c.fillText('Little Snake  ·  '+date.replace(/-/g,'.'),75,1000);
  for(let i=0;i<5;i++) drawFood(c,theme.row,i,1094+i*75,955,67);
  c.save();c.translate(1290,753);c.rotate(-.15);
  c.fillStyle='#fff6df';c.beginPath();c.roundRect(-119,-55,238,110,18);c.fill();
  c.lineWidth=5;c.strokeStyle='#b54235';c.setLineDash([7,5]);c.beginPath();c.roundRect(-107,-43,214,86,12);c.stroke();
  c.textAlign='center';c.fillStyle='#ad392f';c.font='bold 50px Caveat, cursive';c.fillText('60 sec',0,16);
  c.restore();
  return canvas.toDataURL('image/png');
}
