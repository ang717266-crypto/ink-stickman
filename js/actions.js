// 动作数据：关键帧动画 + 招式判定时间点
const STAND = { to: .06, lF: .28, kF: .3, lB: -.32, kB: .22 };
const LUNGE = { lF: .95, kF: .85, lB: -.75, kB: .1 };
const CROUCH = { lF: 1, kF: 1.5, lB: -.35, kB: 1.1 };
const TUCK = { lF: 1.5, kF: 2, lB: .8, kB: 1.9 };
const C = {
  idle_gsword: seq([0, { ...STAND, aF: .9, eF: 1.5, w: 3.9 }], [.5, { ...STAND, to: .12, kF: .42, kB: .34, aF: .95, eF: 1.5, w: 3.85 }], [1, { ...STAND, aF: .9, eF: 1.5, w: 3.9 }]),
  idle_bow: seq([0, { ...STAND, aF: .6, eF: .5, aB: -.4, eB: 1, w: 1.3 }], [.5, { ...STAND, to: .1, kF: .4, aF: .65, eF: .5, aB: -.35, eB: 1, w: 1.35 }], [1, { ...STAND, aF: .6, eF: .5, aB: -.4, eB: 1, w: 1.3 }]),
  idle_fist: seq([0, { to: .22, lF: .55, kF: .7, lB: -.45, kB: .35, aF: .5, eF: 1.9, aB: .3, eB: 1.9, w: 2.2 }], [.5, { y: 2, to: .28, lF: .5, kF: .55, lB: -.4, kB: .25, aF: .65, eF: 1.8, aB: .15, eB: 2, w: 2.2 }], [1, { to: .22, lF: .55, kF: .7, lB: -.45, kB: .35, aF: .5, eF: 1.9, aB: .3, eB: 1.9, w: 2.2 }]),
  idle_dagger: seq([0, { to: .38, lF: .8, kF: 1, lB: -.5, kB: .5, aF: .3, eF: .9, aB: -.8, eB: .5, w: .7 }], [.5, { to: .45, lF: .85, kF: 1.15, lB: -.5, kB: .6, aF: .36, eF: .9, aB: -.9, eB: .5, w: .6 }], [1, { to: .38, lF: .8, kF: 1, lB: -.5, kB: .5, aF: .3, eF: .9, aB: -.8, eB: .5, w: .7 }]),
  idle_mob: seq([0, { to: .32, hd: .1, lF: .5, kF: .7, lB: -.35, kB: .5, aF: .5, eF: .6, aB: .2, eB: .6, w: 1.9 }], [.5, { to: .4, hd: .1, lF: .5, kF: .8, lB: -.35, kB: .6, aF: .58, eF: .6, aB: .28, eB: .6, w: 1.8 }], [1, { to: .32, hd: .1, lF: .5, kF: .7, lB: -.35, kB: .5, aF: .5, eF: .6, aB: .2, eB: .6, w: 1.9 }]),
  hurt: seq([0, { to: -.4, hd: -.5, aF: .9, eF: .5, aB: .5, eB: .7, lF: .7, kF: .4, lB: -.2, kB: .5, w: .4 }], [1, { to: .1, hd: 0, aF: .5, eF: .6, w: .9 }]),
  air: seq([0, { rot: -1.1, to: -.3, hd: -.3, aF: 2, eF: .4, aB: 1.5, eB: .4, lF: .9, kF: .5, lB: .4, kB: .8, w: 2.2 }], [1, { rot: -1.5, to: -.3, hd: -.3, aF: 2.4, eF: .3, aB: 1.9, eB: .4, lF: .7, kF: .5, lB: .2, kB: .7, w: 2.6 }]),
  down: seq([0, { rot: -1.5, to: 0, aF: 2, eF: .2, aB: 1.3, eB: .3, lF: .25, kF: .2, lB: 0, kB: .1, w: 2.3 }], [1, { rot: -1.5, to: 0, aF: 2, eF: .2, aB: 1.3, eB: .3, lF: .25, kF: .2, lB: 0, kB: .1, w: 2.3 }]),
  stun: seq([0, { to: .5, hd: .5, aF: .2, eF: .2, aB: 0, eB: .2, kF: .8, lF: .5, kB: .6, w: .2 }], [.5, { to: .38, hd: .1, aF: .1, eF: .2, aB: -.1, eB: .2, kF: .8, lF: .5, kB: .6, w: .1 }], [1, { to: .5, hd: .5, aF: .2, eF: .2, aB: 0, eB: .2, kF: .8, lF: .5, kB: .6, w: .2 }]),
  up: seq([0, { to: .15, aF: 1.9, eF: .7, aB: -1, eB: .5, lF: 1.3, kF: 1.6, lB: -.3, kB: .7, w: 2.6 }], [1, { to: .15, aF: 1.9, eF: .7, aB: -1, eB: .5, lF: 1.3, kF: 1.6, lB: -.3, kB: .7, w: 2.6 }]),
  fall: seq([0, { to: .1, aF: 2.2, eF: .3, aB: -1.6, eB: .3, lF: .7, kF: .8, lB: -.5, kB: .5, w: 2.9 }], [1, { to: .1, aF: 2.2, eF: .3, aB: -1.6, eB: .3, lF: .7, kF: .8, lB: -.5, kB: .5, w: 2.9 }]),
  dash: seq([0, { to: 1, aF: -.9, eF: .2, aB: -1.1, eB: .3, lF: 1.4, kF: 1.2, lB: -1, kB: .2, w: -1.2 }], [1, { to: .6, aF: -.4, eF: .3, aB: -.8, eB: .4, lF: 1, kF: .9, lB: -.6, kB: .3, w: -.6 }]),
  // 巨剑
  sw1: seq([0, { to: -.2, aF: 2.7, eF: .5, w: 4.1, lF: .5, kF: .5, lB: -.4 }], [.28, { to: -.25, aF: 2.8, eF: .5, w: 4.3, lF: .6, kF: .6, lB: -.45 }], [.55, { to: .55, aF: .9, eF: .15, w: .7, ...LUNGE }], [1, { to: .45, aF: .6, eF: .2, w: .3, ...LUNGE }]),
  sw2: seq([0, { to: .5, aF: .3, eF: .2, w: .1, ...LUNGE }], [.25, { to: .55, aF: 0, eF: .2, w: -.5, ...LUNGE }], [.55, { to: -.1, aF: 2.3, eF: .2, w: 2.9, lF: .7, kF: .4, lB: -.5, kB: .2 }], [1, { to: -.15, aF: 2.6, eF: .3, w: 3.6, lF: .6, kF: .4, lB: -.4 }]),
  sw3: seq([0, { to: -.1, aF: 2.6, eF: .4, w: 4.2, lF: .6 }], [.3, { to: -.35, aF: -1.1, eF: .2, w: -1.6, ...STAND }], [.56, { to: .5, aF: 1.5, eF: .05, w: 1.65, ...LUNGE }], [1, { to: .35, aF: 1.7, eF: .2, w: 2, ...LUNGE }]),
  sw4: seq([0, { to: .1, aF: 2, eF: .4, w: 3.2, ...CROUCH }], [.3, { y: 32, to: -.4, aF: 3, eF: .5, w: 4.5, ...TUCK }], [.45, { y: 34, to: -.3, aF: 3, eF: .5, w: 4.6, ...TUCK }], [.6, { to: .85, aF: .8, eF: 0, w: .8, ...CROUCH, lB: -.9 }], [1, { to: .7, aF: .7, eF: .1, w: .75, ...CROUCH, lB: -.9 }]),
  spin: seq([0, { to: .25, aF: 1.5, eF: .05, aB: 1.3, w: 1.6, lF: .7, kF: .8, lB: -.6, kB: .6 }], [1, { to: .25, aF: 1.5, eF: .05, aB: 1.3, w: 1.6, lF: .7, kF: .8, lB: -.6, kB: .6 }]),
  stab: seq([0, { to: 0, aF: 2.6, eF: .5, w: .2, ...STAND }], [.35, { y: 20, to: -.1, aF: 2.7, eF: .4, w: .1, ...TUCK }], [.5, { to: .6, aF: .9, eF: .1, w: 0, ...CROUCH }], [1, { to: .55, aF: .9, eF: .1, w: 0, ...CROUCH }]),
  rise: seq([0, { to: .6, aF: -.2, eF: .1, w: -.9, ...CROUCH }], [.3, { to: .65, aF: -.4, eF: .1, w: -1.1, ...CROUCH }], [.55, { y: 14, to: -.25, aF: 2.8, eF: .1, w: 3.3, lF: 1, kF: 1.2, lB: -.3, kB: .2 }], [1, { y: 0, to: -.15, aF: 2.8, eF: .3, w: 3.9, ...STAND }]),
  raise: seq([0, { ...STAND, aF: 1.5, eF: .5, w: 3 }], [.25, { to: -.15, aF: 3, eF: .1, aB: 2.6, w: 3.14, ...STAND }], [.6, { y: 6, to: -.2, hd: -.2, aF: 3.05, eF: .05, w: 3.14, ...STAND }], [.7, { to: .8, aF: 1, eF: .05, w: .8, ...CROUCH }], [1, { to: .75, aF: 1, eF: .05, w: .8, ...CROUCH }]),
  airslash: seq([0, { to: -.2, aF: 3, eF: .4, w: 4.5, ...TUCK }], [.5, { rot: .5, to: .5, aF: .6, eF: .1, w: -.2, lF: .8, kF: 1, lB: -.6, kB: .8 }], [1, { rot: 0, to: .4, aF: .2, eF: .2, w: -.9, lF: .7, kF: 1, lB: -.5, kB: .8 }]),
  // 弓
  sh1: seq([0, { ...STAND, aF: 1.4, eF: .1, w: 1.57, aB: 1.2, eB: .4, s: 0 }], [.45, { to: -.08, ...STAND, lF: .5, aF: 1.55, eF: .02, w: 1.57, aB: -1.25, eB: 2.75, s: 1 }], [.5, { to: -.12, ...STAND, lF: .5, aF: 1.55, eF: .02, w: 1.57, aB: -1.6, eB: 1.8, s: 0 }], [1, { ...STAND, aF: 1.4, eF: .1, w: 1.5, aB: -.9, eB: 1 }]),
  sh2: seq([0, { ...STAND, aF: 1.4, eF: .1, w: 1.57, aB: 1.2, eB: .4 }], [.5, { to: -.2, ...LUNGE, aF: 1.57, eF: 0, w: 1.57, aB: -1.3, eB: 2.8, s: 1.25 }], [.62, { to: -.2, ...LUNGE, aF: 1.57, eF: 0, w: 1.57, aB: -1.3, eB: 2.8, s: 1.35 }], [.66, { to: -.35, ...LUNGE, aF: 1.7, eF: 0, w: 1.6, aB: -1.8, eB: 1, s: 0 }], [1, { to: -.1, ...LUNGE, aF: 1.5, eF: .1, w: 1.5, aB: -1, eB: 1 }]),
  shup: seq([0, { ...STAND, aF: 2, eF: .1, w: 2.3 }], [.4, { to: -.5, ...LUNGE, aF: 2.6, eF: 0, w: 2.7, aB: -.3, eB: 2.75, s: 1.3 }], [.46, { to: -.4, ...LUNGE, aF: 2.6, eF: 0, w: 2.7, aB: -.7, eB: 1.4, s: 0 }], [1, { to: -.3, ...LUNGE, aF: 2.5, eF: 0, w: 2.6, aB: -.7, eB: 1.4, s: 0 }]),
  backflip: seq([0, { to: .3, ...CROUCH, aF: 1.5, w: 1.5 }], [.2, { rot: -1, ...TUCK, aF: 1.5, w: 1.5 }], [.55, { rot: -5.2, ...TUCK, aF: 1.3, w: 1.3, aB: 1, s: .8 }], [.7, { rot: -6.28, ...CROUCH, aF: 1.3, eF: 0, w: 1.3, aB: -1.1, eB: 2.7, s: 1 }], [.75, { rot: -6.28, ...CROUCH, aF: 1.3, eF: 0, w: 1.3, aB: -1.5, eB: 1.6, s: 0 }], [1, { rot: -6.28, ...STAND, aF: 1, w: 1.3 }]),
  // 拳
  p1: seq([0, { to: .1, aF: -.5, eF: 2.2, aB: .6, eB: 1.7, w: 2, lF: .6, kF: .6, lB: -.5 }], [.45, { to: .45, aF: 1.55, eF: .02, aB: -.4, eB: 2, w: 1.57, ...LUNGE }], [1, { to: .35, aF: 1.2, eF: .8, aB: 0, eB: 2, w: 1.9, ...LUNGE }]),
  p2: seq([0, { to: .3, aF: .8, eF: 1.6, aB: -.6, eB: 2, w: 2, ...LUNGE }], [.45, { to: .55, aF: -.3, eF: 2, aB: 1.6, eB: .02, w: 1.9, lF: .8, kF: 1, lB: -.8, kB: .3 }], [1, { to: .4, aF: .2, eF: 2, aB: 1.3, eB: .7, w: 2, ...LUNGE }]),
  kick: seq([0, { to: .1, aF: .6, eF: 1.6, aB: .2, eB: 1.8, lF: .3, kF: 1, lB: -.2 }], [.25, { to: -.1, aF: .4, eF: 1.5, aB: -.2, eB: 1.6, lF: 1.7, kF: 2, lB: -.1, kB: .2 }], [.5, { to: -.6, aF: -.4, eF: 1, aB: -.9, eB: 1, lF: 1.75, kF: .02, lB: -.25, kB: .15 }], [1, { to: -.1, aF: .4, eF: 1.5, aB: 0, eB: 1.6, lF: .9, kF: 1.2, lB: -.2, kB: .2 }]),
  upper: seq([0, { to: .6, aF: -.4, eF: 1, aB: .7, eB: 1.8, ...CROUCH, w: .8 }], [.3, { to: .7, aF: -.5, eF: 1.2, aB: .7, eB: 1.8, ...CROUCH, w: .8 }], [.55, { y: 6, to: -.3, hd: -.2, aF: 2.9, eF: .1, aB: -.5, eB: 1.4, w: 3, lF: 1.4, kF: 1.8, lB: -.2, kB: .1 }], [1, { to: -.15, aF: 2.8, eF: .3, aB: -.5, eB: 1.4, w: 3, lF: .9, kF: 1.2, lB: -.2, kB: .2 }]),
  roar: seq([0, { to: .3, aF: -.6, eF: 1.9, aB: -.8, eB: 2, w: 1.4, ...CROUCH }], [.38, { to: -.2, aF: -.8, eF: 2.1, aB: -1, eB: 2.1, w: 1.4, ...CROUCH }], [.52, { to: .6, aF: 1.5, eF: 0, aB: 1.35, eB: 0, w: 1.57, ...LUNGE }], [1, { to: .55, aF: 1.5, eF: .05, aB: 1.35, eB: .05, w: 1.57, ...LUNGE }]),
  dive: seq([0, { to: .2, aF: .8, eF: 1.4, aB: -.4, eB: 1.4, ...TUCK, w: 1 }], [.3, { rot: -.5, to: -.3, aF: -.8, eF: .5, aB: -1.2, eB: .5, lF: 1.5, kF: 0, lB: .4, kB: 2, w: 0 }], [.85, { rot: -.5, to: -.3, aF: -.8, eF: .5, aB: -1.2, eB: .5, lF: 1.5, kF: 0, lB: .4, kB: 2, w: 0 }], [1, { to: .5, ...CROUCH, w: 1 }]),
  // 双匕
  d1: seq([0, { to: .1, aF: 2.5, eF: .5, aB: -.8, w: 3.9, ...LUNGE }], [.45, { to: .6, aF: .7, eF: .1, aB: -1.3, eB: .3, w: .3, ...LUNGE }], [1, { to: .55, aF: .4, eF: .2, aB: -1, w: -.1, ...LUNGE }]),
  d2: seq([0, { to: .5, aF: .2, eF: .3, aB: -1.5, eB: .3, w: -.3, ...LUNGE }], [.45, { to: .3, aF: -.9, eF: .3, aB: 1.9, eB: .1, w: -1.2, lF: .6, kF: .8, lB: -.9, kB: .2 }], [1, { to: .3, aF: -.9, eF: .3, aB: 2.2, eB: .2, w: -1.2, ...LUNGE }]),
  d3: seq([0, { to: .2, aF: -1, eF: .2, aB: 2, w: -1.5, ...CROUCH }], [.5, { y: 10, to: -.1, aF: 2.3, eF: .1, aB: 2, eB: .1, w: 2.8, lF: .8, kF: 1, lB: -.6, kB: .5 }], [1, { to: 0, aF: 2.5, eF: .2, aB: 2.1, w: 3.2, ...STAND }]),
  d4: seq([0, { to: 1, aF: -1, eF: .1, aB: -1.1, eB: .1, w: -1.4, ...CROUCH }], [.35, { to: 1, aF: -1.2, eF: .1, aB: -1.3, eB: .1, w: -1.6, ...CROUCH }], [.55, { to: .8, aF: 1.5, eF: 0, aB: 1.3, eB: 0, w: 1.7, lF: 1.2, kF: .9, lB: -1.1, kB: .1 }], [1, { to: .7, aF: 1.8, eF: .2, aB: -1, eB: .2, w: 2.2, lF: 1.2, kF: 1, lB: -1, kB: .2 }]),
  toss: seq([0, { to: .1, aF: -.6, eF: 1.4, w: -1, ...STAND }], [.35, { y: 8, to: -.3, aF: -1.2, eF: .6, aB: -1, w: -1.6, ...TUCK }], [.5, { to: .5, aF: 1.6, eF: 0, aB: 1.5, eB: 0, w: 1.6, ...LUNGE }], [1, { to: .4, aF: 1.3, eF: .2, aB: .8, w: 1.2, ...LUNGE }]),
  seal: seq([0, { ...STAND, aF: .8, eF: 1.6, aB: .7, eB: 1.7, w: 2.9 }], [.5, { to: -.05, hd: .25, ...CROUCH, aF: .8, eF: 1.7, aB: .7, eB: 1.8, w: 3.14 }], [1, { to: -.05, hd: .25, ...CROUCH, aF: .8, eF: 1.7, aB: .7, eB: 1.8, w: 3.14 }]),
  // 敌人
  ehit: seq([0, { to: .2, aF: .8, eF: .6, w: 2 }], [.5, { to: -.35, hd: -.2, aF: 3, eF: .6, aB: .8, w: 4.1, lF: .6, kF: .5, lB: -.5, kB: .3 }], [.62, { to: .75, aF: .9, eF: .1, aB: -.6, w: .7, ...LUNGE }], [1, { to: .6, aF: .6, eF: .2, aB: -.4, w: .4, ...LUNGE }]),
  ethrust: seq([0, { to: .1, aF: .2, eF: 1, w: 1.57 }], [.55, { to: -.15, aF: -.9, eF: 1.5, w: 1.57, lF: .5, kF: .6, lB: -.5, kB: .5 }], [.66, { to: .6, aF: 1.5, eF: .05, w: 1.57, ...LUNGE }], [1, { to: .5, aF: 1.2, eF: .4, w: 1.57, ...LUNGE }]),
  esweep: seq([0, { to: .1, aF: .4, eF: .4, w: .6, ...STAND }], [.5, { to: -.45, aF: -1.3, eF: .2, w: -1.9, ...CROUCH }], [.64, { to: .6, aF: 1.6, eF: 0, w: 1.8, ...LUNGE }], [1, { to: .3, aF: 2.1, eF: .3, w: 2.6, ...LUNGE }]),
  eslam: seq([0, { to: .1, aF: 1, eF: .6, w: 2.4, ...STAND }], [.35, { to: -.5, hd: -.2, aF: 3.1, eF: .4, w: 4.2, lF: .5, kF: .5, lB: -.5, kB: .4 }], [.58, { to: -.55, hd: -.2, aF: 3.15, eF: .4, w: 4.3, lF: .5, kF: .5, lB: -.5, kB: .4 }], [.66, { to: 1, aF: .9, eF: 0, w: .9, ...CROUCH }], [1, { to: .95, aF: .9, eF: 0, w: .9, ...CROUCH }]),
  eleap: seq([0, { to: .6, aF: -.4, ...CROUCH, w: .2 }], [.3, { to: .8, aF: -.6, ...CROUCH, w: 0 }], [.45, { to: -.3, aF: 3, eF: .3, w: 4.2, ...TUCK }], [.82, { to: -.4, aF: 3.1, eF: .3, w: 4.4, ...TUCK }], [.86, { to: 1, aF: .9, eF: 0, w: .9, ...CROUCH }], [1, { to: 1, aF: .9, eF: 0, w: .9, ...CROUCH }]),
  ecast: seq([0, { ...STAND, aF: .8, w: 2 }], [.3, { to: -.25, hd: -.3, aF: 2.7, eF: .3, aB: 2.4, eB: .3, w: 3.2, ...STAND }], [.7, { to: -.3, hd: -.3, aF: 2.8, eF: .3, aB: 2.5, eB: .3, w: 3.3, ...STAND }], [1, { ...STAND, to: .3, aF: 1.2, aB: .9, w: 1.6 }])
};

