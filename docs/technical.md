# 技术说明

## 运行

用浏览器打开 [index.html](../index.html) 就能玩，改完刷新即可。也可以打包成 `皇国 万古帝域.exe`；目前先用网页版开发，之前打包过的 exe 不包含最新内容。

游戏用 HTML + Canvas 2D + 原生 JavaScript 写成。`index.html` 只有页面骨架，样式在 `css/`，代码在 `js/`，要整个文件夹放在一起才能运行。没有用框架。声音用 Web Audio 实时合成，没有音频文件；图片在 `assets/`，载入失败时大多会改用代码画的版本。唯一的外部资源是 Google Fonts 字体，连不上时改用系统字体。

## 代码结构

| 文件夹 | 内容 |
|---|---|
| `js/core` | 画布、选项、翻译、输入、声音、手感、状态、每一步 |
| `js/player` | 主角：移动攻击、回血、休息、死亡、造型 |
| `js/enemies` | 旧四段的小怪 |
| `js/world` | 旧四段的关卡、互动和对话 |
| `js/wasteland` | 九天荒原：地图、敌人、战兽、对白、画面 |
| `js/haven` | 苏醒之地和旅者营地：地形、人物、营地的灯、画面 |
| `js/camp` | 圣卫军营：地图、机关、守军、气死狗、画面 |
| `js/render` | 通用画法、界面、光照、微调参数、每帧画面 |
| `js/ui` | 主页面、暂停菜单、学会新能力的教学图 |
| `js/main.js` | 读存档、开始循环，必须最后加载 |

这些是按顺序加载的普通脚本，不是 `import` / `export` 模块，因为浏览器不让双击打开的网页加载那种模块。所以：

- 所有文件共用同一批名字，新名字不能和别的文件重复。
- 加新文件时，要在 `index.html` 里加一行 `<script>`，放在它用到的东西后面。打包脚本会自动收进 `js/` 和 `css/` 里的文件。
- 测试存档：双击 [test-knight.html](../test-knight.html) 会从气死狗门前的灯盏开始，不影响三个存档位。名单在 `js/main.js` 的 `TEST`。

下表的文件都在 `js/` 里。

