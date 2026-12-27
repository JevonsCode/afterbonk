import { encode } from 'uqr'

const worlds = ['sakura', 'sea', 'brass', 'desert', 'frost', 'neon']
const places = ['花见湖', '蔚蓝港', '发条岛', '赤沙镇', '雪松谷', '午夜城']
const ink = '#192e49',
  cream = '#fff9e9',
  orange = '#ffac24'

function loadImage(src) {
  const image = new Image()
  return new Promise((ok, fail) => {
    image.onload = () => ok(image)
    image.onerror = fail
    image.src = src
  })
}

// Use a small alpha mask for framing, then sample the original WebGL capture.
function frame(img) {
  const c = document.createElement('canvas')
  const k = Math.min(1, 620 / Math.max(img.width, img.height))
  const w = (c.width = Math.ceil(img.width * k)),
    h = (c.height = Math.ceil(img.height * k))
  const g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(img, 0, 0, w, h)
  const rgba = g.getImageData(0, 0, w, h).data
  let l = w,
    t = h,
    r = -1,
    b = -1
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (rgba[(y * w + x) * 4 + 3] < 8) continue
      l = Math.min(l, x)
      r = Math.max(r, x)
      t = Math.min(t, y)
      b = Math.max(b, y)
    }
  if (r < 0) throw Error('Empty capture')
  const a = img.width / w,
    q = img.height / h
  return [l * a, t * q, (r - l + 1) * a, (b - t + 1) * q]
}

function rounded(c, x, y, w, h, r, color) {
  c.fillStyle = color
  c.beginPath()
  if (c.roundRect) c.roundRect(x, y, w, h, r)
  else c.rect(x, y, w, h)
  c.fill()
}

function star(c, x, y, lit) {
  c.save()
  c.translate(x, y)
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * i) / 5 - Math.PI / 2,
      r = i % 2 ? 13 : 24
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  c.closePath()
  c.lineJoin = 'round'
  c.lineWidth = 6
  c.strokeStyle = lit ? '#e78b0a' : '#e4d9c2'
  c.stroke()
  c.fillStyle = lit ? '#ffd54a' : '#f2ead7'
  c.fill()
  c.restore()
}

function label(c, str, x, y, size, color = ink, max = 760) {
  c.fillStyle = color
  c.font =
    '900 ' + size + 'px "Arial Rounded MT Bold", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif'
  c.fillText(str, x, y, max)
}

function logo(c) {
  c.save()
  c.translate(68, 113)
  c.rotate(-0.055)
  c.shadowColor = '#4f270832'
  c.shadowBlur = 5
  c.shadowOffsetY = 5
  rounded(c, -10, -63, 86, 84, 26, 'white')
  c.shadowColor = 'transparent'
  rounded(c, -4, -57, 74, 72, 21, ink)
  for (const x of [8, 32]) {
    c.beginPath()
    c.moveTo(x, -21)
    c.lineTo(x + 23, -39)
    c.lineTo(x + 23, -3)
    c.closePath()
    c.fillStyle = orange
    c.fill()
  }
  c.lineJoin = 'round'
  for (const [s, x, col] of [
    ['砰！', 88, '#ffb823'],
    ['倒带', 184, cream],
  ]) {
    label(c, s, x, 0, 58)
    for (const [color, width] of [
      ['#fff', 21],
      [ink, 8],
    ]) {
      c.strokeStyle = color
      c.lineWidth = width
      c.strokeText(s, x, 0)
    }
    label(c, s, x, 0, 58, col)
  }
  c.restore()
}

function stamp(c, url) {
  const qr = encode(url, {
    ecc: url.length <= 104 ? 'H' : url.length <= 220 ? 'Q' : 'M',
    border: 4,
    boostEcc: true,
  })
  const d = Math.max(1, Math.floor(248 / qr.size))
  const size = d * qr.size
  const x = Math.round(725 - size / 2),
    y = Math.round(1007 - size / 2)
  rounded(c, x, y, size, size, 12, '#fff')
  c.fillStyle = ink
  qr.data.forEach((row, j) =>
    row.forEach((on, i) => {
      if (on) c.fillRect(x + i * d, y + j * d, d, d)
    }),
  )
}