// 跑步不是关键帧，而是用相位函数算出来的，速度越快步频越高
function runPose(ph, wp, heavy, out) {
  Object.assign(out, P0); const s = Math.sin(ph), c = Math.cos(ph), a = heavy ? .6 : 1;
  out.to = .34; out.hd = -.1; out.y = Math.abs(s) * 5 * a;
  out.lF = .2 + .95 * a * s; out.kF = .25 + 1.35 * Math.max(0, c); out.lB = .2 - .95 * a * s; out.kB = .25 + 1.35 * Math.max(0, -c);
  out.aB = .9 * s; out.eB = 1.2; out.aF = -.8 * s; out.eF = 1.2; out.w = out.aF + 1.9;
  if (WEAPON[wp].two) { out.aF = .2 + s * .12; out.eF = .9; out.w = wp === 'gsword' ? 4.35 : 1.75; if (wp === 'hammer') { out.aF = .8; out.eF = 1.3; out.w = 4; } }
  if (wp === 'dagger') { out.to = .62; out.aF = -1 + s * .15; out.aB = -1.2 - s * .15; out.eF = out.eB = .25; out.w = -1; }
  if (wp === 'fblade') { out.aF = -.5 + s * .2; out.eF = .4; out.w = -.2; }
  return out;
}

// ---------- 招式 ----------
const B4 = (x1, y1 = 78, x0 = -18, y0 = -5) => ({ x0, x1, y0, y1 });
const swing = (clip, dur, t, box, o, mv, snd = 'slash') => ({ clip, dur, trail: 1, mv, ev: [[t - .03, f => Snd.play(snd)], [t, f => strike(f, box, o)]] });
const HERO = {
  yue: {
    n: '岳锋', role: '重剑护卫', desc: '巨剑范围大、霸体多，站在前排吸引火力。', hp: 560, atk: 23, def: .22, sp: 205, unlock: 0, g: '岳',
    look: { th: 1.16, hs: 1, hd: 'helm', col: '#ffb01f', eye: '#fff3c4', rim: '#ffd58a', wp: 'gsword', pad: 1, belt: 1 }, s: 1.06, rng: 76,
    combo: [swing('sw1', .4, .17, B4(88), { m: 1, kb: 90 }, [.06, .2, 210]), swing('sw2', .38, .16, B4(84, 100), { m: 1, kb: 60 }, [.04, .18, 160]), swing('sw3', .42, .2, B4(96, 70, -40), { m: 1.2, kb: 130 }, [.08, .22, 240], 'heavy'), { ...swing('sw4', .62, .35, B4(102, 90, -20), { m: 2, kb: 190, up: 300, stop: .1 }, [.05, .34, 190], 'heavy'), end: 1 }],
    air: swing('airslash', .36, .13, B4(78, 70, -30, -50), { m: 1.1, kb: 80, up: 90 }),
    sk: [
      { n: '裂空', g: '裂', cd: 6, d: '自下而上挑飞身前敌人，接空中连段。', clip: 'rise', dur: .52, trail: 1, armor: 1, mv: [.1, .28, 260], ev: [[.15, () => Snd.play('heavy')], [.2, f => { strike(f, B4(100, 130, -30), { m: 2.2, kb: 50, up: 470, stop: .09 }); slashFx(f, 50, 55, 70, -1.1, 1); }]] },
      { n: '震地', g: '震', cd: 7, d: '剑刺地面，震晕周围一大片敌人。', clip: 'stab', dur: .62, armor: 1, ev: [[.3, f => { strike(f, B4(165, 60, -165), { m: 1.8, kb: 40, up: 130, stun: 1.7, stop: .1, brk: 1 }); Snd.play('boom'); quake(f.x + f.dir * 20, f.look.col, 165); shake(9); }]] },
      { n: '旋风', g: '旋', cd: 11, d: '持续旋斩，可移动，期间不会被打断。', clip: 'spin', dur: 1.7, armor: 1, spin: 1, free: 1, ev: [.1, .28, .46, .64, .82, 1, 1.18, 1.36, 1.54].map((t, i) => [t, f => { strike(f, B4(86, 74, -86), { m: .85, kb: i > 7 ? 240 : 30, up: i > 7 ? 320 : 0, stop: .025 }); Snd.play('slash'); ring(f, 78); }]) },
      { n: '天罚', g: '罚', cd: 32, ult: 1, d: '召唤擎天巨剑劈落，重创并眩晕全场。', clip: 'raise', dur: 1.25, inv: 1, trail: 1, ev: [[0, f => ultStart(f)], [.2, f => skySword(f, f.x + f.dir * 120)], [.82, f => { strike(f, B4(330, 400, -130), { m: 9, kb: 160, up: 420, stun: 2, stop: .2, brk: 1 }); Snd.play('boom'); shake(20); quake(f.x + f.dir * 120, f.look.col, 260); flash('#ffe7a8', .5); }]] }]
  },
  yu: {
    n: '青羽', role: '疾风射手', desc: '超远射程，能后跃脱身，怕被近身包围。', hp: 360, atk: 25, def: .05, sp: 225, unlock: 0, g: '羽',
    look: { th: .9, hs: .98, hd: 'hair', col: '#1fe0a6', eye: '#e2fff5', rim: '#8ff5d6', wp: 'bow', belt: 1 }, s: .98, rng: 330,
    combo: [0, 1, 2].map(i => ({ clip: 'sh1', dur: .36, mv: i ? null : undefined, ev: [[.18, f => arrow(f, { m: .85, kb: 50 })]] })).concat({ clip: 'sh2', dur: .6, end: 1, mv: [.4, .5, -160], ev: [[.39, f => { arrow(f, { m: 1.9, kb: 210, big: 1, pierce: 3 }); }]] }),
    air: { clip: 'sh1', dur: .34, float: 1, ev: [[.17, f => arrow(f, { m: .9, kb: 40, a: -.45 })]] },
    sk: [
      { n: '霜穿', g: '霜', cd: 5, d: '寒冰箭贯穿整条战线并减速。', clip: 'sh2', dur: .6, mv: [.4, .5, -120], ev: [[.38, f => { shoot(f, { kind: 'ice', vx: 900, m: 2.4, kb: 60, pierce: 99, slow: 2.5, h: 26, life: 1.1 }); Snd.play('ice'); shake(4); }]] },
      { n: '三连矢', g: '散', cd: 6, d: '近距离扇形齐射，贴脸伤害最高。', clip: 'sh2', dur: .58, mv: [.4, .5, -220], ev: [[.38, f => { for (const a of [-.22, -.08, .06, .2]) arrow(f, { m: 1.15, kb: 130, a, big: 1, life: .42 }); }]] },
      { n: '回燕', g: '燕', cd: 8, d: '后空翻脱离，并在原地引爆风雷。', clip: 'backflip', dur: .68, inv: 1, mv: [.05, .46, -420], ev: [[.04, f => { f.vy = 300; f.y = 1; Snd.play('jump'); strike(f, B4(90, 90, -60), { m: 1.6, kb: 200, up: 260, stun: .8 }); quake(f.x, f.look.col, 90); }], [.5, f => { f.dir = -Math.sign(f.vx || -f.dir) || f.dir; arrow(f, { m: 1.4, kb: 120, big: 1, a: .12, pierce: 3 }); }]] },
      { n: '流星雨', g: '星', cd: 28, ult: 1, d: '向天齐射，箭雨覆盖前方大片区域。', clip: 'shup', dur: 1.2, inv: 1, ev: [[0, f => ultStart(f)], [.5, f => { const x0 = f.x + f.dir * 190, W0 = W; Snd.play('arrow'); for (let i = 0; i < 8; i++) shoot(f, { kind: 'arrow', a: 1.35 + rnd(.3), vx: 1000, m: 0, big: 1, life: .5, ghost: 1 }); for (let i = 0; i < 34; i++) after(.25 + i * .05, () => { if (W !== W0) return; const x = x0 + rnd(-190, 190); shoot(f, { kind: 'arrow', x: x - f.dir * 120, y: 380, a: -1.26, vx: 1000, m: .95, kb: 20, big: 1, pierce: 3, life: .5, boom: 1, up: 60 }); if (i % 3 === 0) { Snd.play('arrow'); shake(4); } }); }]] }]
  },
  quan: {
    n: '赤烈', role: '烈焰拳师', desc: '出手最快、破防最强，适合贴身猛攻 Boss。', hp: 430, atk: 21, def: .12, sp: 235, unlock: 3, g: '烈',
    look: { th: 1.08, hs: 1, hd: 'spike', col: '#ff4326', eye: '#ffe9d6', rim: '#ffa184', wp: 'fist', belt: 1 }, s: 1, rng: 48,
    combo: [swing('p1', .24, .09, B4(58), { m: .75, kb: 50, poise: 1.5 }, [.02, .1, 240]), swing('p2', .24, .09, B4(58), { m: .75, kb: 50, poise: 1.5 }, [.02, .1, 220]), swing('p1', .22, .08, B4(58), { m: .75, kb: 50, poise: 1.5 }, [.02, .1, 220]), swing('kick', .36, .16, B4(72, 86), { m: 1.2, kb: 120, poise: 1.5 }, [.04, .18, 200]), { ...swing('upper', .46, .2, B4(62, 110), { m: 1.9, kb: 80, up: 390, stop: .09, poise: 1.6 }, [.08, .24, 160], 'heavy'), end: 1 }],
    air: swing('kick', .3, .12, B4(66, 70, -20, -40), { m: 1.1, kb: 150, up: 60 }),
    sk: [
      { n: '升炎', g: '升', cd: 6, d: '带火上勾拳，和敌人一起升空。', clip: 'upper', dur: .56, armor: 1, ev: [[.18, f => { f.vy = 430; f.y = 1; strike(f, B4(74, 120, -24), { m: 2.3, kb: 30, up: 520, stop: .1, poise: 1.6 }); Snd.play('heavy'); fireCol(f); }], [.34, f => strike(f, B4(70, 110, -24), { m: 1, kb: 30, up: 160 })]] },
      { n: '虎啸', g: '啸', cd: 8, d: '双掌轰出气浪，把成群敌人震退。', clip: 'roar', dur: .62, armor: 1, ev: [[.3, f => { strike(f, B4(190, 110, -10), { m: 2.3, kb: 520, up: 150, stun: .9, stop: .1, brk: 1, poise: 1.6 }); Snd.play('boom'); shake(9); roarFx(f); }]] },
      { n: '流星踏', g: '踏', cd: 7, d: '飞踢突进，穿过敌群追击残敌。', clip: 'dive', dur: .5, inv: 1, trailBody: 1, mv: [.1, .42, 760], ev: [[.1, f => Snd.play('dash')], ...[.14, .22, .3, .4].map(t => [t, f => strike(f, B4(66, 90, -36), { m: .95, kb: 160, up: 180, poise: 1.6 })])] },
      { n: '百裂拳', g: '百', cd: 30, ult: 1, d: '暴风般的连打，最后一拳轰飞一切。', clip: 'p1', dur: 1.9, inv: 1, flurry: 1, ev: [[0, f => ultStart(f)], ...Array.from({ length: 16 }, (_, i) => [.25 + i * .075, f => { strike(f, B4(125, 110, -60), { m: .5, kb: 8, stun: .3, stop: .012, poise: 1.4 }); punchFx(f); Snd.play('hit'); shake(3); }]), [1.55, f => { strike(f, B4(190, 130, -60), { m: 3.4, kb: 420, up: 420, stop: .2, brk: 1, poise: 2 }); Snd.play('boom'); roarFx(f); shake(18); flash('#ffb199', .4); }]] }]
  },
  ye: {
    n: '夜刃', role: '双刃影忍', desc: '爆发高、位移多，血薄，靠闪避生存。', hp: 340, atk: 27, def: .05, sp: 265, unlock: 7, g: '夜',
    look: { th: .92, hs: .98, hd: 'hood', col: '#b07bff', eye: '#ffffff', rim: '#d3b5ff', wp: 'dagger', belt: 1 }, s: .97, rng: 58,
    combo: [swing('d1', .25, .1, B4(70), { m: .8, kb: 40 }, [.02, .12, 260]), swing('d2', .25, .1, B4(70), { m: .8, kb: 40 }, [.02, .12, 230]), swing('d3', .3, .12, B4(68, 100), { m: 1, kb: 40, up: 190 }, [.02, .12, 200]), { ...swing('d4', .44, .2, B4(96, 80, -40), { m: 1.9, kb: 150, stop: .08 }, [.13, .28, 560], 'heavy'), end: 1, trailBody: 1 }],
    air: swing('airslash', .28, .1, B4(66, 74, -30, -40), { m: 1.1, kb: 50, up: 110 }),
    sk: [
      { n: '瞬影斩', g: '瞬', cd: 5, d: '化作残影穿过敌人，留下斩痕。', clip: 'd4', dur: .46, inv: 1, trail: 1, trailBody: 1, mv: [.1, .3, 1050], ev: [[.1, f => { f._x = f.x; Snd.play('dash'); }], [.3, f => { const d = Math.abs(f.x - f._x); strike(f, B4(50, 100, -d - 30), { m: 2.7, kb: 30, stop: .1, up: 120 }); lineFx(f._x, f.x, f.look.col); Snd.play('heavy'); }]] },
      { n: '影手里剑', g: '镖', cd: 6, d: '掷出三枚会飞回来的手里剑。', clip: 'toss', dur: .48, ev: [[.22, f => { for (const a of [-.12, .02, .16]) shoot(f, { kind: 'star', vx: 640, a, m: 1, kb: 40, pierce: 99, life: 1.1, back: 1, h: 12 }); Snd.play('arrow'); }]] },
      { n: '替身', g: '替', cd: 9, d: '留下替身引爆，本体闪到敌人背后。', clip: 'seal', dur: .4, inv: 1, ev: [[.14, f => { const x = f.x, t = nearest(f, 420); smoke(x, 40); Snd.play('dash'); if (t) { f.x = clamp(t.x + Math.sign(t.x - x || 1) * 52, W.x0 + 20, W.x1 - 20); f.dir = Math.sign(t.x - f.x) || 1; } smoke(f.x, 40); W.zones.push({ x, w: 75, t: .35, team: f.team, src: f, kind: 'clone', o: { m: 2.6, kb: 180, up: 300, stun: 1, stop: .06 }, dir: f.dir }); f.inv = .7; }]] },
      { n: '千影杀', g: '杀', cd: 30, ult: 1, d: '分身齐出，连斩视野内所有敌人。', clip: 'seal', dur: 1.7, inv: 1, ghost: 1, ev: [[0, f => ultStart(f)], ...Array.from({ length: 11 }, (_, i) => [.3 + i * .1, f => { const a = foes(f).filter(e => Math.abs(e.x - W.cam.x) < W.cam.vw * .6 && !e.dead); const x = a.length ? pick(a).x : f.x + rnd(-150, 150); cutFx(x, f.look.col); Snd.play('slash'); shake(3); strike({ ...f, x, y: 0, dir: 1, real: f }, B4(95, 200, -95), { m: .62, kb: 4, stun: .35, stop: .01 }); }]), [1.45, f => { strike({ ...f, x: W.cam.x, dir: 1, y: 0, real: f }, B4(460, 400, -460), { m: 2.6, kb: 120, up: 340, stop: .18, brk: 1 }); Snd.play('bighit'); flash('#d9c2ff', .55); shake(16); }]] }]
  }
};
const HORDER = ['yue', 'yu', 'quan', 'ye'];