| 名字 | 文件 | 作用 |
|---|---|---|
| `opt` | `core/options.js` | 语言、音量、震动、对话速度、改过的按键 |
| `KEY0` `ALT` `BIND` | `core/options.js` | 默认主键、固定的备用键、实际生效的按键 |
| `EN` `tr` | `core/i18n.js` | 英文词典（以中文原文为键）、翻译。加新文字时在 `EN` 里补一行；`{jump}` 这类标记会换成玩家现在的按键 |
| `VIEWS` `show` `ACT` | `ui/menu.js` | 主页面和暂停菜单的各页、换页、每个按钮做什么 |
| `UI` `pick` `goBack` | `ui/menu.js` | 菜单的音效（移动、确定、返回、滑动、暂停、开始）、选中时的闪光、返回上一页。菜单里 `Z` / 回车确定，`X` / `Esc` 返回；`UP` 记着每页返回到哪里 |
| `titleArt` `HOME` | `ui/title-art.js` | 主页背景：`assets/ui/title.webp` 加上火光、火星、薄雾、落叶；图没载入时用回荒原实景 |
| `ICON` `uiIcon` | `ui/title-art.js` | 图标集 `assets/ui/icons.webp`，每格 96px。菜单里用 `btn(…, { i: 'gear' })` 选图标，图标的小动作写在 `css/style.css` |
| `wing` `wingStep` `drawWing` | `wasteland/oldroad.js` | 气死狗掉出来的羽毛：飘落、捡起、画出来。速度和落点在 `FALL`，图由 `quill` 画 |
| `areaLamp` `gloom` `BLIND` `GLOOM` | `wasteland/map.js` | 哪一片归哪盏灯管、没点灯时多暗。加新灯盏或新地图时，要在 `areaLamp` 里划好范围 |
| `MAPDONE` `hLit` `LANTERN` | `haven/map.js` | 旅者营地的挂灯，一张地图亮一盏。做了新地图，在 `MAPDONE` 加一行 |
| `fireLit` | `camp/scene.js` | 军营的火把和营火有没有燃起来，跟着那一片的灯盏 |
| `learn` `drawLearn` `DEMO` | `ui/learn.js` | 学会能力时的教学图。设 `learn = { t: 0 }` 就会打开，游戏停住，按互动、跳跃、攻击或 Enter 关掉 |
| `quill` `lightFlower` `flyWings` | `ui/learn.js` | 羽毛、二段跳踏出来的花、背后闪一下的翅膀。教学图和游戏里用的是同一套 |
| `goldFrame` `plate` `keyCap` `hudBulb` | `render/hud.js` `render/tips.js` | 黑金风格的对话框、按键和血量灯泡；颜色在 `TIP` |
| `sfx` `crack` `hum` | `core/audio.js` | 音调、噪声、回血蓄力声 |
| `FEEL` `impact` | `core/feel.js` | 手感参数、命中反馈 |
| `SOLID` `SPIKE` `FLOWER` | `world/level.js` | 地面和平台、尖刺、弹跳花 |
| `USE` `BENCH` `ZONES` | `world/level.js` | 可互动的东西、休息点、区域名称和配色 |
| `spawn` `populate` | `core/state.js` | 重生、放置小怪和 Boss |
| `refill` `backStep` | `core/state.js` | 休息时补回被打倒的小怪：活着的不动，要补的等离开画面才出现 |
| `hero` `slash` | `player/hero.js` | 主角移动和回血、攻击判定 |
| `enemies` | `enemies/foes.js` | 小怪行为 |
| `choose` `bossStep` `knightHit` `beat` | `camp/knight.js` | 气死狗选招、出招、挨打、被打败；场地是 `AL`～`AR`，地面高度是 `KY` |
| `CSOLID` `TURRET` `GRATE` `CRACK` `ELEV` | `camp/map.js` | 军营的平台、连弩、铁栅、裂墙、升降梯；`csolids` 是会变的（铁闸、吊桥、裂墙、升降梯） |
| `campStep` `CROOMS` | `camp/step.js` | 军营每一步、地图上的房间 |
| `campFoes` `campFoe` `houndBlock` | `camp/foes.js` | 守军的摆放、行为；盾犬目前没有放进地图 |
| `flyChase` | `wasteland/foes.js` | 蜂兵和猫头鹰共用的飞行追人，参数是速度和看见的距离 |
| `RAMPART` `CSET` `pave` | `camp/paint.js` | 不会动的城墙塔楼、帐篷旗帜、石板地，画进场景贴图 |
| `campProps` `campMap` `campBack` | `camp/scene.js` `camp/background.js` | 会动的机关和火把、军营地图、暮色远景 |
| `campDrawFoe` `drawBoss` | `camp/foe-art.js` `camp/knight-art.js` | 守军和气死狗的造型 |
| `ELDER` `REST` `LINES` | `wasteland/story.js` `world/mutter.js` | 婆婆按 E 的对白；以 `>` 开头的句子是小精灵说的 |
| `MUTTER` | `world/mutter.js` | 婆婆路过时的自言自语；`mutterStep` 在路过时自动播放，不暂停游戏 |
| `interact` | `world/interact.js` | 按 E 的互动 |
| `dropAll` `lostStep` `drawLost` | `player/death.js` | 死亡掉钱、捡回、画那堆光屑 |
| `HOST` | `ui/menu.js` | 有值代表在 exe 里运行 |
| `WSOLID` `FLOORS` `SAW` `EMIT` `WIND` `JAR` | `wasteland/map.js` | 荒原的平台、脆弱地板、锯刃、箭矢、气流、光屑瓶，用荒原内部坐标 |
| `LIFT` `FIRES` `BULB` `FOGX` | `wasteland/map.js` | 移动石台、烽火台、新灯泡、黑雾 |
| `wildSpawn` `wildFoe` `beastStep` | `wasteland/foes.js` `wasteland/beast.js` | 荒原的敌人摆放、行为、荒原战兽 |
| `wildStep` `wildProps` | `wasteland/step.js` `wasteland/scene.js` | 荒原每一步、场景 |
| `AREAS` `ROADS` `worldMap` `mapStep` | `render/world-map.js` | 大地图：区域的形状、连线、选择和放大（`mapSel` `mapZoom` `mapZ`）。做了新地图，在 `AREAS` 那一格补上 `land` `z` `s` `lamps` `art`，在 `LANDMAP` 加上它的画法 |
| `mapWay` | `render/world-map.js` | 区域地图出口的箭头和目的地名字 |
| `STAKES` `woodStake` `stakeGlint` | `camp/paint.js` | 军营的红尖木刺；`stakeGlint` 在光照层之后补画尖端，暗处也看得到 |
| `wildMap` `mapView` `peekMap` | `render/map-view.js` | 各区域的地图，`mapLand` 是正在看的那一张。`M` 打开会暂停（`mode` 是 `map`）；按住 `Tab` 由 `peekMap` 半透明叠在游戏上，不暂停，透明度是 `PEEK`。荒原的房间写在 `ROOMS`，改关卡布局时要一起改；石框和图标在 `assets/map/` |
| `paintWorld` `chunk` | `wasteland/terrain.js` | 荒原的石头、苔藓和遗迹：按 480 见方画好存起来；`prebuild` 先画主角附近的，走远的丢掉；一块要画几十毫秒，所以分成很多小步，每帧最多花 `BUILD` 毫秒，免得跑图时卡，占用约 130 MB |
| `wildBack` `wildFog` | `wasteland/background.js` | 荒原远景、飘动的雾 |
| `pic` `setPic` | `render/art.js` | 载入 `assets/wasteland/` 里的图片：远景、祭坛、灯（灭 / 亮）、烽火台、二段跳祭台、拱门、石柱、石墙材质、木刺、锯刃、箭矢机关、脆弱地板、薄石台、移动石台。图没载入时自动用回代码画的版本 |
| `DECO` `RELIC` `BACKW` | `wasteland/terrain.js` | 遗迹、战场遗物、后墙的位置 |
| `heroHead` `heroBody` `heroCurl` | `player/hero-art.js` | 主角的头、身体、开场蜷睡的样子；配色和弹性在 `HERO`；`flame` 是火种，`needle` 是残针；`p.fw` 是斗篷撑开的程度（0–1），`p.wind` 表示正在乘风 |
| `heroPic` `heroFrame` `heldNeedle` | `player/hero-pic.js` | 主角的图片动画：`heroFrame` 按状态挑帧，`HF` 是图集 `assets/hero/hero.webp` 的帧表，速度和坐姿位置在 `HP`；跑步时上半身用图（`RUN`），两条腿由 `runLegs` 用代码画、左右交替，一步多远在 `HP.run`；刀光是 `actors.js` 的 `crescent`，判定范围在 `slashBox`；`heldNeedle` 把残针画在身前，再把拳头盖回剑柄上，手只露出一点的帧（位置在 `GRIP`）用代码把拳头画大一些。图没载入时自动用回 `heroBody` |
| `stepOn` `drawPrints` | `player/hero.js` `player/hero-art.js` | 发光足迹：跑步、起跳、落地时留下；空中掉的光粒在 `hero` 里 |
| `lights` `lightLayer` | `render/lighting.js` | 光照层：冷青灰遮罩，在光源处挖开，再用 `lighter` 叠暖光。画在场景之上、主角和光屑之下 |
| `rimLight` `fireGrass` | `render/lighting.js` | 火光照在旗帜、婆婆和草上的暖边 |
| `dust` | `render/tips.js` | 前景光尘 |
| `tipBox` | `render/tips.js` | 所有操作提示的样式 |
| `signStep` `drawSigns` | `render/lighting.js` | 石碑路标：走近淡入文字，走远淡出。加路标就往 `SIGN.list` 加一行 |
| `altar` `ignite` `altarStep` | `wasteland/altar.js` | 存档点祭坛：画法、点亮、坐下休息。`ALTARS` 是三种石座配色，`ALTAR` 是大小、亮度和坐的位置 |
| `beacon` `torchFlame` | `wasteland/props-art.js` | 石柱火炬：背景墙、石柱、草尖的反光，火焰和火星。参数是 `TORCH` 和 `LIGHT.torch` |
| `rimFoe` | `render/actors.js` | 敌人的冷色轮廓光，攻击前摇时加强。参数是 `FOERIM` |
| `ceiling` `cliff` `stake` `contact` | `wasteland/paint.js` | 地下岩顶、挡路的墙边（只画露在外面的侧面，参数是 `CLIFF`）、木刺、小道具接触阴影，都画进场景贴图。参数是 `CEIL` `PROP` |
| `healBack` `healFront` `healLink` | `player/heal.js` | 按住 F 回血的灯花、光纹、飞向灯泡的光丝，参数是 `HEAL`；`p.hl` 是上次回血的时刻 |
| `restLight` `restFront` | `player/rest.js` `player/heal.js` | 灯盏旁回血的光丝和光晕，参数是 `MEND` |
| `seatStep` `seatFrame` | `wasteland/altar.js` `player/hero-pic.js` | 坐上长椅、起身、打盹：前者算进度（参数是 `SEAT`），后者按进度挑主角的图 |
| `altarRoot` | `wasteland/altar.js` | 石座底部的接触阴影和压在前面的草叶，参数是 `ROOT` |
| `tipCard` | `render/tips.js` | 主副双行的提示框，参数是 `TIP.sub` `TIP.subColor` |
| `frontPlant` | `wasteland/background.js` | 最前景的虚焦植物，只模糊一次，存成贴图 |
| `baked` | `wasteland/props-art.js` | 把旗帜、婆婆这类每帧都一样的东西画成贴图，省下每帧重画 |
| `hud` `hudArt` | `render/hud.js` | 左上角界面，每秒更新 30 次，其余时间直接贴图 |
| `LIGHT` `DUST` `STEP` `TIP` `EDGE` `HUDS` `FRONT` `SIGN` | `render/tuning.js` | 上面这些的微调参数，集中在同一个文件 |
| `vol` | `player/hero-art.js` | 角色的明暗和描边 |
| `step` | `core/step.js` | 每一步的游戏逻辑，每秒固定 120 步 |
| `draw` | `render/draw.js` | 画面，与逻辑分开，每帧画一次 |