async function makeCard({ title, level, shots, percent, stars, theme, img, url }) {
  const [bg, model] = await Promise.all([loadImage('art/dreams.webp'), loadImage(img)])
  const cv = document.createElement('canvas')
  cv.width = 900
  cv.height = 1200
  const c = cv.getContext('2d')
  c.imageSmoothingQuality = 'high'
  const i = Math.max(0, worlds.indexOf(theme))
  const id = String(level).padStart(2, '0')
  c.fillStyle = cream
  c.fillRect(0, 0, 900, 1200)
  c.save()
  rounded(c, 25, 25, 850, 820, 48, '#b4dfea')
  c.clip()
  const w = bg.width / 3,
    h = bg.height / 2
  c.drawImage(bg, (i % 3) * w + 3, Math.floor(i / 3) * h + 3, w - 6, h - 6, 25, 25, 850, 820)
  const [x, y, mw, mh] = frame(model)
  const s = Math.min(803 / mw, 661 / mh)
  c.shadowBlur = 20
  c.shadowColor = '#21162838'
  c.shadowOffsetY = 13
  c.drawImage(model, x, y, mw, mh, (900 - mw * s) / 2, 479 - (mh * s) / 2, mw * s, mh * s)
  c.restore()
  logo(c)
  c.save()
  c.translate(750, 88)
  c.rotate(0.06)
  rounded(c, -88, -32, 176, 64, 32, 'white')
  label(c, 'NO. ' + id, -63, 13, 35)
  c.restore()
  rounded(c, 63, 883, 190, 58, 29, ink)
  label(c, shots ? '挑战战绩' : '木玩收藏', 88, 924, 33, cream, 142)
  if (shots) for (let i = 0; i < 3; i++) star(c, 303 + i * 63, 912, i < stars)
  else label(c, places[i], 277, 923, 32, '#8a5938')
  label(c, title, 60, 1028, 63, ink, 524)
  if (shots) {
    label(c, '破坏率 ' + percent + '%', 63, 1093, 40, '#be4513', 270)
    label(c, '出拳 ' + shots + ' 次', 352, 1093, 40, ink, 214)
  } else label(c, '第一拳，你想打哪里？', 63, 1093, 36, '#a44420', 510)
  label(c, 'AFTERBONK   /   ' + id + '   —   24', 64, 1151, 24, '#786951')
  stamp(c, url)
  c.textAlign = 'center'
  label(c, '扫码挑战这一关', 725, 1161, 25, ink)
  return new Promise((ok, fail) => cv.toBlob((b) => (b ? ok(b) : fail(Error('PNG'))), 'image/png'))
}

const paths = {
  copy: 'M10 14a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
  save: 'M12 2v13m-5-5 5 5 5-5M3 15v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-5',
  send: 'M12 16V2m-5 5 5-5 5 5M7 10H4v11h16V10h-3',
  close: 'M6 6l12 12M18 6 6 18',
}
function button(action, label) {
  return (
    '<button type="button" data-keep="' +
    action +
    '" aria-label="' +
    label +
    '"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    paths[action] +
    '"/></svg>' +
    (action === 'close' ? '' : label) +
    '</button>'
  )
}

export async function shareGame(data) {
  if (document.getElementById('after-keepsake')) return
  const { title, shots, percent, url } = data
  const dialog = document.createElement('dialog')
  dialog.id = 'after-keepsake'
  dialog.setAttribute('aria-labelledby', 'after-card-title')
  dialog.innerHTML =
    '<div class="ak-head"><h2 id="after-card-title">' +
    (shots ? '分享战绩' : '分享木玩') +
    '</h2>' +
    button('close', '关闭') +
    '</div>' +
    '<div class="ak-page"><img hidden alt="可扫码挑战的木玩卡片"></div>' +
    '<div class="ak-tools"><div role="status">正在制作卡片…</div><input hidden aria-label="挑战链接" readonly>' +
    '<div class="ak-buttons">' +
    button('copy', '复制链接') +
    button('save', '保存图片') +
    (navigator.share ? button('send', '分享') : '') +
    '</div></div>'
  document.body.append(dialog)
  const $ = (s) => dialog.querySelector(s),
    note = $('[role=status]'),
    manual = $('input'),
    preview = $('img')
  const save = $('[data-keep="save"]')
  let file = null,
    href = null
  save.disabled = true
  const done = new Promise((resolve) =>
    dialog.addEventListener(
      'close',
      () => {
        dialog.remove()
        if (href) URL.revokeObjectURL(href)
        resolve()
      },
      { once: true },
    ),
  )
  dialog.addEventListener('click', async (event) => {
    if (event.target === dialog) {
      const r = dialog.getBoundingClientRect()
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      )
        dialog.close()
      return
    }
    const a = event.target.closest('button')?.dataset.keep
    if (!a) return
    if (a === 'close') return dialog.close()
    manual.hidden = true
    if (a === 'save' && href) {
      const anchor = document.createElement('a')
      anchor.href = href
      anchor.download = '砰倒带-' + title + '.png'
      anchor.click()
      note.textContent = '也可以长按卡片保存'
      return
    }
    if (a === 'send') {
      const msg = {
        title: '砰！倒带',
        text:
          '《' +
          title +
          '》' +
          (shots ? '我出了 ' + shots + ' 拳，破坏率 ' + percent + '%。' : '') +
          '你来试一拳？',
        url,
      }
      try {
        if (file && navigator.canShare?.({ ...msg, files: [file] })) msg.files = [file]
        await navigator.share(msg)
        return
      } catch (e) {
        if (e.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      note.textContent = '已复制挑战链接'
    } catch {
      manual.value = url
      manual.hidden = false
      manual.focus()
      manual.select()
      note.textContent = '长按链接即可复制'
    }
  })
  dialog.showModal()
  makeCard(data)
    .then((blob) => {
      if (!dialog.open) return
      href = URL.createObjectURL(blob)
      preview.src = href
      preview.hidden = false
      save.disabled = false
      if (typeof File === 'function') file = new File([blob], 'Afterbonk.png', { type: 'image/png' })
      if (!manual.hidden || note.textContent === '已复制挑战链接') return
      note.textContent = '扫码或打开链接，挑战同一关'
    })
    .catch(() => {
      $('.ak-page').hidden = true
      save.hidden = true
      note.textContent = '卡片生成失败，仍可分享链接'
    })
  return done
}
