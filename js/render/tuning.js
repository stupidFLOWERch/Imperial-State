// ---------- 画面微调参数：光照、粒子、提示框、描边都在这里改 ----------
const LIGHT = {
  ambient: { color: '#1b3038', alpha: .3 },                 // 冷青灰环境遮罩；alpha 建议 .25~.35，越大越暗
  hero:  { y: 2, core: '#fff1d2', coreR: 70, coreA: .12, halo: '#ffb964', haloR: 240, haloA: .22, hole: .95, breathe: .04, speed: 1.7 },   // 小精灵：暖白光芯 + 淡琥珀外晕
  fire:  { y: -114, core: '#ffc070', coreR: 150, coreA: .1, halo: '#d9772a', haloR: 440, haloA: .27, hole: 1, breathe: .035, speed: 2.3 },   // 休息点的火、点亮的烽火台
  torch: { y: -186, core: '#ffc070', coreR: 120, coreA: .07, halo: '#e08a34', haloR: 460, haloA: .3, hole: 1, breathe: .07, speed: 1.5 },   // 石柱火炬：haloR 光晕半径，haloA 浓度，breathe 呼吸缩放的幅度，speed 呼吸快慢
  shard: { y: -14, core: '#fff3c8', coreR: 16, coreA: .3, halo: '#ffc55a', haloR: 62, haloA: .26, hole: .6, breathe: .2, speed: 15 },        // 掉落的光屑：小而快的闪烁
  rim:   { color: '255,172,84', alpha: .85, fill: .2, range: 330, width: 6, grass: .85, grassR: 300 }                    // 火光照在旗帜、婆婆和草上的暖边
};
const DUST = { n: 34, colors: ['#FFD875', '#FFFDF2'], size: [1, 3], alpha: .8, life: 7, sway: 16, rise: 46 };              // 光尘：数量、颜色、直径、最亮透明度、一轮秒数、左右摆幅、上飘距离
const STEP = { life: 1.8, max: 22, color: '#ffc45e', alpha: .5, air: .045, airLife: .7, splash: 4 };                                  // 足迹：停留秒数、最多几个、光晕颜色和浓度、空中每隔几秒掉一粒、那粒停留多久，splash 跑步每一脚溅起几点光
const GRASS = { life: 2.2, rise: .22, some: .4, r: 24, color: '#e6e08a', halo: '#b8a24a', alpha: .6, glow: .1 };                              // 走过时亮起的草：停留秒数、亮起要几秒、几成的草叶会亮（1 = 全部）、脚边多宽、草叶颜色、柔光颜色、草叶浓度、柔光浓度
const TIP = { bg: '18,20,23', alpha: .75, gold: '#C5A467', worn: '#6f5a36', text: '#efe6d2', key: '#1b1b1d', keyText: '#ffe3a8', radius: 8, size: 20, sub: .67, subColor: 'rgba(232,208,155,.7)', subGap: 5, font: "'Noto Serif SC','Source Han Serif SC','STZhongsong','Songti SC','SimSun',serif" };
const EDGE = { k: .76, haze: 'rgba(122,144,148,.1)' };                                                                     // 描边粗细的倍率；盖在石头和旗帜上的薄雾
// TIP.sub：副标题是主标题的几倍大（.67 = 小 33%）；subColor 副标题颜色，最后一个数是透明度；subGap 两行的间距

const HUDS = { line: '#2B241E', k: .8, alpha: .94, glow: { color: '#FFD875', blur: 3.5, alpha: .6, halo: 46, haloA: .4 }, fps: 30 };  // 左上角：描边颜色、粗细倍率、整体透明度；glow.blur 灯丝外发光的模糊度，alpha 强度，halo 光晕半径
const FRONT = { blur: 2, alpha: .96, haze: '122,146,152', hazeA: .1 };                                                      // 最前景的植物：blur 虚焦程度（建议 1.5~2.5），hazeA 雾气浓度
const SIGN = { near: 175, far: 235, fade: .7, glow: .5, list: [] };      // 石碑路标：多近才出字、多远消失、淡入淡出秒数、刻痕微光
const ALTAR = { k: .185, flame: 1.35, glow: .13, shade: .42, seat: 53, seatY: 27, touch: .42 };                                                   // 存档点祭坛：k 整体大小，flame 火苗大小，glow 灯的光晕，shade 点亮后石座压暗多少，seat/seatY 坐下的位置，touch 举针几秒后点亮
const SEAT = { walk: 230, up: .5, crouch: .24, land: .82, arc: 13, down: .28, doze: .9, calm: .8 };                                                // 坐上长椅：walk 走过去的速度，up 整个动作几秒，crouch 微蹲到几成时起跳，land 到几成时坐下，arc 跳起多高，down 起身几秒，doze 歪下去睡着几秒，calm 起身后几秒内怪物还不会理你
const ROOT = { ao: .55, aoLit: .8, aoColor: '18,20,23', aoH: 13, aoBlur: 2.5, grass: 1, grassL: 1 };                                   // 石座与草地的接缝：ao 阴影透明度，aoLit 点亮后灯光会冲淡阴影，再补一层的浓度，aoH 往石座上蔓延多高，aoBlur 柔和程度；grass 草叶疏密（0 = 不画），grassL 草叶长短
const TORCH = { size: 3.5, sparks: 6, rise: 120, wall: .5, wallR: 330, stone: .8, side: .42, edge: .7 };                                // 石柱火炬：size 火焰大小，sparks 火星数量，rise 火星飘多高；wall/wallR 背景墙反光的强度和半径，stone 自己石柱的反光，side 旁边石柱的反光，edge 火在画面边上时补多少光
const FOERIM = { color: '#bfeef2', alpha: .55, width: 1.7, glow: .3, sky: .4, warn: 1.7 };                                    // 敌人轮廓光：alpha 强度，width 粗细，glow 外圈柔光，sky 在地面上时减到几成，warn 攻击前摇时加强到几倍
const CEIL = { rock: 40, vines: .55, shade: .72, shadeH: 130 };                                                             // 地下的顶：rock 岩壁凸出多少，vines 藤蔓疏密，shade/shadeH 往下的暗角浓度和高度（改完要重开游戏）
const CLIFF = { rock: 11, lit: 72, stone: .8, rim: .6, shade: .6, shadeW: 90, moss: .3 };                                      // 挡路的墙：rock 岩边凸出多少，lit/stone 边上亮起来的石头有多宽多亮，rim 亮边浓度，shade/shadeW 墙投在背景上的暗影，moss 藤蔓疏密
const PROP = { ao: .75, gemR: 2.3, gemA: .3, gemCold: '#9fdcff', gemViolet: '#b48cff' };                                     // 小道具：ao 接触阴影；gemR 水晶微光半径（水晶高度的几倍），gemA 浓度
const HEAL = { core: '#fffdf0', wing: '#ffd875', dust: '#ffaa22', size: 1.3, bloom: 1.05, wingA: .96, ray: .34, rings: 3, link: .38, after: 1.8 }; // 按住 F 回血：三种颜色，size 灯花大小，bloom 灯花停留秒数，wingA 花瓣浓度，ray 天光浓度，rings 脚下几圈光纹，link 光丝飞到灯泡要几秒，after 余光停留秒数
const MEND = { gap: .5, fly: .34, beam: .75, aura: .2, pulse: .2, beads: 6, specks: 10 };                                 // 灯盏旁回血：gap 每盏灯泡隔几秒，fly 光点飞多久，beam 光丝浓度，aura 身边光晕，pulse 每亮一盏时加亮多少，beads 光丝上的光点数，specks 身边上飘的光粒数