`mode` 是当前状态：`menu`、`play`、`map`、`talk`、`learn`、`dead`、`end`。

## 坐标

画面高度固定 720，宽度随窗口在 960–1600 之间变化。`x` 向右变大，`y` 向下变大，主要地面在 `y = 900`。平台写成 `[x, y, 宽, 高]`。九天荒原放在 `x = 10000` 以后，由 `wild()` 判断；军营放在 `x = 26000` 以后，由 `camp()` 判断，这时 `wild()` 也是真的，因为两张图共用同一套画法和机关。苏醒之地和旅者营地放在 `x = 40000` 以后，由 `haven()` 判断，`wild()` 同样是真的。

## 调手感

改 `FEEL` 那一行：

| 参数 | 现在 | 作用 |
|---|---|---|
| `hit` | .075 | 砍中小怪的停顿，秒 |
| `boss` | .085 | 砍中 Boss 的停顿 |
| `kill` | .13 | 击杀小怪的停顿 |
| `last` | .32 | 打败 Boss 最后一击的停顿 |
| `block` | .06 | 被盾牌挡住的停顿 |
| `kick` / `killKick` | 11 / 18 | 镜头冲击，普通 / 击杀 |
| `knock` | 520 | 小怪被击退的速度 |
| `spark` | 1 | 命中火花大小 |
| `heal` | 1 | 回血震动强度，0 为关闭 |

