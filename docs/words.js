export const copy = {
  zh: {
    title:'小蛇过节',todayRecord:'今日最佳',dailyProgress:(n,d)=>'已完成 '+n+'，目标 '+d, missingDaily:(d,n)=>'还差 '+n+(d==='stars'?' 颗星':d==='points'?' 分':' 份点心'), subtitle:'Little Snake', album:'节日手账', daily:'每日挑战', play:'来一局', move:'移动', space:'空格', pause:'暂停',
    languages:'Switch to English', board:'小蛇棋盘。滑动或用方向键、WASD 移动，空格暂停。', game:'小蛇过节游戏',
    festivals:'选择节日', switchTheme:'切换节日', soundOn:'打开声音', soundOff:'关闭声音', pauseLabel:'暂停游戏', resumeLabel:'继续游戏',
    charm:'摸摸小蛇', directions:'方向键', up:'向上', left:'向左', down:'向下', right:'向右', help:'怎么玩', close:'关闭',
    speed:n=>'第 '+n+' 档',faster:n=>n+' 秒后加速', spedUp:n=>'已加速 · '+n+' 档',
    keyboardStart:'方向键转弯，四边相通',touchStart:'滑动转弯，四边相通',resuming:'继续出发',record:'新纪录',plusTreat:(name,n)=>'吃到'+name+'，现在 '+n+' 分。',turnTip:'转弯留一格，别撞上自己。',newCard:'收到新明信片',
    paused:'小蛇打个盹', fellShort:'没能撑到最后',reviewKnot:'看撞点',backToScore:'看结算',knotAt:(row,col)=>'撞在第 '+row+' 行，第 '+col+' 列。',onPause:'已暂停',pauseDirection:'前进方向：',starLocation:'星星：',snackLocation:'点心：', resume:'继续玩', rest:'回首页', again:'再来一局',
    lost:'哎呀，打了个结！', complete:'寄来一张明信片！', won:'平安到站！', wonDaily:'今日挑战成功！', missed:'还差一点！',
    rainbow:'抓到彩虹啦！下一局小蛇会变色。', seconds:n=>'剩余 '+n+' 秒', points:n=>n+' 分',
    bites:n=>'点心 '+n, stars:n=>'星星 '+n, collect:n=>'吃到 '+n+' 份点心', starGoal:n=>'摘到 '+n+' 颗星', scoreGoal:n=>'攒够 '+n+' 分',
    stampGoal:'吃齐五种点心，玩满 60 秒', survive:'坚持到最后！', task:'集齐五种换明信片',
    travel:'集齐五种点心', playing:'点心 +1 分', starHint:t=>'摘星 +2 分 · '+t+'s', noSound:'这台设备暂时不能播放声音。',
    starTaken:'摘星成功，尾巴短了！', unlock:'明信片已解锁', postcard:'查看明信片', download:'保存明信片', back:'返回手账',
    journal:n=>n.treats+'/30 种点心  ·  '+n.postcards+'/6 张明信片',
    journalTip:'在一局内吃齐同一节日的 5 种点心，再坚持到 60 秒，就能收到明信片。',
    best:n=>'最高 '+n+' 分', unlockedDate:d=>d+'  收到', preview:'还没收到这张明信片。', tryNow:'玩这个节日',
    dailyGoal:'坚持 60 秒，', dailyNote:'今天的开局和目标固定，每 20 秒加速一次。可以反复挑战。',
    cleared:'今日已通关', notYet:'今天还没挑战', dailyBest:n=>'今日最高 '+n+' 分', dailyPlay:'开始挑战',
    missedText:n=>'距离目标还差 '+n, next:'再收集一下试试吧。', another:'切换节日不清空分数，点心会分别计入手账。',
    keyboard:'方向键或 WASD 转弯，空格暂停。', touch:'滑动或点方向键转弯。', saved:'点心已贴进手账。',
    how:[
      '小蛇会一直往前走。四边相通，注意别撞到自己。跟着金色小点找准转弯的时机。',
      '每份点心加 1 分。同一节日吃齐 5 种，撑过 60 秒，就能收到一张明信片。',
      '每吃 3 份点心就有机会遇见星星。摘下它加 2 分，尾巴缩短 3 格。',
      '每日挑战有新的目标和路线，速度越来越快。今天的关卡可以反复玩。'
    ],
    storage:'当前无法在本机保存进度，本次打开仍可收集。', printFail:'图片还没准备好，稍后再试。', saving:'正在绘制…',
    need:n=>'还差 '+n+' 种点心', gotAll:'集齐啦，坚持到最后！', go:'出发！', playFrom:'开始', afterScore:n=>'本局 '+n+' 分',
    thank:'把今天，过成一个小节日。', earn:'收到明信片', bonus:'彩虹小蛇', changeTrip:'选个节日', trip:'节日之旅'
  },
  en: {
    title:'Little Snake', subtitle:'小蛇过节',todayRecord:'Best today',dailyProgress:(n,d)=>n+' of '+d,missingDaily:(d,n)=>n+(d==='stars'?(n===1?' star':' stars'):d==='points'?(n===1?' point':' points'):(n===1?' treat':' treats'))+' short', album:'Journal', daily:'Daily run', play:'Play', move:'Move', space:'Space', pause:'Pause',
    languages:'切换为中文',board:'Snake board. Swipe, use arrows or WASD to turn. Space to pause.',game:'Little Snake game',
    festivals:'Choose a holiday', switchTheme:'Change holiday',soundOn:'Turn sound on',soundOff:'Turn sound off',pauseLabel:'Pause game',resumeLabel:'Resume game',
    charm:'Pet the snake',directions:'Direction buttons', up:'Up',left:'Left',down:'Down',right:'Right',help:'How to play',close:'Close',
    speed:n=>'Speed '+n, faster:n=>'Faster in '+n+'s', spedUp:n=>'Speed up · '+n,
    keyboardStart:'Arrows to turn. Edges connect.',touchStart:'Swipe to turn. Edges connect.',resuming:'Ready to go?',record:'New best',plusTreat:(name,n)=>name+'. Score: '+n+'.',turnTip:'Leave a gap to avoid your tail.',newCard:'New postcard',
    paused:'A little snake nap',fellShort:'Time left on the clock',reviewKnot:'See knot',backToScore:'Score',knotAt:(row,col)=>'Knot at row '+row+', column '+col+'.',onPause:'Paused',pauseDirection:'Heading: ',starLocation:'Star: ',snackLocation:'Treat: ',resume:'Resume',rest:'Home',again:'Play again',
    lost:'Oops, a little knot!',complete:'A new postcard!',won:'Safe travels!',wonDaily:'Daily run cleared!',missed:'Almost there!',
    rainbow:'A rainbow snake for your next round!',seconds:n=>n+(n===1?' second left':' seconds left'),points:n=>n+(n===1?' point':' points'),
    bites:n=>n+(n===1?' treat':' treats'),stars:n=>n+(n===1?' star':' stars'),collect:n=>'Eat '+n+' treats',starGoal:n=>'Catch '+n+' stars',scoreGoal:n=>'Score '+n+' points',
    stampGoal:'Five flavors. Stay safe for 60s.',survive:'Stay safe to the bell!',task:'Collect all five',travel:'Collect five treats',playing:'Treat +1',starHint:t=>'Star +2 · '+t+'s',noSound:'Sound is unavailable on this device.',
    starTaken:'A star! Your tail is shorter.',unlock:'Postcard earned',postcard:'View postcard',download:'Save postcard',back:'Journal',
    journal:n=>n.treats+'/30 treats  ·  '+n.postcards+'/6 postcards',journalTip:'Collect all five treats from one holiday and survive the full minute in the same round to earn its postcard.',
    best:n=>'Best '+n,unlockedDate:d=>'Received '+d,preview:'This postcard is still on its way.',tryNow:'Play this holiday',
    dailyGoal:'Survive 60s. ',dailyNote:'Same start and goal all day. Speed increases every 20 seconds. Try as often as you like.',
    cleared:'Cleared today',notYet:'Not played yet',dailyBest:n=>'Best today: '+n,dailyPlay:'Start daily run',missedText:n=>n+' short of the goal',next:'Try another bite.',another:'Your score stays. Treats go to their holiday pages.',
    keyboard:'Use arrow keys or WASD. Space pauses.',touch:'Swipe to turn, or tap the arrows.',saved:'Stickers saved to your journal.',
    how:[
      'The edges connect. Line up with the golden crumbs to turn toward a treat, and avoid your own tail!',
      'Each treat is worth one point. Collect all five flavors from one holiday and survive 60 seconds for a postcard.',
      'Every third treat reveals a fleeting star. Catch it for two extra points and a three-segment trim.',
      'The daily run has its own goal and an extra burst of speed every 20 seconds. Replay it as often as you like.'
    ],
    storage:'Progress is available this session only. Device storage is unavailable.',printFail:'The art is still loading. Try again in a moment.',saving:'Drawing…',
    need:n=>n+(n===1?' flavor to go':' flavors to go'),gotAll:'All five! Stay safe.',go:'Go!',playFrom:'Start',afterScore:n=>'Score '+n,
    thank:'Make today a tiny holiday.',earn:'Postcard earned',bonus:'Rainbow snake',changeTrip:'Choose a holiday',trip:'Holiday journey'
  }
};
export function goalName(t,d) {
  return (d.type==='stars' ? t.starGoal : d.type==='points' ? t.scoreGoal : t.collect)(d.goal);
}
