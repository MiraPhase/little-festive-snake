# 小蛇过节 · Little Snake

收集一口春天，或咬一小口月亮。一条会换装的小蛇，六座节日小世界，每局一分钟。

[**来一局 · Play**](https://miraphase.github.io/little-festive-snake/)　·　[下载](https://github.com/MiraPhase/little-festive-snake/releases/latest/download/little-festive-snake.zip)　·　[English](#english)

[![六个节日里的一分钟](media/welcome.jpg)](https://miraphase.github.io/little-festive-snake/)

## 开始

使用 Node.js 20 或更新版本。无需安装依赖，无构建步骤，所有插画和字体均在本地。
- `npm run dev`：在 http://127.0.0.1:4173 打开预览。也可使用 `npm run dev -- --port 4174` 指定端口。
- `npm test`：运行 Node 原生测试，覆盖运动、穿边、自撞、输入缓冲、计时、暂停、加速、摘星、2026 全年 365 条挑战路径、图鉴、跨页面存档合并、双语提示与资源。
- 发布入口为 `docs/index.html`。将 `docs/` 作为静态网站根目录，保持相对路径；不要用文件管理器双击 HTML 打开，浏览器会阻止从本地文件加载模块。

## 旅行手册

- 点「来一局」，也可从首页直接按箭头或 WASD 出发。手机在棋盘或旁边的空白处滑动，也能用两只拇指交替点方向键。空格或右上角的暂停按钮可休息，窗口失焦也会自动暂停。暂停不会遮住棋盘，准备好再按「继续玩」。
- 四边相通，小心不要撞到自己的身体。靠近边缘时，两个出口会同时亮起；快到点心所在的行或列时，一串金色小点会提示转弯位置。打结后点「看撞点」，可以停在最后一格看清撞在哪里。普通模式坚持 60 秒就能过关，吃点心每份加 1 分。每吃 3 份，如果场上还没有星星，就会出现一颗限时星星：赶在金色圆圈消失前摘下它，加 2 分、尾巴缩短 3 格。最短保留 6 格。
- 吃到的点心会贴进「节日手账」。每个节日都有 5 种不同的点心；在同一局收齐同一节日的 5 种并坚持到结束，即可收到一张带日期的明信片。手账里可以打开和保存 1500 × 1050 的 PNG 图片。
- 普通模式在棋盘左上角换装不会中断游戏。跨节日吃到的点心各归各页；最高分按本局只收集一个节日的成绩记录。
- 「每日挑战」按设备当地日期安排固定的开局与目标，每 20 秒提速一次。提速前 3 秒有文字提醒，左上角的箭头显示当前速度。吃够了也别松懈，得坚持到结束。挑战可以反复重来，同日保留最高分和通过记录。
- 声音默认关闭。开启后会播放每个场景各自的八音盒主题、吃点心与结算音效。手机可以在暂停中切换语言和声音。
- 试试在首页摸摸小蛇，五次有惊喜。

![一局游戏的实际画面](media/play.jpg)

## 项目结构

- `docs/engine.js`：17 × 17 环形棋盘、步进时钟、转向缓冲、食物、摘星与每日挑战。
- `docs/app.js`：对局生命周期、输入、手账和对话框。
- `docs/playfeel.js`：转弯提示、速度与进度反馈、读屏方向与触屏按键。
- `docs/holidays.js`、`words.js`：六个节日、双语文字、贴纸与存档。
- `docs/illustrations.js`、`renderer.js`、`postcard.js`、`music.js`：本地画集、Canvas 动画、PNG 明信片和 Web Audio 音乐。

只在当前浏览器的 `little-festive-snake:album:v1` 保存节日、语言、贴纸、明信片日期、分数与当日挑战记录，不使用账号、跟踪脚本或外部数据服务。同一浏览器开了多个游戏页时，存档会合并已收集的点心、首张明信片日期与最高分。设备禁止本地存储时仍可在本次会话游玩并保存明信片。

六幅背景和六套主角服饰为本版原创绘本插画，保留早期版的 30 个点心、12 个角饰和字体。背景、角色、点心和角饰均以 WebP 自托管，蛇身、装束、星星、烟花和纸卡由 Canvas 实时绘制。自托管字体 ZCOOL KuaiLe、Caveat 均依 SIL Open Font License 1.1 授权，授权原文见 `docs/assets/OFL-ZCOOL.txt` 与 `OFL-Caveat.txt`。

## English

[Play in your browser](https://miraphase.github.io/little-festive-snake/) and tap EN for English. Choose a holiday and collect the treats before the minute runs out. The four edges wrap around. Use arrow keys, WASD or a swipe, and press Space to pause. Tap the little snake five times on the opening screen for a surprise.

Download and unzip the project, then run `npm run dev` with Node.js 20+ and open the address printed in your terminal. Run `npm test` to check the game engine, holiday album and the daily challenge. No build or external services are needed.

哪一天的挑战把你绕晕了？欢迎在 [Issues](https://github.com/MiraPhase/little-festive-snake/issues) 附上日期、节日和那一步的方向。不要上传个人存档。

[MIT](LICENSE) · [素材与字体说明](ASSETS.md) · [Mira](https://github.com/MiraPhase)
