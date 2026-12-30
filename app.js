import { Stage, V, clamp, palettes } from './stage.js'
import { landsA } from './lands-a.js'
import { landsB } from './lands-b.js'
import { landsC } from './lands-c.js'
import { Breaker, boot } from './engine.js'
import { Foley } from './foley.js'
import { Show } from './show.js'
import { icon } from './icons.js'
import { shareGame } from './keepsake.js'
const list = [...landsA, ...landsB, ...landsC],
  order = [0, 5, 8, 12, 17, 20, 1, 6, 10, 13, 16, 21, 2, 7, 9, 14, 19, 22, 3, 4, 11, 15, 18, 23]
const models = order.map((i) => list[i])
const root = 'https://jevonscode.github.io/afterbonk/'
const $ = (s) => document.querySelector(s)
const canvas = $('#c'),
  dlg = $('#panel'),
  audio = new Foley()
let S,
  fx,
  B,
  idx,
  level,
  tool = 0,
  shots,
  mode = 'trip',
  won,
  showAt,
  score,
  goal,
  stars,
  view = '',
  shaking = 0,
  freeze = 0,
  hit = null,
  holding = null,
  sim = 0,
  clock = 0,
  replyLeft = 0,
  replyUsed = false,
  slow = false,
  shareOpen = false,
  partner = null,
  scrollStart = null,
  drag = null,
  stat = '',
  prevStamp = 0,
  renderDirty = true,
  pan = 0,
  autospin = true,
  history = [],
  ready = true
let pickMode = 'trip',
  guardUntil = 0,
  highlight = null
let store = { results: {}, mute: false, cursor: 0 }
try {
  store = { ...store, ...JSON.parse(localStorage.getItem('bonk:one')) }
} catch {}
const save = () => {
  try {
    localStorage.setItem('bonk:one', JSON.stringify(store))
  } catch {}
}
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const counted = () => B.parts.filter((p) => p.kind === 'pop' && p.spent).length
const tricks = [
  '三拳内拆完',
  '击中全部金块',
  '反打一次',
  '用龙卷拆解',
  '拔出木块反弹',
  '用散弹拆解',
  '打出时空双击',
]
const trick = () =>
  idx < 2 ? 0 : [2, 1, 5, 3, 4, 1, 6, 4, 5, 2, 1, 3, 4, 6, 5, 2, 4, 1, 3, 6, 4, 1][idx - 2] || 0
function qualify() {
  return (
    shots <= 3 &&
    [
      true,
      counted() === B.parts.filter((p) => p.kind === 'pop').length,
      history.some((h) => h.reply),
      history.some((h) => h.kind === 2),
      history.some((h) => h.pull),
      history.some((h) => h.kind === 1),
      history.some((h) => h.echo),
    ][trick()]
  )
}
const current = () => Math.floor((B.total * 100) / B.parts.length)
const now = () => performance.now() / 1000
const label = () =>
  mode === 'guard' ? '守护翡翠鸟' : mode === 'float' ? '失重乐园' : palettes[level.theme][0]
const format = (n) => String(n).padStart(2, '0')
const button = (a, t, main = false) =>
  '<button class="click' + (main ? ' main' : '') + '" data-a="' + a + '">' + t + '</button>'