// ---------- 敌人 ----------
const eatk = (clip, dur, t, box, o, mv, snd = 'slash') => ({ clip, dur, trail: 1, mv, tele: t, ev: [[t, f => { Snd.play(snd); strike(f, box, o); }]] });
const RED = { col: '#ff3b30', eye: '#ff4a36', rim: 'rgba(120,24,30,.85)' };
const FOE = {
  g: { n: '影卒', hp: 105, atk: 15, sp: 92, s: .92, rng: 46, cd: [1.1, 2.2], sc: 1, look: { ...RED, th: .95, hd: 'ears', wp: 'club' }, acts: [eatk('ehit', .8, .46, B4(58), { m: 1, kb: 130 }, [.38, .5, 180])] },
  s: { n: '长矛影', hp: 125, atk: 18, sp: 82, s: 1, rng: 92, cd: [1.4, 2.6], sc: 1.2, look: { ...RED, th: .95, hd: 'hat', wp: 'spear' }, acts: [eatk('ethrust', .9, .56, B4(108, 60), { m: 1, kb: 170 }, [.5, .6, 260])] },
  a: { n: '弓影', hp: 85, atk: 14, sp: 88, s: .93, rng: 320, keep: 190, cd: [1.9, 3.2], sc: 1.2, look: { ...RED, th: .85, hd: 'hat', wp: 'ebow' }, acts: [{ clip: 'sh2', dur: 1, tele: .6, ev: [[.62, f => arrow(f, { m: 1, kb: 90, sp: 470, enemy: 1 })]] }] },
  h: { n: '盾影', hp: 200, atk: 17, sp: 64, s: 1.06, rng: 50, cd: [1.5, 2.6], sc: 1.6, shield: 1, look: { ...RED, col: '#e8a23a', th: 1.15, hd: 'bucket', wp: 'sshield' }, acts: [eatk('ethrust', .9, .56, B4(64), { m: 1, kb: 240 }, [.5, .62, 300])] },
  b: { n: '爆影', hp: 70, atk: 34, sp: 165, s: .84, rng: 34, cd: [.2, .4], sc: 1.2, bomb: 1, look: { ...RED, col: '#ff8a1f', eye: '#ffc14a', th: 1.1, hs: 1.5, hd: 'fuse', wp: 'claw' }, acts: [{ clip: 'stun', dur: .75, tele: .7, ev: [[.68, f => { f.hp = 0; explode(f); }]] }] },
  c: { n: '鸦影', hp: 75, atk: 13, sp: 130, s: .9, rng: 150, fly: 1, cd: [1.6, 2.8], sc: 1.2, look: { ...RED, hd: 'ears', wp: 'claw' }, acts: [] },
  B: { n: '巨影', hp: 620, atk: 30, sp: 66, s: 1.6, rng: 96, cd: [1.3, 2.3], sc: 4, armor: 1, elite: 1, look: { ...RED, th: 1.35, hd: 'troll', wp: 'hammer' }, acts: [eatk('eslam', 1.25, .8, B4(140, 90, -20), { m: 1.2, kb: 260, up: 260, stun: .4 }, null, 'boom'), eatk('esweep', 1, .6, B4(130, 80, -30), { m: 1, kb: 300 }, [.5, .66, 260], 'heavy')] },
  1: {
    n: '撼山巨魔', hp: 3300, atk: 32, sp: 78, s: 1.9, rng: 150, boss: 1, armor: 1, look: { ...RED, col: '#ffab2e', th: 1.5, hs: .92, hd: 'troll', wp: 'hammer', rim: 'rgba(160,60,20,.9)', pad: 1 }, acts: {
      slam: { clip: 'eslam', dur: 1.35, tele: .8, trail: 1, ev: [[.88, f => { strike(f, B4(190, 90, -20), { m: 1.3, kb: 260, up: 260 }); Snd.play('boom'); shake(14); const x = f.x + f.dir * 110; quake(x, '#ffb347', 120); wave(f, x, 1); wave(f, x, -1); }]] },
      sweep: eatk('esweep', 1, .6, B4(185, 75, -50), { m: 1, kb: 420, up: 120 }, [.5, .68, 300], 'heavy'),
      leap: { clip: 'eleap', dur: 1.5, tele: .4, leap: [.45, 1.27], ev: [[.45, f => { f.vy = 620; f.y = 1; Snd.play('jump'); }], [1.27, f => { f.y = 0; f.vy = 0; strike(f, B4(140, 90, -140), { m: 1.5, kb: 320, up: 340, stun: .5 }); Snd.play('boom'); shake(18); quake(f.x, '#ffb347', 170); }]] },
      rocks: { clip: 'ecast', dur: 1.5, tele: .5, ev: [[.3, () => { Snd.play('boom'); shake(8); }], [.5, f => { const h = alive(W.heroes); for (let i = 0; i < 6; i++) W.zones.push({ x: clamp((h.length ? pick(h).x : f.x) + rnd(-170, 170), W.x0 + 30, W.x1 - 30), w: 42, t: .9 + i * .16, team: 1, src: f, kind: 'rock', o: { m: .9, kb: 120, up: 160, stun: .4 } }); }]] }
    }, ai: (f, d, p2) => d > 260 ? ['leap', 'leap', p2 ? 'rocks' : 'leap'] : ['slam', 'sweep', 'slam', p2 ? 'rocks' : 'sweep', 'leap']
  },
  2: {
    n: '断月将军', hp: 4300, atk: 32, sp: 150, s: 1.55, rng: 115, boss: 1, armor: 1, scarf: 1, look: { ...RED, col: '#7ce8ff', eye: '#b8f6ff', rim: 'rgba(60,150,180,.9)', th: 1.2, hd: 'general', wp: 'halberd', pad: 1, belt: 1 }, acts: {
      combo: { clip: 'esweep', dur: 1.5, trail: 1, tele: .45, multi: [['esweep', 0, .7], ['sw2', .7, 1.05], ['sw4', 1.05, 1.5]], mv: [.3, 1.35, 130], ev: [[.45, f => { strike(f, B4(140, 80), { m: .8, kb: 110 }); Snd.play('heavy'); }], [.87, f => { strike(f, B4(135, 120), { m: .8, kb: 90 }); Snd.play('heavy'); }], [1.32, f => { strike(f, B4(150, 90), { m: 1.3, kb: 260, up: 280 }); Snd.play('boom'); shake(9); quake(f.x + f.dir * 80, '#7ce8ff', 90); }]] },
      rush: { clip: 'd4', dur: 1.15, tele: .5, trail: 1, trailBody: 1, warn: 480, mv: [.55, .85, 1150], ev: [[.56, () => Snd.play('dash')], ...[.58, .65, .72, .8].map(t => [t, f => strike(f, B4(90, 90, -90), { m: 1.1, kb: 200, up: 240, once: 1 })])] },
      moon: { clip: 'esweep', dur: 1.5, tele: .45, trail: 1, multi: [['esweep', 0, .7], ['sw2', .7, 1.05], ['esweep', .9, 1.5]], ev: [[.45, f => crescent(f, 8)], [.85, f => crescent(f, 62)], [1.28, f => crescent(f, 8)]] },
      call: { clip: 'ecast', dur: 1.2, tele: .4, ev: [[.5, f => { Snd.play('warn'); if (alive(W.foes).length < 5) { spawn('s', f.x - 90); spawn('s', f.x + 90); } }]] }
    }, ai: (f, d, p2) => d > 230 ? ['rush', 'moon', 'moon', p2 ? 'rush' : 'moon'] : ['combo', 'combo', 'rush', 'moon', p2 ? 'call' : 'combo']
  },
  3: {
    n: '熔狱鬼王', hp: 5600, atk: 35, sp: 100, s: 1.9, rng: 140, boss: 1, armor: 1, look: { ...RED, col: '#ff6a1f', eye: '#ffd34a', rim: 'rgba(190,50,10,.95)', th: 1.35, hd: 'demon', wp: 'fblade', pad: 1, belt: 1 }, acts: {
      cut: { clip: 'd1', dur: 1.35, tele: .5, trail: 1, multi: [['ehit', 0, .75], ['d3', .7, 1.35]], mv: [.4, .9, 170], ev: [[.45, f => { strike(f, B4(175, 100), { m: 1, kb: 160 }); Snd.play('heavy'); }], [.9, f => { strike(f, B4(175, 150, -40), { m: 1.1, kb: 200, up: 300 }); Snd.play('heavy'); }]] },
      pillar: { clip: 'ecast', dur: 1.4, tele: .5, ev: [[.35, f => { const h = alive(W.heroes), x = h.length ? pick(h).x : f.x, d = Math.sign(x - f.x) || 1; for (let i = 0; i < 6; i++) W.zones.push({ x: x + d * (i - 1) * 85, w: 36, t: .75 + i * .14, team: 1, src: f, kind: 'fire', o: { m: .95, kb: 60, up: 330 } }); }]] },
      fan: { clip: 'toss', dur: 1.1, tele: .45, ev: [[.5, f => { for (const a of [-.34, -.17, 0, .17, .34]) shoot(f, { kind: 'fire', vx: 370, a, m: .8, kb: 110, h: 18, life: 2 }); Snd.play('boom'); }]] },
      meteor: { clip: 'raise', dur: 1.9, tele: .6, ev: [[.3, () => Snd.play('warn')], [.6, f => { const n = 9, s = (W.x1 - W.x0) / n, k = Math.random() * n | 0; for (let i = 0; i < n; i++) if (i !== k) W.zones.push({ x: W.x0 + s * (i + .5), w: s * .46, t: 1.3 + (i % 3) * .35, team: 1, src: f, kind: 'meteor', o: { m: 1.1, kb: 90, up: 260 } }); }]] },
      call: { clip: 'ecast', dur: 1.1, tele: .4, ev: [[.5, f => { Snd.play('warn'); if (alive(W.foes).length < 5) { spawn('b', f.x - 110); spawn('b', f.x + 110); } }]] }
    }, ai: (f, d, p2) => d > 240 ? ['pillar', 'fan', 'pillar', p2 ? 'meteor' : 'fan'] : ['cut', 'cut', 'fan', 'pillar', p2 ? 'meteor' : 'cut', p2 ? 'call' : 'cut']
  }
};