其他常用数值在 `hero` 里：

| 项目 | 现在 |
|---|---|
| 跑步速度 | 330 |
| 起跳速度 | 930，松开按键会提早下落；二段跳 800 |
| 重力 | 2400，下落最快 1000 |
| 冲刺 | 速度 900，持续 0.18 秒，冷却 0.5 秒 |
| 攻击 | 动作 0.2 秒，间隔 0.31 秒 |
| 受伤后无敌 | 1.3 秒；这段时间掉进地刺或深坑只送回安全处，不扣血，之后至少还有 0.5 秒保护 |
| 离开平台后仍可起跳 | 0.09 秒 |
| 提前按跳 / 攻击仍有效 | 0.12 / 0.14 秒 |

改了跳跃、速度或冲刺后，要重新确认：只有二段跳过不了裂口，加上冲刺能过；荒原和军营的主路没有二段跳和冲刺也走得完；沉睡古道两样缺一不可。

## 打包成 exe

`皇国 万古帝域.exe` 是一个 Windows 窗口，用系统自带的 WebView2 显示打包在里面的 `index.html`、`css/`、`js/` 和 `assets/`。改完其中任何一个后要重新打包，exe 才会更新（先关掉游戏）：

```powershell
powershell -ExecutionPolicy Bypass -File .\desktop\build.ps1
```

- 只用 Windows 自带的编译器，不用装别的东西。
- `desktop/Program.cs` 是窗口程序：全屏、退出、关窗前存档、只允许开一个。`desktop/lib` 是微软的 WebView2 库，从本机的 Office 里复制来的。
- 存档在 `%LOCALAPPDATA%\ImperialState`，和网页版的存档是分开的。
- 需要 64 位 Windows 和 WebView2 Runtime（Windows 11 自带）。
- exe 没有签名，传给别人时 Windows 可能会提醒“未知发布者”。

## 存档

最多 3 个，存在浏览器的 `localStorage`。存档 1 的键名是 `forest-sprite-2`（原来的存档自动变成存档 1），另外两个后面加 `-slot2`、`-slot3`。上次玩的是哪一个，记在选项的 `slot`。每个存档的内容：