const row = (...a) => '<div class=row>' + a.join('') + '</div>'
let echoUntil = 0
function toast(t) {
  if (t.startsWith('连爆') && now() < echoUntil) return
  if (t === '时空双击！') echoUntil = now() + 0.7
  const e = $('#alert')
  e.textContent = t
  e.classList.remove('show')
  void e.offsetWidth
  e.classList.add('show')
}
function theme() {
  let pal = palettes[level.theme]
  $('#flakes').innerHTML = reduce
    ? ''
    : Array.from(
        { length: 24 },
        () =>
          '<b style="--l:' +
          Math.random() * 100 +
          '%;--w:' +
          (Math.random() * 9 + 4) +
          'px;--t:' +
          pal[4] +
          ';--d:' +
          (7 + Math.random() * 11) +
          's;--e:-' +
          Math.random() * 21 +
          's;--drift:' +
          (Math.random() * 340 - 170) +
          'px"></b>',
      ).join('')
}
function sfx(type, p, param = 0, extra = 0) {
  const x = clamp(S.screen(p)[0] / S.w, 0, 1)
  if (type === 'split') {
    fx.split(param, extra)
    audio.play('chip', x)
    audio.play('clack', x, 'wood')
    return
  }
  if (type === 'echo') {
    fx.burst(p, 46, '#87fff7')
    fx.ring(p, 0x57ffdf)
    audio.play('smack', x)
    toast('时空双击！')
    return
  }
  if (type === 'chip') {
    fx.burst(p, extra ? 7 : 2, param)
    audio.play('chip', x)
    return
  }
  if (type === 'streak') {
    fx.streak(p, param)
    return
  }
  if (type === 'burst') {
    fx.burst(p, 18)
    return
  }
  if (type === 'reply') fx.ring(p, 0x89ffe4)
  if (['impact', 'pop', 'smack'].includes(type)) {
    fx.burst(p, type === 'pop' ? 51 : 35)
    fx.ring(p, type === 'smack' ? 0x89ffdf : 0xffd665)
    fx.flash.position.copy(p)
    fx.flash.intensity = 45
    shaking = reduce ? 0 : type === 'impact' ? 0.025 : 0.013
    if (type === 'impact') freeze = 0.042
    if (type === 'pop') toast('连爆 × ' + counted())
    if (type === 'smack') toast('回旋重击！')
    if (!store.mute && type === 'impact') navigator.vibrate?.(18)
  }
  audio.play(type, x, param)
}
function init(n = 0, m = 'trip') {
  close()
  cancel()
  hit = null
  replyLeft = 0
  replyUsed = false
  won = false
  showAt = 0
  stars = 0
  shots = 0
  score = 0
  stat = ''
  idx = n
  level = models[n]
  mode = m
  history = []
  autospin = !reduce
  pan = 0
  S.load(level, mode === 'guard')
  B.load(S.parts, level.theme)
  fx.clear()
  guardUntil = 0
  highlight = null
  echoUntil = 0
  B.tier = mode === 'guard' ? 1 : Math.floor(idx / 6)
  if (location.hash) window.history.replaceState(null, '', location.pathname + location.search)
  if (mode === 'float') B.world.gravity = V(0, -4.75, 0)
  goal =
    mode === 'guard'
      ? 58 + Math.floor(idx / 3) * 2
      : mode === 'float'
        ? 98
        : Math.min(94, 65 + Math.floor(n / 3) * 4 + (n % 3) * 3)
  $('#quest').textContent = idx < 2 ? '' : '★ 三拳内 · ' + tricks[trick()]
  if (mode === 'trip') {
    store.cursor = n
    save()
  }
  $('#chapter').textContent = label() + '  ·  ' + format(n + 1) + ' / 24'
  $('#title').textContent = level.name
  $('#track i').style.left = goal + '%'
  theme()
  select(tool)
  renderDirty = true
  showStats()
}
function select(n) {
  tool = n
  document.querySelectorAll('#tools button').forEach((b, i) => {
    b.classList.toggle('on', i === n)
    b.setAttribute('aria-pressed', String(i === n))
  })
}
function showStats() {
  let progress = current()
  let msg = won
    ? '查看战绩  ›'
    : B.rewinding
      ? '时间倒流中…'
      : holding
        ? holding.pull
          ? '松手！把木块弹回去'
          : '松手出击 · 往外拖能拔出木块'
        : replyLeft > 0
          ? '再点一处，让碎块反打！'
          : mode === 'float'
            ? '失重中 · 尽情打飞每一块'
            : shots === 0
              ? idx === 0
                ? '双指按两块，松手齐击 · 拖空白旋转'
                : idx % 3 === 0
                  ? '瞄准金色方块，触发连爆'
                  : idx % 3 === 1
                    ? '试试散弹，一次打三处'
                    : '龙卷能把底座上的零件卷起来'
              : B.active
                ? '拖空白转动视角，随时可以倒带'
                : shots < 2
                  ? '瞄准底层，让上面一起倒下'
                  : '点亮色的木块继续拆'
  if (!B.rewinding && !won && !holding && !hit && shots === 0 && tool !== 0 && mode === 'trip')
    msg = tool === 1 ? '散弹 · 横向击中三处' : '龙卷 · 把木块卷上天'
  if (!holding && !won && mode === 'guard' && !B.rewinding && !replyLeft)
    msg = guardUntil ? '翡翠鸟摔了 · 倒带重试' : '别碰绿色小鸟 · 拆掉周围的木块'
  if (
    !holding &&
    !won &&
    !B.active &&
    !B.rewinding &&
    shots === 0 &&
    mode === 'trip' &&
    tool === 0 &&
    [2, 4, 7, 10, 16, 21].includes(idx)
  )
    msg = '抓住木块向外拉，松手弹回去'
  if (!holding && !won && !guardUntil && !B.rewinding && !replyLeft) {
    if (B.echo) msg = '换一处打，倒带前那拳会一起打！'
    else if (trick() === 6 && !history.some((h) => h.echo))
      msg = shots ? '点倒带，留下上一拳' : '打一拳再倒带，试试时空双击'
    else if (!shots && mode === 'trip' && idx > 0 && tool === 0 && ![2, 4, 7, 10, 16].includes(idx)) {
      msg = {
        sakura: '拔出柱脚，试试让整座楼倒下',
        sea: '海浪会把落下的木块弹起来',
        brass: '磁力会把金属吸回转台中央',
        desert: '瞄准上层，让风把碎片卷走',
        frost: '冰面很滑，用散弹把木块推下去',
        neon: '打中金块，对侧会跟着引爆',
      }[level.theme]
    }
  }
  if (partner) msg = '双点锁定 · 两指松开一起打'
  const val = [progress, msg, slow, B.history.length, shots, tool, won, store.mute].join()
  if (val === stat) return
  stat = val
  $('#digits').textContent = B.rewinding ? '正在倒带…' : progress + '%  /  ' + goal + '%  ·  ' + shots + ' 拳'
  $('#fill').style.transitionDuration = progress === 0 ? '0s' : '.15s'
  $('#fill').style.width = progress + '%'
  $('#prompt').textContent = msg
  $('#prompt').className = won ? 'done' : replyLeft > 0 ? 'reply' : ''
  $('#prompt').dataset.a = won ? 'result' : ''
  $('[data-a=rewind]').disabled = !B.history.length || !!B.rewinding || !!hit
  $('[data-a=slow]').classList.toggle('on', slow)
  $('[data-a=sound]').innerHTML = icon(store.mute ? 'mute' : 'sound')
}
function finish() {
  won = true
  stars = qualify() ? 3 : shots <= 6 ? 2 : 1
  score = Math.round(
    (1000 * current()) / 100 +
      counted() * 125 +
      Math.max(0, 7 - shots) * 90 +
      history.filter((x) => x.reply).length * 85,
  )
  const id = mode + idx,
    prev = store.results[id]
  if (!prev || score > prev.score || stars > prev.stars || shots < prev.shots) {
    store.results[id] = {
      stars: Math.max(prev?.stars || 0, stars),
      score: Math.max(prev?.score || 0, score),
      shots: Math.min(prev?.shots || 999, shots),
    }
  }
  save()
  audio.play('win')
  fx.burst(V(0, 3, 0), 130, null, true)
  showAt = clock + 1.3
}
function show(type, title, body) {
  cancel()
  view = type
  dlg.innerHTML = '<button class=x aria-label="关闭" data-a="close">×</button><h2>' + title + '</h2>' + body
  if (!dlg.open) dlg.showModal()
  dlg.scrollTop = 0
}
function close() {
  dlg.close()
  dlg.innerHTML = ''
  view = ''
  if (won) showAt = 0
}
function result() {
  if (!won) return
  const all = Object.keys(store.results).filter((a) => a.startsWith(mode)).length
  show(
    'result',
    idx === 23 && all === 24 ? '整座模型架都拆完了！' : level.name + ' · 拆完啦',
    '<div class=stars>' +
      '★'.repeat(stars) +
      '☆'.repeat(3 - stars) +
      '</div><div class=score>' +
      score +
      '</div><b>' +
      shots +
      ' 拳　' +
      current() +
      '% 破坏　' +
      counted() +
      ' 次引爆</b>' +
      '<p style="text-align:center">已拆 ' +
      all +
      ' / 24 座 · ' +
      (trick() ? '三星需三拳内' + tricks[trick()] : '三拳内拆完拿满三星') +
      '</p>' +
      row(button('share', '分享战绩'), button('next', idx === 23 ? '回模型架' : '下一座', true)) +
      row(button('rewind', '倒带再打'), button('reset', '重新搭好')),
  )
}
function album(theme = level.theme, m = mode) {
  pickMode = m
  let tabs = Object.keys(palettes)
    .map(
      (t) =>
        '<button class="' +
        (t === theme ? 'on' : '') +
        '" data-a="t:' +
        t +
        '">' +
        palettes[t][0] +
        '</button>',
    )
    .join('')
  const grid = models
    .map((model, i) =>
      model.theme === theme
        ? '<button data-a="l:' +
          i +
          '"><img alt="" src="art/' +
          i +
          '.webp"><span>' +
          format(i + 1) +
          ' ' +
          model.name +
          '</span><em>' +
          ('★'.repeat(store.results[m + i]?.stars || 0) || '· · ·') +
          '</em></button>'
        : '',
    )
    .join('')
  show(
    'album',
    '模型架',
    '<div class=tabs>' +
      tabs +
      '</div><div class=models>' +
      grid +
      '</div><small>可自由选关 · 切换玩法后点模型进入</small>' +
      '<div class="row modes">' +
      button('trip', '拆解之旅', m === 'trip') +
      button('float', '失重乐园', m === 'float') +
      button('guard', '守护鸟', m === 'guard') +
      '</div>' +
      '<small>' +
      {
        trip: '找出弱点，看它们连锁倒塌。',
        guard: '拆掉周围的模型，护住翡翠鸟。',
        float: '轻飘飘的零件，试着清空整座转台。',
      }[m] +
      '</small>',
  )
}
function help() {
  show(
    'help',
    '从哪儿下手？',
    '<p><b>点一下就出拳</b>，按住再松开会打得更重。把任意木块向外拉，松手后它会飞回去撞散同伴，拖空白转动视角，双指分别按住两块，松手同时击打，倒带一次撤回两击。两指捏合或滚轮缩放。</p>' +
      '<p><b>抓住慢动作。</b>木块飞起来时再点一处，碎片会掉头撞向你选的位置。这次反打不计拳数。按「慢镜」能延长瞄准时间。</p>' +
      '<p><b>时空双击。</b>倒带后会留下一个青色的拳印。换个角度再打，刚才那一拳会同时落下。最多能往回倒八拳。</p>' +
      '<p>金块会连爆。重拳劈木，散弹横扫，龙卷适合轻零件。留意海港的弹跳、发条岛的磁场、沙漠的风、雪谷的滑冰场和午夜城的镜像连爆。</p>' +
      '<p>拆到标线就过关。三拳内并完成带星的小目标，便能拿满三星。想看零件飞得更远，进模型架玩「失重乐园」。</p>' +
      row(button('close', '开打', true)),
  )
}
async function share() {
  close()
  shareOpen = true
  cancel()
  fx.striker.visible = false
  S.draw()
  const img = (won && highlight ? highlight : canvas).toDataURL()
  try {
    await shareGame({
      title: level.name,
      theme: level.theme,
      level: idx + 1,
      shots,
      percent: current(),
      stars: won ? stars : 0,
      img,
      url: root + '#' + (mode === 'float' ? 'f' : mode === 'guard' ? 'g' : 's') + (idx + 1),
    })
  } catch (e) {
    console.warn(e)
    toast('分享卡生成失败，请重试')
  } finally {
    shareOpen = false
    renderDirty = true
    if (won) result()
  }
}
function reopen() {
  const m = location.hash.match(/^#([sfg])(\d{1,2})$/)
  if (m && models[+m[2] - 1]) init(+m[2] - 1, m[1] === 'f' ? 'float' : m[1] === 'g' ? 'guard' : 'trip')
  else init(models[store.cursor] ? store.cursor : 0)
}
function rewind(auto = false) {
  cancel()
  if (hit || !B.rewind(!auto && !guardUntil && !S.idol?.broken)) return
  guardUntil = 0
  close()
  won = false
  showAt = 0
  shots--
  if (!shots || highlight?.shot > shots) highlight = null
  stars = 0
  history.pop()
  fx.clear()
  replyLeft = 0
  audio.play('rewind')
}
function action(a) {
  if (!a || !B || shareOpen) return
  audio.unlock()
  audio.play('tap')
  if (a.startsWith('l:')) return init(+a.slice(2), pickMode)
  if (a.startsWith('t:')) return album(a.slice(2), pickMode)
  switch (a) {
    case '0':
    case '1':
    case '2':
      select(+a)
      break
    case 'album':
      album()
      break
    case 'trip':
    case 'float':
    case 'guard':
      album(viewTheme(), a)
      break
    case 'close':
      close()
      break
    case 'reset':
      init(idx, mode)
      break
    case 'next':
      if (idx === 23) album()
      else init(idx + 1, mode)
      break
    case 'share':
      share()
      break
    case 'help':
      help()
      break
    case 'slow':
      slow = !slow
      toast(slow ? '慢镜开启' : '恢复常速')
      break
    case 'sound':
      store.mute = !store.mute
      audio.enable(!store.mute)
      save()
      break
    case 'rewind':
      rewind()
      break
    case 'result':
      result()
      break
  }
  showStats()
}
function viewTheme() {
  return $('.tabs .on')?.dataset.a.slice(2) || level.theme
}
document.addEventListener('click', (e) => {
  if (e.target === dlg) {
    const r = dlg.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close()
    return
  }
  if (e.target.closest('#ui,#panel')) action(e.target.closest('[data-a]')?.dataset.a)
})
dlg.oncancel = (e) => {
  e.preventDefault()
  close()
}
function relax() {
  if (holding?.pull) {
    holding.target.part.pos.copy(holding.base)
    holding.pull = null
  }
  $('#tether').hidden = true
}
function cancel() {
  relax()
  holding = null
  drag = null
  partner = null
  $('#partner').hidden = true
  scrollStart = null
  points.clear()
  $('#target').hidden = true
  if (fx && !hit) fx.striker.visible = false
}
const points = new Map()
function pinch() {
  const [a, b] = [...points.values()]
  return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
}
function targetAt(x, y) {
  const direct = S.aim(x, y)
  if (direct && !direct.part.broken) return direct
  let best = direct?.part ? 29 : Math.max(24, Math.min(S.w, S.h) * 0.046),
    found = direct
  for (let a of B.parts) {
    if (a.gone || a.broken) continue
    let [u, v] = S.screen(a.pos),
      d = Math.hypot(u - x, v - y)
    if (d < best) {
      found = { part: a, at: a.pos.clone(), dir: a.pos.clone().sub(S.cam.position).normalize() }
      best = d
    }
  }
  return found
}
canvas.addEventListener(
  'touchstart',
  (e) => {
    if (e.cancelable) e.preventDefault()
  },
  { passive: false },
)
canvas.addEventListener('webglcontextrestored', () => {
  renderDirty = true
})
canvas.onpointerdown = (e) => {
  if (!B || hit || points.size >= 2 || partner || guardUntil || B.rewinding || e.button !== 0 || shareOpen) return
  e.preventDefault()
  audio.unlock()
  canvas.setPointerCapture(e.pointerId)
  const x = e.clientX,
    y = e.clientY
  points.set(e.pointerId, { x, y })
  autospin = false
  if (points.size > 1) {
    const target = holding && !holding.pull && !holding.reply && targetAt(x, y)
    if (target && target.part !== holding.target.part && pinch() > 30) {
      partner = { target, x, y, id: e.pointerId, start: now(), gap: pinch() }
      locate(x, y, '#partner')
      audio.play('down', x / S.w)
      return
    }
    relax()
    holding = null
    drag = null
    $('#target').hidden = true
    fx.striker.visible = false
    scrollStart = { dist: pinch(), zoom: S.zoom }
    return
  }
  let target = won ? null : targetAt(x, y)
  if (target) {
    audio.play('down', x / S.w)
    holding = {
      target,
      base: target.part.pos.clone(),
      x,
      y,
      start: now(),
      id: e.pointerId,
      reply: replyLeft > 0,
    }
    locate(x, y)
  } else drag = { x, y, yaw: S.yaw, pitch: S.pitch, id: e.pointerId }
}
function locate(x, y, selector = '#target') {
  const t = $(selector)
  t.hidden = false
  t.style.left = x + 'px'
  t.style.top = y + 'px'
}
canvas.onpointermove = (e) => {
  if (!points.has(e.pointerId)) return
  let x = e.clientX,
    y = e.clientY
  points.set(e.pointerId, { x, y })
  if (partner) {
    if (points.size !== 2 || Math.abs(pinch() - partner.gap) < 19) return
    scrollStart = { dist: partner.gap, zoom: S.zoom }
    partner = holding = null
    $('#partner').hidden = $('#target').hidden = true
    fx.striker.visible = false
  }
  if (scrollStart && points.size > 1) {
    S.zoom = clamp((scrollStart.zoom * pinch()) / scrollStart.dist, 0.7, 1.68)
    renderDirty = true
    return
  }
  if (drag) {
    S.yaw = drag.yaw - ((x - drag.x) * 6) / S.w
    S.pitch = clamp(drag.pitch + ((y - drag.y) * 2.37) / S.h, 0.055, 1.36)
    renderDirty = true
  } else if (holding) {
    if (holding.reply) {
      const t = targetAt(x, y)
      if (t) {
        holding.target = t
        locate(x, y)
      }
    } else {
      const dx = x - holding.x,
        dy = y - holding.y,
        dist = Math.hypot(dx, dy)
      if (dist > 19) {
        const offset = V(dx, -dy, 0)
          .multiplyScalar(S.frustum / S.h / S.zoom)
          .applyQuaternion(S.cam.quaternion)
        offset
          .addScaledVector(holding.target.dir, -Math.min(2.6, offset.length() * 0.72))
          .clampLength(0.45, 5.7)
        holding.target.part.pos.copy(holding.base).add(offset)
        holding.pull = offset
        const end = S.screen(holding.target.part.pos),
          start = S.screen(holding.base)
        const tether = $('#tether')
        tether.hidden = false
        tether.style.left = start[0] + 'px'
        tether.style.top = start[1] + 'px'
        tether.style.width = Math.hypot(end[0] - start[0], end[1] - start[1]) + 'px'
        tether.style.transform = 'rotate(' + Math.atan2(end[1] - start[1], end[0] - start[0]) + 'rad)'
        locate(...end)
      } else {
        relax()
        locate(holding.x, holding.y)
      }
    }
  }
}
canvas.onpointerup = (e) => {
  if (!points.has(e.pointerId)) return
  points.delete(e.pointerId)
  if (scrollStart) {
    if (!points.size) cancel()
    return
  }
  if (partner) {
    const hand = partner.id === e.pointerId ? partner : holding
    hand.power = clamp(0.28 + (now() - hand.start) / 0.81, 0.3, 1)
    if (points.size) return
    hit = { target: holding.target, power: holding.power, partner, kind: tool, t: 0 }
    audio.play('swing', 0.5)
    cancel()
    return
  }
  if (holding?.id === e.pointerId) {
    const { target, start, reply, x, y } = holding,
      power = clamp(0.28 + (now() - start) / 0.81, 0.3, 1)
    if (holding.pull) {
      let delta = holding.pull
      relax()
      B.fling(target.part, delta)
      shots++
      history.push({ echo: B.current.echo, reply: false, pull: true })
      replyLeft = 0
      replyUsed = false
      cancel()
      return
    }
    if (reply && B.active && !B.returned) {
      B.fire(target.part, target.at, target.dir, power, tool, true)
      if (history.length) history.at(-1).reply = true
      replyLeft = 0
      replyUsed = true
      cancel()
      return
    }
    hit = { target, power, kind: tool, t: 0 }
    audio.play('swing', x / S.w)
  }
  cancel()
}
canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
  if (!points.has(e.pointerId)) return
  if (partner && points.size === 2) {
    points.delete(e.pointerId)
    if (e.pointerId === holding.id) {
      holding = { ...partner, base: partner.target.part.pos.clone() }
      locate(holding.x, holding.y)
    }
    partner = null
    $('#partner').hidden = true
    return
  }
  cancel()
}
canvas.onwheel = (e) => {
  if (!S) return
  e.preventDefault()
  S.zoom = clamp(S.zoom * Math.exp(-e.deltaY * 0.001), 0.7, 1.68)
  renderDirty = true
}
window.onblur = cancel
window.onresize = () => {
  cancel()
  S?.resize()
  renderDirty = true
}
window.onhashchange = () => {
  if (S) reopen()
}
document.onvisibilitychange = () => {
  cancel()
  prevStamp = 0
  renderDirty = true
}
window.onkeydown = (e) => {
  if (dlg.open || !S || shareOpen) return
  if (e.key === 'Escape') {
    cancel()
    renderDirty = true
  }
  if (e.key.toLowerCase() === 'z') rewind()
  if (['1', '2', '3'].includes(e.key)) select(+e.key - 1)
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    S.yaw += (e.key === 'ArrowRight' ? 1 : -1) * 0.21
    autospin = false
    renderDirty = true
  }
}
function frame(stamp) {
  requestAnimationFrame(frame)
  let dt = prevStamp ? clamp((stamp - prevStamp) * 0.001, 0, 0.089) : 1 / 60
  prevStamp = stamp
  if (document.hidden || shareOpen || dlg.open) return
  clock += dt
  let active = !!(
    B.active ||
    B.rewinding ||
    fx.particles.length ||
    fx.rings.length ||
    holding ||
    hit ||
    drag ||
    renderDirty ||
    autospin ||
    shaking > 0.0003
  )
  if (autospin) S.yaw = 0.31 + 0.095 * Math.sin(clock * 0.44)
  S.align(shaking)
  if (!reduce && (drag || autospin || renderDirty))
    $('#sky').style.transform =
      'translate3d(' + -Math.sin(S.yaw - 0.31) * 2.8 + '%,' + (S.pitch - 0.34) * 2.7 + '%,0)'
  const mark = $('#echo')
  mark.hidden = !B.echo || !!B.rewinding || won
  if (!mark.hidden) {
    const [x, y] = S.screen(B.echo.pos)
    mark.style.left = x + 'px'
    mark.style.top = y + 'px'
  }
  shaking *= Math.exp(-dt * 19)
  if (holding || hit) {
    const a = holding || hit,
      progress = hit ? hit.power : clamp((now() - holding.start) / 0.75, 0, 1)
    if (partner) $('#partner').style.setProperty('--charge', 100 * (partner.power ?? clamp((now() - partner.start) / 0.75, 0, 1)) + '%')
    if (holding) $('#target').style.setProperty('--charge', 100 * progress + '%')
    fx.fist(
      a.target.at,
      a.target.dir,
      hit ? 4.8 * Math.max(0, 1 - (hit.t / 0.116) ** 2) : 2.2 + 1.8 * progress,
      progress,
      tool,
    )
    if (holding?.pull) fx.striker.visible = false
    if (hit && (hit.t += dt) >= 0.116) {
      let { target: t, kind, power } = hit
      fx.striker.visible = false
      B.fire(t.part, t.at, t.dir, power, kind, false)
      if (hit.partner) {
        const other = hit.partner.target
        B.strike(other.part, other.at, other.dir, hit.partner.power, kind)
      }
      hit = null
      shots++
      history.push({ echo: B.current.echo, reply: false, kind })
      replyUsed = false
      replyLeft = 0
    }
  }
  let was = B.active
  if (freeze > 0) freeze -= dt
  else if (!holding && !hit) {
    if (
      B.active &&
      !replyUsed &&
      B.age > 0.245 &&
      !B.returned &&
      B.total > 0 &&
      B.parts.some((p) => p.loose && !p.gone && p.pos.y > 0.55)
    ) {
      replyUsed = true
      replyLeft = slow ? 3.6 : 1.64
      fx.ring(B.parts.find((p) => p.loose && !p.gone).pos, 0x84ffe1)
    }
    if (replyLeft > 0) replyLeft = Math.max(0, replyLeft - dt)
    B.update(dt, replyLeft > 0 ? 0.125 : slow ? 0.55 : 1.35)
  }
  if (S.idol?.broken && !B.rewinding && !guardUntil && !won) {
    guardUntil = clock + 0.7
    toast('小鸟要掉啦！')
  }
  if (guardUntil && clock >= guardUntil && !hit) {
    guardUntil = 0
    rewind(true)
  }
  if (!guardUntil && was && !B.active && !B.rewinding && current() >= goal && !won) finish()
  if (showAt && clock >= showAt) {
    showAt = 0
    result()
  }
  showStats()
  if (active) {
    S.sync()
    fx.update(dt)
    S.draw()
    renderDirty = false
    if (
      B.active &&
      !guardUntil &&
      B.age > 0.48 &&
      B.age < 2.1 &&
      (!highlight || highlight.shot !== shots || B.age > highlight.stamp + 0.16)
    ) {
      const dynamic = B.parts.filter(
        (p) => p.loose && !p.gone && p.pos.y > 0.55 && p.pos.distanceTo(p.p) > 1.15 && p.pos.lengthSq() < 110,
      ).length
      const quality =
        dynamic * 3 + Math.min(current(), 80) * 0.48 - B.parts.filter((p) => p.gone).length * 0.55
      if (highlight && quality < highlight.quality + 2) return
      const still = document.createElement('canvas')
      const k = Math.min(1, 1440 / Math.max(canvas.width, canvas.height))
      still.width = Math.round(canvas.width * k)
      still.height = Math.round(canvas.height * k)
      still.getContext('2d').drawImage(canvas, 0, 0, still.width, still.height)
      still.shot = shots
      still.stamp = B.age
      still.quality = quality
      highlight = still
    }
  }
}
async function run() {
  S = new Stage(canvas)
  await boot()
  fx = new Show(S)
  $('#echo').innerHTML = icon('0')
  B = new Breaker(sfx)
  document.querySelectorAll('[data-icon]').forEach((i) => (i.innerHTML = icon(i.dataset.icon)))
  for (let a of document.querySelectorAll('.bar button,#tools button'))
    a.innerHTML = icon(a.dataset.a) + a.textContent
  if (store.mute) audio.enable(false)
  reopen()
  if (new URLSearchParams(location.search).has('qa'))
    window.aimPoints = () =>
      B.parts
        .filter((p) => !p.gone && !p.broken)
        .map((p) => {
          let [x, y] = S.screen(p.pos)
          return { x, y, height: p.p.y, kind: p.kind, size: p.sz.x * p.sz.y * p.sz.z }
        })
  S.draw()
  $('#loader').remove()
  requestAnimationFrame(frame)
}
run().catch((err) => {
  console.error(err)
  $('#loader b').textContent = '无法启动 3D，请启用硬件加速后刷新'
})