// ---------- 关卡 ----------
const CHAP = [{ n: '残阳竹海', t: 0 }, { n: '寒月荒城', t: 1 }, { n: '熔狱深渊', t: 2 }];
const STAGE = [
  { n: '竹径初战', w: [['ggg'], ['ggg', 'ggg'], ['ggga', 'ggg']] },
  { n: '矛影重重', w: [['ggss', 'gg'], ['sggg', 'aas'], ['ssgg', 'aagg', 'sss']] },
  { n: '断桥伏击', w: [['gggaa', 'ss'], ['ccgg', 'ssg', 'cc'], ['Bg', 'ggaa']] },
  { n: '撼山巨魔', w: [['ggss', 'aagg'], ['aabgg', 'ssg'], ['1']] },
  { n: '雪夜盾阵', w: [['hggg', 'aa'], ['hhaa', 'sgg', 'hs'], ['hhaa', 'ccgg', 'Bh']] },
  { n: '城头鸦群', w: [['cccc', 'gga'], ['ssaa', 'ccc', 'hh'], ['Bcc', 'ggss', 'ccaa']] },
  { n: '火药长街', w: [['bbb', 'gggg', 'bb'], ['hhbb', 'aass', 'bbb'], ['Bbb', 'ssaa', 'hhbb']] },
  { n: '断月将军', w: [['sshh', 'aagg'], ['hhaab', 'Bss'], ['2']] },
  { n: '焦土行军', w: [['ggssb', 'hhaa', 'bbb'], ['aaabb', 'ssss', 'Bcc'], ['Baa', 'bbhh', 'Bgg']] },
  { n: '双巨临门', w: [['hhss', 'cccc', 'aabb'], ['Bggg', 'aabb', 'hhcc'], ['BB', 'ssaa', 'bbb']] },
  { n: '深渊尖兵', w: [['bbbss', 'ccaa', 'hhss'], ['hhhaa', 'Bcc', 'bbbb'], ['BBaa', 'bbbss', 'Bhh']] },
  { n: '熔狱鬼王', w: [['hhssa', 'Bbb'], ['Bbbcc', 'hhaass'], ['3']] }
];