| 字段 | 内容 |
|---|---|
| `bench` | 上次的休息点：`wake`、`home`、`ring`、`deep`、`gate`、`old`、`hut`、`lamp`，军营是 `camp1`～`camp3` |
| `lamps` | 点亮过的灯盏，名字同上 |
| `dash` / `dj` | 是否获得冲刺 / 二段跳 |
| `lit` | 第一盏灯（旅者营地）是否亮了，决定天色 |
| `up` | 是否在苏醒之地醒来过，决定睡醒时说哪一段 |
| `tipMove` `tipJump` | 移动、跳跃提示是否已经出现过；每个存档各只出现一次 |
| `tipAtk` | 攻击提示是否已经出现过；每个存档只在第一次遇到怪物时出现一次 |
| `folk` | 和营地的人各聊过几次 |
| `hv` `rs` | 已经换成苏醒之地开场的存档；重生点已经搬回过一次 |
| `rift` | 苏醒之地下层裂开的地面是否已经砸开（现在还没有办法砸开） |
| `met` | 见过气死狗、荒原战兽几次，决定说哪句开场白 |
| `beast` | 是否打败荒原战兽 |
| `cells` | 荒原地图去过的格子 |
| `rooms` | 荒原和军营去过的房间（军营的以 `c-` 开头）；没有它的旧存档用 `cells` 推算 |
| `got` | 拿过的光屑瓶，按 `JAR` 里的顺序记；新瓶子只能加在最后 |
| `fa` / `fb` | 地底 / 天上的烽火台是否亮了 |
| `nap` | 睡着的战兽看过几段 |
| `bulb` | 是否拿到新灯泡（血量上限 6） |
| `mv` | 地图版本；没有它的旧存档，掉在斗技场一带的光屑会移到新位置 |
| `boss` | 是否打败气死狗 |
| `kn` / `letter` | 和睡着的气死狗说过几次话 / 是否看过信 |
| `gate` | 军营的吊桥是否放下 |
| `walls` | 撞开的裂墙 |
| `coins` | 身上的光屑数量 |
| `sec` | 玩了多少秒，暂停和对话不算 |
| `lost` | 死亡时掉的那一堆：位置和数量；没有就是空 |
| `crack` | 小精灵现在是不是裂开的样子 |
| `seen` | 八个区域是否去过，顺序和 `ZONES` 一样 |

选项另外存在 `forest-sprite-opt`，开始新游戏不会清掉。

读存档的代码必须放在所有 `BENCH` 登记之后（在 `js/main.js` 呼叫 `core/state.js` 的 `readSlot`，旧格式也在那里补齐）。以前放得太早，荒原的存档刷新后读不回来，已修好。

清除浏览器数据会丢失存档和选项。旧版的 `forest-sprite-1` 不再读取，所以加入荒原后会从头开始。改变字段含义时要换键名，否则旧存档可能出错。`seen` 按区域顺序存，增加区域或调整顺序时尤其要注意。

## 已知限制

- 捡到光屑不会马上保存，要等到休息、进入新区域、打败 Boss 或拿到能力时才一起保存。
- 触屏操作、不同浏览器和低配电脑还没有测试。
- 开场地区、荒原和军营以外的地名和台词还是旧版，要改的内容见[需求](requirements.md#路线)。
- 区域判断只看左右位置（`zoneAt`），做上下相连的地图前要先改。开场地区的楼下是例外，在 `core/step.js` 里单独处理。
- 新画风只用在开场地区、九天荒原、圣卫军营和主角身上，旧区域仍是剪影画法。
- 各个 `js` 文件共用全局变量，还没有真正互相隔离。

## 检查清单

每次改动后至少确认：

1. 从苏醒之地醒来，走到营地，进荒原，点亮两座烽火台，打败荒原战兽，走到出口。全程不用二段跳和冲刺。
2. 从荒原出口走进军营，全程只用单跳，打败气死狗，捡起羽毛、看到二段跳的教学图，走到皇城。
3. 向前、向上、空中向下三种攻击都能打中。
4. 回血成功扣 2 格光；中途松手或被打中不扣。
5. 气死狗能打赢，打完有对话，右边的门打开。
6. 有冲刺能过裂口，到达结尾画面。冲刺在光明皇城拿（`world/level.js` 的 `DASHAT`）。
7. 死亡后回到休息点；刷新页面后进度还在。
8. 每一片先暗着，点亮灯盏后亮起来；重进存档后仍是亮的。
