// All pieces are authored from their base. Ornament offsets follow each moving piece.
const snow = '#f7fbff',
  clear = '#bff6ff',
  mist = '#84dfff',
  pool = '#3dacef',
  deep = '#255795',
  lapis = '#314080',
  iris = '#8a73ef',
  orchid = '#caabff',
  honey = '#ffbb3e',
  lemon = '#fff4a3',
  berry = '#f14668',
  ruby = '#bb214d',
  plum = '#542e60',
  pine = '#0e9384',
  mint = '#5eedd0',
  coral = '#ff8159',
  biscuit = '#f4b56d',
  cedar = '#a94b37',
  cocoa = '#683349',
  ink = '#161541',
  navy = '#23265d',
  violet = '#5036a0',
  azur = '#3e54bd',
  cyan = '#1eefe7',
  green = '#b7fa42',
  pink = '#ff3b91',
  lilac = '#e292ff'
const sides = [-1, 1],
  pi = Math.PI,
  half = pi / 2
const t = (x, y, z, w, h, d, col, opt = {}) => [x, y, z, w, h, d, col, opt]
const orb = (x, y, z, r, col, h = r, d = r) => t(x, y, z, r, h, d, col, { shape: 'ball' })
const disc = (x, y, z, d, h, col, rx = 0, rz = 0) => t(x, y, z, d, h, d, col, { shape: 'cylinder', rx, rz })
const cone = (x, y, z, d, h, col, rx = 0, rz = 0) => t(x, y, z, d, h, d, col, { shape: 'cone', rx, rz })
const rhomb = (x, y, z, w, col) => t(x, y, z, w, w, 0.085, col, { rz: pi / 4 })
const rod = (x, y, z, w, h, d, col, rz = 0, rx = 0) => t(x, y, z, w, h, d, col, { rz, rx })
function builder(b) {
  return (x, y, z, w, h, d, col, trim = [], shape = 'box', kind = 'wood', ry = 0) =>
    b(x, y + h / 2, z, w, h, d, col, { shape, kind, trim, ry })
}
function drum(B, x, y, z, w, h, col, trim = [], kind = 'wood') {
  B(x, y, z, w, h, w, col, trim, 'cylinder', kind)
}
function fuse(B, x, y, z, w = 0.8, col = berry) {
  B(x, y, z, w, w, w, col, [], 'box', 'pop')
}
function lamp(x, y, z, w, h, frame = deep, light = lemon) {
  return [
    t(x, y, z, w, h, 0.08, frame),
    t(x, y, z + 0.04, w * 0.72, h * 0.78, 0.065, light),
    t(x, y, z + 0.07, 0.06, h * 0.82, 0.07, frame),
    t(x, y + h * 0.06, z + 0.07, w * 0.8, 0.055, 0.07, frame),
  ]
}
function fir(B, x, z, s) {
  drum(B, x, 0, z, 0.38 * s, 0.62 * s, cedar)
  let bottom = 0.62
  for (let i = 0; i < 3; i++) {
    const r = 1.52 - i * 0.34,
      h = 0.78 + i * 0.11
    B(
      x,
      bottom * s,
      z,
      r * s,
      h * s,
      r * s,
      i === 1 ? pine : '#2da49b',
      [
        cone(0, 0.16 * s, 0, (r - 0.32) * s, (h - 0.12) * s, snow),
        ...(i === 2 ? [orb(0, (h / 2 + 0.15) * s, 0, 0.25 * s, honey)] : []),
      ],
      'cone',
    )
    bottom += h
  }
}
function parcel(B, x, y, z, r, col, ribbon) {
  B(x, y, z, r, r * 0.8, r, col, [
    t(0, 0, 0, 0.18 * r, 0.83 * r, 1.025 * r, ribbon),
    t(0, 0, 0, 1.025 * r, 0.83 * r, 0.18 * r, ribbon),
    ...sides.map((s) => orb(0.13 * r * s, 0.45 * r, 0, 0.25 * r, ribbon, 0.19 * r, 0.21 * r)),
  ])
}

// A snowy court with seven distinct rooflines, gold vanes and frosted portcullis.
function crownCourt(b) {
  const B = builder(b)
  function turret(x, y, z, w, floors, col, hat) {
    drum(B, x, y, z, w, 0.28, deep, [disc(0, 0.1, 0, w + 0.035, 0.09, honey)])
    y += 0.28
    for (let j = 0; j < floors; j++) {
      drum(B, x, y, z, w - 0.16, 0.91, j % 2 === 0 ? clear : mist, [
        ...lamp(0, -0.035, w * 0.5 - 0.09, 0.39, 0.68, deep, lemon).slice(0, 3),
        t(w * 0.5 - 0.04, -0.05, 0, 0.06, 0.47, 0.19, lemon),
        disc(0, 0.386, 0, w - 0.1, 0.12, snow),
      ])
      y += 0.91
    }
    drum(B, x, y, z, w + 0.16, 0.3, snow, [
      disc(0, -0.1, 0, w + 0.2, 0.08, col),
      ...[-1, 1].map((s) => rhomb((w * 0.5 - 0.23) * s, 0.02, w * 0.34, 0.17, honey)),
    ])
    y += 0.3
    B(
      x,
      y,
      z,
      w + 0.2,
      hat,
      w + 0.2,
      col,
      [
        disc(0, -hat * 0.43, 0, w + 0.17, 0.085, clear),
        disc(0, -hat * 0.28, 0, (w + 0.18) * 0.8, 0.095, snow),
        cone(0, hat * 0.27, 0, (w + 0.25) * 0.47, hat * 0.49, clear),
        orb(0, hat * 0.5 + 0.06, 0, 0.26, honey),
        disc(0, hat * 0.5 + 0.35, 0, 0.053, 0.6, honey),
        t(0.25, hat * 0.5 + 0.49, 0, 0.49, 0.25, 0.079, berry),
      ],
      'cone',
    )
  }
  // Rear grand hall
  for (let i = 0; i < 4; i++) {
    for (let j = -1; j <= 1; j++) {
      const trim = [t(0, 0.296, 0, 2.129, 0.09, 1.91, snow)]
      if (i === 2 || i === 3)
        for (const dx of [-0.5, 0.5])
          trim.push(
            ...lamp(dx, -0.04, 0.935, 0.4, 0.5),
            ...sides.map((s) => t(1.05 * s, -0.04, dx, 0.09, 0.39, 0.3, deep)),
          )
      B(j * 2.12, i * 0.7, -1.45, 2.12, 0.7, 1.88, i % 2 ? mist : clear, trim)
    }
  }
  for (const j of [-1, 0, 1])
    B(2.12 * j, 2.8, -1.45, 2.12, 0.3, 2.05, deep, [t(0, 0.12, 0, 2.145, 0.12, 2.1, snow)])
  turret(0, 3.1, -1.45, 1.98, 3, pool, 1.73)
  for (const s of sides) {
    turret(2.12 * s, 3.1, -1.45, 1.65, 2, iris, 1.32)
    turret(4.18 * s, 0, -0.45, 1.71, 4, pool, 1.58)
    turret(2.65 * s, 0, 1.31, 1.32, 3, iris, 1.29)
    // Gatehouse. The two red jewels are structural keys.
    B(1.4 * s, 0, 1.13, 1.06, 0.4, 1.32, deep)
    fuse(B, 1.4 * s, 0.4, 1.35, 0.94)
    B(1.4 * s, 1.34, 1.13, 1, 0.89, 1.28, mist, [...lamp(0, 0, 0.65, 0.46, 0.62)])
    B(1.28 * s, 2.23, 1.13, 1.32, 0.4, 1.32, snow, [rhomb(0, 0, 0.69, 0.2, pool)])
    fir(B, 4.42 * s, 1.45, 0.72)
  }
  B(0, 0, 0.74, 1.72, 2.23, 0.25, deep, [
    t(0, -0.1, 0.13, 1.36, 2, 0.12, lapis),
    ...sides.map((s) => disc(0.15 * s, 0, 0.24, 0.14, 0.11, honey, half)),
    rhomb(0, 0.61, 0.22, 0.4, mist),
  ])
  B(0, 2.63, 1.13, 3.79, 0.48, 1.45, pool, [
    t(0, 0.2, 0, 3.91, 0.15, 1.52, snow),
    rhomb(0, -0.08, 0.745, 0.75, honey),
    rhomb(0, -0.08, 0.808, 0.46, berry),
  ])
  for (let j = -2; j <= 2; j++)
    B(0.72 * j, 3.11, 1.1, 0.46, 0.46, 1.18, clear, [t(0, 0.18, 0, 0.57, 0.15, 1.29, snow)])
  for (let i = 0; i < 3; i++)
    B(0, 0, 1.38 + i * 0.58, 1.72, (3 - i) * 0.135, 0.58, mist, [
      t(0, (3 - i) * 0.067, 0, 1.78, 0.053, 0.6, snow),
    ])
}

// Toy dragon with stepped ice-feather wings. Its paws brace the two overhangs.
function glacierDrake(b) {
  const B = builder(b),
    scale = '#1fb7bb',
    jade = '#2196ad',
    shine = '#6ae2d6'
  for (const s of sides) {
    B(
      s * 1.18,
      0,
      0.14,
      1.7,
      0.82,
      2.47,
      jade,
      [-0.48, 0, 0.48].map((x) => orb(x, -0.12, 1.14, 0.4, lemon, 0.52, 0.7)),
    )
    B(s * 1.18, 0.82, -0.29, 1.48, 0.84, 1.9, scale, [
      rhomb(0.23 * s, 0.02, 0.975, 0.34, shine),
      t(s * 0.74, 0, 0, 0.1, 0.48, 0.98, shine),
    ])
    for (const z of [-1.62, -0.19]) B(s * 0.88, 1.66, z, 1.76, 0.64, 1.43, jade)
    B(s * 0.88, 1.66, 0.88, 1.76, 0.64, 0.71, scale, [t(-0.46 * s, 0, 0.36, 0.86, 0.6, 0.15, biscuit)])
  }
  for (let k = 0; k < 2; k++) {
    const y = 2.3 + k * 0.73
    for (const j of [-1, 0, 1]) {
      B(
        j * 1.32,
        y,
        !j && k ? 0.62 : 0.15,
        1.32,
        0.73,
        !j && k ? 3.08 : 2.14,
        j ? scale : lemon,
        j ? [rhomb(0.2 * j, 0, 1.08, 0.34, shine)] : [t(0, -0.22, 1.075, 1.3, 0.1, 0.08, biscuit)],
      )
    }
  }
  // High wing spars form a symmetrical flying V around the head.
  B(0, 2.3, -1.59, 4.22, 0.71, 1.34, jade)
  for (const s of sides) {
    for (let j = 0; j < 4; j++) {
      const x = 2.01 + j * 0.65,
        y = 3.01 + j * 0.64,
        w = 2.52 - j * 0.11
      B(x * s, y, -1.5, w, 0.64, 1.1, [deep, pool, iris, mist][j], [
        t((w / 2 - 0.15) * s, 0, 0, 0.29, 0.65, 1.13, shine),
        rod(0, 0, 0.56, 0.115, 0.79, 0.075, clear, -s * 0.72),
        rod(0.54 * s, 0, 0.56, 0.11, 0.8, 0.07, clear, -s * 0.72),
        rhomb(-0.56 * s, 0.06, 0.575, 0.205, snow),
      ])
    }
    for (let j = 0; j < 3; j++) {
      const x = 3.37 + 0.69 * j,
        h = 0.84 + j * 0.65
      B(
        x * s,
        5.57,
        -1.5,
        0.66,
        h,
        0.91,
        j === 2 ? shine : mist,
        [
          cone(0, 0.5 * h + 0.32, 0, 0.76, 0.84, snow, 0, -0.15 * s),
          t(0, 0.05, 0.45, 0.15, 0.84 * h, 0.07, snow),
        ],
        'box',
      )
    }
    // Little arms and shoulder crystals
    B(1.84 * s, 3.76, 0.02, 1.22, 0.65, 1.28, jade, [cone(0.25 * s, 0.55, 0, 0.72, 0.94, iris)])
    B(
      1.84 * s,
      3.76,
      1.13,
      0.94,
      0.65,
      0.94,
      shine,
      [-1, 0, 1].map((i) => orb(i * 0.27, -0.06, 0.42, 0.21, lemon, 0.27, 0.35)),
    )
  }
  B(0, 3.76, 0.03, 2.42, 0.65, 2.05, shine, [t(0, 0, 1, 0.96, 0.61, 0.18, lemon)])
  fuse(B, 0, 3.76, 1.91, 1.11)
  // Jaw and cheeks
  B(0, 4.41, 0.2, 3.18, 0.46, 2.27, scale)
  B(0, 4.87, 0.27, 3.83, 0.76, 2.44, jade)
  for (const s of sides) {
    B(1.31 * s, 5.63, 0.33, 1.33, 1.15, 2.51, shine, [
      orb(-0.15 * s, 0.03, 1.269, 0.77, navy, 0.98, 0.29),
      orb(-0.23 * s, 0.17, 1.397, 0.27, snow, 0.32, 0.08),
      orb(0.24 * s, -0.36, 1.28, 0.42, berry, 0.19, 0.14),
      cone(0.84 * s, 0.36, -0.06, 1.01, 1.43, iris, -0.44, -0.97 * s),
      cone(0.9 * s, -0.19, -0.18, 0.77, 1.1, mist, -0.52, -1.44 * s),
    ])
    B(1.09 * s, 6.78, 0.03, 1.21, 0.39, 2, scale)
    B(
      1.18 * s,
      7.17,
      -0.17,
      0.68,
      0.98,
      0.77,
      biscuit,
      [
        cone(0.14 * s, 0.72, -0.07, 0.58, 0.81, lemon, -0.26, -0.35 * s),
        disc(0, -0.35, 0, 0.94, 0.16, honey),
      ],
      'cylinder',
    )
  }
  B(0, 5.63, 0.33, 1.29, 1.15, 2.51, shine, [
    rhomb(0, 0.25, 1.27, 0.58, deep),
    rhomb(0, 0.25, 1.355, 0.4, orchid),
  ])
  B(0, 6.78, 0.03, 0.97, 0.39, 2, scale, [cone(0, 0.58, 0, 0.76, 0.82, iris)])
  B(0, 4.87, 2.18, 2.12, 0.31, 1.16, lemon, [t(0, 0.18, 0, 2.06, 0.19, 1.1, plum)])
  B(0, 5.18, 2.18, 2.22, 0.58, 1.16, clear, [
    ...sides.flatMap((s) => [
      orb(s * 0.52, 0.08, 0.57, 0.24, jade, 0.19, 0.1),
      cone(s * 0.82, -0.36, 0.43, 0.21, 0.44, snow, pi),
      orb(s * 0.49, 0.32, -0.16, 0.37, mist, 0.21, 0.43),
    ]),
  ])
  // Clusters of broken shell at ground level
  for (const s of sides)
    for (const [x, z, h] of [
      [3.29, 1.67, 1.32],
      [4.02, 1.38, 1.91],
      [4.73, 1.79, 0.99],
      [4.43, 0.57, 0.79],
    ]) {
      B(
        s * x,
        0,
        z,
        0.66,
        h,
        0.66,
        h > 1.6 ? iris : pool,
        [cone(0, h * 0.5 + 0.38, 0, 0.68, 0.82, clear)],
        'cylinder',
        'glass',
      )
    }
}

// A gingerbread cottage framed by raspberry candy canes and snow-capped firs.
function gingerLodge(b) {
  const B = builder(b)
  for (let k = 0; k < 5; k++) {
    const y = k * 0.74
    for (const i of [-1, 0, 1]) {
      const dark = (k + Math.abs(i)) % 2
      B(i * 1.84, y, -0.83, 1.84, 0.74, 2.23, dark ? biscuit : cedar, [
        ...sides.map((s) => t(0, -0.28, 1.1 * s, 1.86, 0.06, 0.08, cocoa)),
        ...(i && k === 2
          ? [
              t(i * 0.935, 0, 0, 0.06, 0.68, 1.22, cocoa),
              t(i * 0.967, 0, 0, 0.075, 0.5, 1, lemon),
              t(i * 1.004, 0, 0, 0.065, 0.59, 0.1, cedar),
            ]
          : []),
      ])
      if (!i && k < 3) continue
      const trims = [t(0, -0.32, 0.597, 1.855, 0.07, 0.1, cocoa)]
      if (i && k === 2)
        trims.push(...lamp(0, 0, 0.61, 1.03, 1.27, cocoa, lemon), t(0, -0.63, 0.69, 1.28, 0.16, 0.36, snow))
      if (i && k === 3) trims.push(rod(0, 0.09, 0.62, 1.16, 0.58, 0.12, berry))
      if (k === 4)
        for (let n = -1; n <= 1; n++)
          trims.push(orb(n * 0.55, -0.13 + 0.12 * n * n, 0.74, 0.27, [berry, mint, honey][n + 1]))
      B(i * 1.84, y, 0.89, 1.84, 0.74, 1.2, dark ? '#d47643' : '#bd583a', trims)
    }
  }
  B(0, 0, 0.86, 1.84, 0.26, 1.14, cocoa)
  B(0, 0.26, 0.64, 1.84, 1.96, 0.7, cedar, [
    t(0, 0, 0.37, 1.6, 1.96, 0.11, pine),
    orb(0.53, -0.12, 0.46, 0.18, honey),
  ])
  for (const s of sides) {
    for (let k = 0; k < 4; k++) drum(B, s * 0.719, 0.26 + k * 0.49, 1.22, 0.35, 0.49, k % 2 ? snow : berry)
    B(
      s * 2.64,
      0,
      1.74,
      0.37,
      3.7,
      0.44,
      cocoa,
      Array.from({ length: 7 }, (_, i) => t(0, i * 0.52 - 1.52, 0, 0.4, 0.18, 0.46, snow)),
    )
  }
  fuse(B, 0, 0.26, 1.475, 0.96)
  B(0, 1.22, 1.68, 0.95, 1, 1.02, pine, [rhomb(0, 0, 0.535, 0.47, honey), rhomb(0, 0, 0.59, 0.28, berry)])
  B(0, 2.22, 1.94, 2.38, 0.33, 0.9, berry, [t(0, 0.19, 0, 2.51, 0.18, 1.19, snow)])
  B(0, 0, 2.14, 2.07, 0.26, 1.28, biscuit, [t(0, 0.12, 0.04, 2.11, 0.09, 1.27, snow)])
  const roof = [
    // Gable with a candy wreath around a round attic window
    disc(-2.28, -0.58, 0, 1.56, 0.15, cocoa, 0, half),
    disc(-2.36, -0.58, 0, 1.3, 0.1, lemon, 0, half),
    t(-2.427, -0.58, 0, 0.08, 1.18, 0.1, cedar),
    t(-2.427, -0.58, 0, 0.08, 0.1, 1.18, cedar),
    ...Array.from({ length: 12 }, (_, k) =>
      orb(
        -2.42,
        -0.58 + 0.79 * Math.sin((k * pi) / 6),
        0.79 * Math.cos((k * pi) / 6),
        0.33,
        k % 3 === 0 ? berry : pine,
      ),
    ),
    ...sides.flatMap((s) => [
      t(0, 0.02, s * 1.56, 4.88, 0.24, 4.72, snow, { rx: 0.81 * s }),
      t(0, -1.58, s * 3.13, 4.9, 0.4, 0.35, snow),
      ...Array.from({ length: 10 }, (_, k) =>
        orb(-2.17 + 0.48 * k, -1.72, s * 3.13, 0.48, snow, 0.61, 0.34),
      ),
      ...Array.from({ length: 7 }, (_, k) =>
        orb(-2.44, 1.49 - k * 0.44, s * (0.15 + 0.42 * k), 0.38, [berry, honey, pine][k % 3]),
      ),
    ]),
    t(1.25, 0.88, -1.73, 0.85, 2.1, 0.94, berry),
    t(1.25, 1.96, -1.73, 1.04, 0.32, 1.08, cedar),
    t(1.25, 2.16, -1.73, 1.16, 0.26, 1.15, snow),
    orb(1.25, 2.58, -1.72, 0.52, snow),
    orb(1.49, 3.17, -1.88, 0.69, snow),
  ]
  B(0, 3.7, -0.18, 4.61, 3.28, 6.28, cedar, roof, 'roof', 'wood', half)
  for (const s of sides) {
    fir(B, s * 4.38, -0.95, s < 0 ? 1.43 : 1.22)
    for (let k = 0; k < 6; k++)
      drum(
        B,
        s * 3.6,
        k * 0.43,
        1.18,
        0.41,
        0.43,
        k % 2 ? berry : snow,
        k !== 5
          ? []
          : [
              ...Array.from({ length: 7 }, (_, n) =>
                orb(
                  s * 0.41 * (1 - Math.cos((pi * (n + 1)) / 7)),
                  0.18 + 0.45 * Math.sin((pi * (n + 1)) / 7),
                  0,
                  0.45,
                  n % 2 ? berry : snow,
                ),
              ),
            ],
      )
    parcel(B, s * 4.6, 0, 1.26, 0.85, s < 0 ? pine : iris, honey)
    parcel(B, s * 4.12, 0, 2.06, 0.7, berry, lemon)
  }
}

// The upper bridge is balanced on two small arches. Penguins waddle beneath.
function solsticeBridge(b) {
  const B = builder(b)
  for (const s of sides) {
    const px = s * 3.22
    B(px, 0, -0.08, 2.01, 0.48, 2.78, pool, [t(0, 0.15, 0, 2.11, 0.2, 2.89, snow)])
    for (const d of sides) {
      B(
        px,
        0.48,
        d * 0.715 - 0.08,
        1.66,
        0.81,
        1.39,
        mist,
        [rhomb(0, 0, d * 0.72, 0.41, snow)],
        'box',
        'glass',
      )
      if (d < 0) B(px, 1.29, d * 0.715 - 0.08, 1.56, 0.91, 1.28, clear)
      else fuse(B, px, 1.29, 0.82, 0.91)
    }
    B(px, 2.2, -0.08, 2.34, 0.4, 2.7, pool, [t(0, 0.01, 0, 2.4, 0.16, 2.78, clear)])
    B(2.71 * s, 2.6, -0.08, 3.27, 0.41, 2.39, clear, [rhomb(0, -0.01, 1.21, 0.32, pool)])
    B(3.98 * s, 3.01, -0.08, 1.11, 0.23, 2.4, mist)
    drum(B, 3.98 * s, 3.24, -0.08, 0.62, 0.73, deep)
    drum(B, 3.98 * s, 3.97, -0.08, 0.93, 0.191, iris)
    drum(
      B,
      3.98 * s,
      4.161,
      -0.08,
      0.74,
      0.83,
      lemon,
      [-1, 1].map((n) => t(0.32 * n, 0, 0.2, 0.1, 0.86, 0.12, lapis)),
    )
    B(
      3.98 * s,
      4.991,
      -0.08,
      1.13,
      0.84,
      1.13,
      iris,
      [cone(0, 0.12, 0, 0.98, 0.7, snow), orb(0, 0.57, 0, 0.24, honey)],
      'pyramid',
    )
    // Candied stairs
    for (let i = 0; i < 2; i++) {
      B((4.53 + i * 0.57) * s, 0, 0.68, 0.55, 1.69 - i * 0.68, 1.8, mist, [
        t(0, 0.822 - i * 0.34, 0, 0.56, 0.13, 1.88, snow),
      ])
      B((4.53 + i * 0.57) * s, 0, -1.08, 0.55, 1.69 - i * 0.68, 1.68, clear)
    }
  }
  for (const d of sides)
    B(0, 3.01, d * 0.6 - 0.08, 6.85, 0.47, 1.2, pool, [
      t(0, 0.19, 0, 6.91, 0.2, 1.28, snow),
      ...Array.from({ length: 13 }, (_, j) =>
        cone((j - 6) * 0.5, -0.41, d * 0.59, 0.24, 0.54 + 0.27 * (j % 3), clear, pi),
      ),
    ])
  // A big snowman in a knitted scarf with a pair of heart-shaped mittens.
  B(
    0,
    3.48,
    0,
    3.39,
    2.12,
    2.51,
    snow,
    [
      disc(0, 0.37, 1.21, 0.24, 0.16, lapis, half),
      disc(0, -0.22, 1.22, 0.24, 0.16, lapis, half),
      ...sides.flatMap((s) => [
        rod(1.98 * s, 0.5, 0, 1.89, 0.16, 0.23, cocoa, s * 0.39),
        orb(2.71 * s, 0.87, 0, 0.65, berry, 0.83, 0.68),
        orb(2.44 * s, 0.97, 0.26, 0.33, berry),
        disc(2.43 * s, 0.67, 0, 0.65, 0.28, ruby, 0, 1.94 * s),
      ]),
    ],
    'ball',
  )
  drum(B, 0, 5.6, 0, 2.27, 0.38, berry, [
    ...sides.map((s) => disc(0, s * 0.108, 0, 2.28, 0.052, honey)),
    rod(0.91, -0.52, 0.96, 0.55, 1.41, 0.2, ruby, 0.27),
    rod(0.98, -0.88, 1.04, 0.56, 0.13, 0.21, honey, 0.27),
  ])
  B(
    0,
    5.98,
    0,
    2.63,
    1.71,
    2.32,
    snow,
    [
      ...sides.flatMap((s) => [
        orb(0.51 * s, 0.04, 1.06, 0.212, lapis, 0.3, 0.17),
        orb(0.75 * s, -0.19, 0.89, 0.32, '#ff9eae', 0.18, 0.21),
      ]),
      ...Array.from({ length: 5 }, (_, i) =>
        orb((i - 2) * 0.14, -0.433 + 0.023 * (i - 2) ** 2, 0.983, 0.094, lapis),
      ),
      cone(0, -0.12, 1.51, 0.34, 0.95, coral, 1.53),
    ],
    'ball',
  )
  drum(B, 0, 7.69, 0, 2.69, 0.21, lapis)
  drum(B, 0, 7.9, 0, 1.81, 0.79, navy, [
    disc(0, -0.18, 0, 1.84, 0.22, berry),
    disc(0, 0.37, 0, 1.95, 0.15, snow),
    rhomb(0.56, -0.17, 0.726, 0.28, honey),
  ])
  function penguin(x, z, r, col) {
    for (const s of sides) B(x + 0.37 * r * s, 0, z + 0.2 * r, 0.57 * r, 0.23 * r, 0.82 * r, honey)
    B(
      x,
      0.23 * r,
      z,
      1.63 * r,
      1.16 * r,
      1.29 * r,
      lapis,
      [
        orb(0, 0, 0.47 * r, 1.33 * r, snow, 1.07 * r, 0.59 * r),
        ...sides.map((s) => orb(0.79 * r * s, 0, 0, 0.34 * r, navy, 0.92 * r, 0.52 * r)),
      ],
      'ball',
    )
    drum(B, x, 1.39 * r, z, 1.43 * r, 0.21 * r, col)
    B(
      x,
      1.6 * r,
      z,
      1.62 * r,
      1.06 * r,
      1.42 * r,
      navy,
      [
        ...sides.flatMap((s) => [
          orb(0.27 * r * s, 0, 0.54 * r, 0.77 * r, snow, 0.81 * r, 0.46 * r),
          orb(0.32 * r * s, 0.035 * r, 0.782 * r, 0.13 * r, navy, 0.17 * r, 0.083 * r),
        ]),
        cone(0, -0.16 * r, 0.9 * r, 0.26 * r, 0.46 * r, honey, half),
      ],
      'ball',
    )
    drum(B, x, 2.66 * r, z, 1.22 * r, 0.26 * r, col, [
      orb(0, 0.16 * r, 0, 1.16 * r, col, 0.57 * r, 1.15 * r),
      orb(0, 0.55 * r, 0, 0.32 * r, snow),
    ])
  }
  penguin(-1.24, 1.35, 0.78, berry)
  penguin(0.94, 1.8, 0.65, iris)
  for (let j = -2; j <= 2; j++)
    B(j * 0.83, 0, -1, 0.83, 0.24, 1.58, j % 2 ? mist : clear, [], 'box', 'glass')
}

// The countdown pad. An open gantry is held together by thin, exposed braces.
function ignitionBay(b) {
  const B = builder(b)
  for (const x of [-1.51, 0, 1.51]) {
    for (const z of [-1.22, 0.28])
      B(x, 0, z, 1.51, 0.46, 1.5, ink, [t(0, 0.13, 0, 1.54, 0.08, 1.54, cyan)], 'box', 'metal')
    drum(
      B,
      x,
      0.46,
      -0.47,
      x ? 0.88 : 1.43,
      0.58,
      violet,
      [disc(0, -0.15, 0, x ? 0.94 : 1.51, 0.12, pink)],
      'metal',
    )
  }
  for (const s of sides) {
    const x = s * 1.51
    B(x, 1.04, -0.47, 0.95, 0.31, 0.95, honey, [t(0.38 * s, 0.36, 0, 0.13, 1.18, 0.3, snow)], 'cylinder')
    for (let j = 0; j < 3; j++) {
      drum(B, x, 1.35 + j * 0.9, -0.47, 0.95, 0.9, j === 0 ? berry : snow, [
        disc(0, 0.42, 0, 0.98, 0.08, j ? pool : ruby),
        t(0, 0, 0.471, 0.23, 0.54, 0.072, j ? berry : lemon),
        ...(j === 0 ? [t(0.69 * s, 0, 0, 0.54, 1.2, 0.34, berry, { rz: 0.33 * s })] : []),
      ])
    }
    B(x, 4.05, -0.47, 0.96, 1.34, 0.96, berry, [disc(0, -0.51, 0, 0.91, 0.19, snow)], 'cone')
    fuse(B, x, 0, 1.62, 0.99, s < 0 ? coral : berry)
    B(x, 0.99, 1.62, 1.21, 0.24, 1.08, navy, [t(0, 0, 0.54, 0.91, 0.09, 0.05, cyan)])
  }
  drum(B, 0, 1.04, -0.47, 1.83, 0.38, berry, [disc(0, 0.09, 0, 1.88, 0.1, honey)])
  for (let i = 0; i < 5; i++) {
    const trim = [disc(0, -0.432, 0, 1.85, 0.075, i === 2 ? honey : pool)]
    if (i === 1) trim.push(rhomb(0, 0, 0.94, 0.61, berry), rhomb(0, 0, 1, 0.37, honey))
    if (i === 3)
      for (const a of [0, half, pi, 3 * half]) {
        trim.push(
          ...[0.899, 0.967, 1.034].map((r, j) =>
            t(
              r * Math.sin(a),
              0,
              r * Math.cos(a),
              0.89 - j * 0.17,
              0.158,
              0.89 - j * 0.17,
              [navy, pool, cyan][j],
              { shape: 'cylinder', rx: half, ry: a },
            ),
          ),
        )
      }
    if (i === 2)
      trim.push(
        ...Array.from({ length: 5 }, (_, j) =>
          t(0.21 * (j - 2), 0, 0.92, 0.099, 0.56, 0.056, j % 2 ? cyan : snow),
        ),
      )
    drum(B, 0, 1.42 + i * 0.921, -0.47, 1.83, 0.921, i === 2 ? azur : snow, trim)
  }
  drum(B, 0, 6.025, -0.47, 1.87, 0.29, navy, [disc(0, 0, 0, 1.885, 0.08, cyan)])
  B(
    0,
    6.315,
    -0.47,
    1.86,
    2.06,
    1.86,
    berry,
    [disc(0, -0.609, 0, 1.53, 0.21, snow), orb(0, 1.01, 0, 0.194, honey)],
    'cone',
  )
  // Gantry decks and diagonal cross braces
  for (let i = 0; i < 4; i++) {
    const y = i * 1.81
    B(
      -3.91,
      y,
      -0.43,
      1.91,
      0.33,
      2.21,
      azur,
      [
        t(0, 0.082, 0, 1.99, 0.14, 2.26, navy),
        ...[-2, -1, 0, 1, 2].map((k) => rod(k * 0.31, 0, 1.12, 0.18, 0.26, 0.05, honey, -0.36)),
      ],
      'box',
      'metal',
    )
    for (const dx of sides)
      for (const dz of sides) {
        const trim = []
        if (dx === -1)
          trim.push(rod(0.744, 0, 0, 0.13, 2.08, 0.14, coral, ((dz === 1 ? 1 : -1) * Math.PI) / 4))
        if (dz === 1) trim.push(t(0, 0, -0.89, 0.13, 2.27, 0.14, pink, { rx: Math.PI / 3.6 }))
        B(-3.91 + 0.73 * dx, y + 0.33, -0.43 + 0.89 * dz, 0.25, 1.48, 0.25, navy, trim, 'box', 'metal')
      }
  }
  B(-3.91, 7.24, -0.43, 1.91, 0.32, 2.21, azur, [
    orb(-0.68, 0.31, 0.91, 0.28, pink),
    orb(0.68, 0.31, -0.91, 0.28, cyan),
  ])
  B(-2.94, 7.56, -0.43, 3.85, 0.29, 0.46, honey, [
    t(0.91, -0.27, 0.05, 0.079, 0.51, 0.08, navy),
    orb(0.91, -0.51, 0.04, 0.27, pink),
    t(-1.45, 0.23, 0, 1.64, 0.17, 0.68, ink),
  ])
  for (let k = 0; k < 3; k++)
    B(3.73, k * 0.68, -1.06, 1.98, 0.68, 2.11, k % 2 ? violet : navy, [
      t(0, 0, 1.086, 1.73, 0.41, 0.08, ink),
      ...[0, 1, 2, 3].map((i) =>
        t(0.36 * i - 0.55, 0, 1.126, 0.245, 0.23, 0.055, [cyan, cyan, lemon, pink][i]),
      ),
    ])
  drum(B, 3.73, 2.04, -1.06, 1.52, 0.36, pool)
  drum(B, 3.73, 2.4, -1.06, 0.36, 0.89, ink)
  B(3.73, 3.29, -1.06, 1.18, 0.87, 1.26, azur, [
    disc(0, 0.49, 0.36, 1.99, 0.24, snow, 1.21),
    disc(0, 0.55, 0.49, 1.62, 0.17, cyan, 1.21),
    orb(0, 0.82, 0.84, 0.43, pink),
  ])
  for (let k = 0; k < 3; k++) {
    const x = 3.22 + k * 0.71
    drum(B, x, 0, 1.28, 0.67, 1.39, [coral, berry, iris][k], [
      ...[0.48, -0.48].map((y) => disc(0, y, 0, 0.71, 0.13, snow)),
      disc(0, 0.75, 0, 0.33, 0.16, navy),
    ])
  }
}

// A night noodle bar, with a giant bowl on the canopy and four towers behind it.
function noodleAlley(b) {
  const B = builder(b)
  const arrange = (x, z, w, d, h, count, col, lit) => {
    for (let n = 0; n < count; n++) {
      const trim = [t(0, 0.43 * h, 0, w + 0.07, 0.11, d + 0.08, ink)]
      for (let j = 0; j < 3; j++)
        trim.push(
          t(
            w * (j - 1) * 0.28,
            0,
            d / 2 + 0.01,
            0.175 * w,
            0.45 * h,
            0.055,
            (n + j) % 5 === 2 ? violet : lit,
          ),
        )
      for (let k = 0; k < 2; k++)
        trim.push(t(w / 2, 0, (k - 0.5) * 0.47 * d, 0.066, h * 0.51, d * 0.27, (n + k) % 4 ? lit : ink))
      B(x, n * h, z, w, h, d, n % 2 ? col : navy, trim)
    }
    B(x, h * count, z, w + 0.11, 0.25, d + 0.11, ink, [t(0, 0.116, 0, w + 0.13, 0.092, d + 0.139, lit)])
  }
  arrange(-4, -1.26, 2.24, 2.32, 0.97, 7, violet, pink)
  arrange(-1.46, -2.14, 1.89, 1.21, 0.95, 6, azur, cyan)
  arrange(1.32, -2.14, 2.02, 1.21, 0.86, 5, violet, lilac)
  arrange(4, -1.39, 2.39, 2.51, 0.95, 6, azur, honey)
  drum(B, -4, 7.04, -1.26, 1.34, 0.38, violet, [
    disc(0, 0.73, 0, 0.1, 1.48, cyan),
    orb(0, 1.54, 0, 0.2, pink),
  ])
  B(4, 5.95, -1.39, 2.02, 0.55, 1.66, ink, [
    t(0, 0, 0.826, 1.77, 0.21, 0.079, pink),
    disc(-0.62, 0.58, 0, 0.065, 0.89, lilac),
  ])
  // Back wall and bar
  for (let j = -1; j <= 1; j++) {
    for (let k = 0; k < 3; k++)
      B(1.52 * j, k * 0.87, -0.42, 1.52, 0.87, 0.79, k === 1 ? berry : violet, [
        t(0, 0, 0.41, 1.33, 0.64, 0.09, ink),
        t(0, 0.134, 0.465, 0.96, 0.068, 0.055, j === k ? cyan : honey),
        t(0.21, -0.059, 0.465, 0.36, 0.05, 0.057, pink),
      ])
    B(1.33 * j, 0, 1.1, 1.33, 1.18, 0.73, navy, [
      ...[-2, -1, 0, 1, 2].map((n) => t(0.239 * n, 0, 0.38, 0.16, 1.05, 0.08, violet)),
      rhomb(0, 0, 0.46, 0.52, ink),
      rhomb(0, 0, 0.492, 0.34, j ? pink : cyan),
    ])
    B(1.33 * j, 1.18, 1.1, 1.33, 0.19, 0.95, coral, [
      t(0, 0, 0.46, 1.35, 0.099, 0.062, honey),
      disc(0, 0.16, 0.05, 0.45, 0.18, snow),
      disc(0, 0.246, 0.05, 0.36, 0.03, coral),
    ])
    drum(B, 1.38 * j, 0, 2.07, 0.32, 0.66, ink)
    drum(B, 1.38 * j, 0.66, 2.07, 0.7, 0.23, berry, [disc(0, -0.062, 0, 0.716, 0.094, lemon)])
  }
  for (const s of sides) {
    const x = s * 2.39
    fuse(B, x, 0, 1.04, 0.77, coral)
    B(x, 0.77, 1.04, 0.52, 1.84, 0.55, pink, [t(0, 0, 0.295, 0.31, 1.54, 0.07, lemon)])
    B(s * 3.49, 0, 0.86, 1.18, 0.48, 1.78, ink)
    B(s * 3.49, 0.48, 0.86, 1.12, 3.73, 1.58, s === 1 ? azur : violet, [
      t(0, 0, 0.821, 1, 3.48, 0.11, s === 1 ? cyan : pink),
      t(0, 0, 0.89, 0.83, 3.32, 0.061, ink),
      ...[-1, 0, 1].flatMap((n) =>
        s === 1
          ? [
              rod(-0.119, n * 0.78, 0.994, 0.135, 0.43, 0.08, cyan, 0.7),
              rod(0.12, n * 0.78, 0.994, 0.135, 0.43, 0.08, cyan, -0.7),
            ]
          : [rhomb(0, n * 0.73, 0.992, 0.46, pink), rhomb(0, n * 0.73, 1.045, 0.21, honey)],
      ),
      ...[-1, 0, 1, 2].map((j) =>
        t(s * 0.56, j * 0.77 - 0.349, 0, 0.09, 0.11, 1.38, s === 1 ? cyan : pink),
      ),
    ])
    B(s * 3.49, 4.21, 0.86, 1.22, 0.32, 1.72, berry, [orb(0, 0.25, 0, 0.4, honey)])
    for (let j = 0; j < 2; j++)
      B(s * 4.63, j * 0.82, 0.74, 1.01, 0.82, 1.34, j ? plum : navy, [
        t(0, 0, 0.68, 0.85, 0.62, 0.067, ink),
        disc(0, 0, 0.723, 0.57, 0.073, cyan, half),
        disc(0, 0, 0.772, 0.4, 0.07, ink, half),
      ])
  }
  for (const i of [-1, 0, 1]) {
    const drapes = [t(0, 0.101, 0, 1.805, 0.092, 2.79, cyan)]
    for (const s of sides)
      drapes.push(
        t(s * 0.447, -0.43, 1.31, 0.832, 0.72, 0.103, i === 0 ? berry : azur),
        rhomb(s * 0.447, -0.43, 1.381, 0.302, lemon),
        t(0.451 * s, -0.07, 1.398, 0.91, 0.06, 0.054, pink),
      )
    B(i * 1.8, 2.61, 0.51, 1.8, 0.33, 2.76, ink, drapes)
  }
  drum(B, 0, 2.94, 0.65, 2.49, 0.36, berry, [disc(0, 0.02, 0, 2.57, 0.16, lemon)])
  drum(B, 0, 3.3, 0.65, 3.06, 0.52, snow, [disc(0, 0, 0, 3.1, 0.145, cyan)])
  drum(B, 0, 3.82, 0.65, 3.58, 0.56, berry, [
    ...[-3, -2, -1, 0, 1, 2, 3].map((j) =>
      orb(Math.sin(0.47 * j) * 1.8, 0, Math.cos(0.47 * j) * 1.8, 0.238, lemon),
    ),
  ])
  drum(B, 0, 4.38, 0.65, 3.93, 0.24, snow)
  drum(B, 0, 4.62, 0.65, 3.54, 0.246, coral, [
    ...[-2, -1, 0, 1, 2].map((k) =>
      rod(0.14 * k, 0.101, 0.33 + 0.141 * k, 2.18, 0.15, 0.21, honey, k * 0.12),
    ),
    t(-0.81, 0.41, -0.37, 1.09, 1.35, 0.16, pine, { rz: 0.3 }),
    orb(0.65, 0.21, 0.69, 1.23, snow, 0.66, 1.18),
    orb(0.63, 0.48, 0.768, 0.664, honey, 0.234, 0.718),
    ...sides.map((s) => rod(0.971 + s * 0.18, 1.73, -0.31, 0.107, 3.9, 0.1, lemon, -0.46 + s * 0.033)),
  ])
}

// Every luminous tile of the little firefly breaks off separately.
function pixelQuest(b) {
  const B = builder(b),
    pitch = 0.456
  const screen = [
    '---g---g---',
    '----yyy----',
    '-g-yywyy-g-',
    'cc-ywywy-cc',
    'cppyyyyyppc',
    '-pc-pyp-cp-',
    '--g--p--g--',
  ].reverse()
  const palette = { c: cyan, y: honey, w: lemon, g: green, p: pink }
  for (const j of [-1, 0, 1]) {
    B(2.08 * j, 0, -0.47, 2.08, 0.41, 3.27, ink, [t(0, 0, 0, 2.095, 0.15, 3.31, cyan)])
    for (let k = 0; k < 2; k++) {
      const trim = [t(0, 0, 1.53, 1.83, 0.85, 0.08, ink)]
      if (!j)
        trim.push(
          t(0, 0, 1.62, 1.27, 0.67, 0.19, violet),
          t(0, 0.13, 1.735, 0.72, 0.12, 0.07, ink),
          t(0.22, -0.155, 1.75, 0.26, 0.15, 0.09, k ? cyan : pink),
        )
      else
        for (let i = 0; i < 2; i++)
          trim.push(rod(i * 0.51 - 0.24, 0, 1.59, 0.19, 0.59, 0.094, k ? pink : cyan, 0.62 * j))
      B(2.04 * j, 0.41 + k, -0.47, 2.04, 1, 3.03, j ? violet : navy, trim)
    }
    B(j * 2.1, 2.41, 0.09, 2.1, 0.46, 4.38, azur, [t(0, 0.11, 2.2, 2.1, 0.112, 0.056, pink)])
  }
  // A stepped black cabinet surrounds the exposed pixel front.
  for (const s of sides) {
    for (let k = 0; k < 4; k++)
      B(2.832 * s, 2.87 + 0.884 * k, -0.53, 0.64, 0.884, 3.14, navy, [
        t(0, 0, 1.571, 0.188, 0.87, 0.089, cyan),
        t(0.322 * s, 0, 0, 0.051, 0.19, 2.37, pink, { rx: 0.13 * s }),
      ])
    B(1.25 * s, 2.87, -0.948, 2.5, 3.536, 2.311, ink)
  }
  B(0, 2.87, 0.624, 5.024, 0.172, 0.82, pink)
  for (const [k, line] of screen.entries()) {
    // Dark spacers form contiguous strips and share the same load as lit pixels.
    for (let i = 0; i < line.length;) {
      const sym = line[i]
      let run = 1
      if (sym === '-') while (line[i + run] === '-') run++
      const x = (i + (run - 1) / 2 - 5) * pitch
      B(
        x,
        3.042 + pitch * k,
        0.625,
        run * pitch,
        pitch,
        0.81,
        sym === '-' ? ink : palette[sym],
        sym === '-' ? [] : [t(0, 0.12, 0.41, 0.32, 0.043, 0.035, snow)],
      )
      i += run
    }
  }
  B(0, 6.234, 0.624, 5.024, 0.172, 0.82, pink)
  B(0, 6.406, -0.41, 6.35, 1.02, 3.45, violet, [
    t(0, 0, 1.74, 5.92, 0.77, 0.08, ink),
    ...[-3, -2, -1, 0, 1, 2, 3].map((i) =>
      rhomb(i * 0.77, 0, 1.79, 0.41, [cyan, pink, honey, green, honey, pink, cyan][i + 3]),
    ),
    t(0, 0.44, 0, 6.45, 0.17, 3.53, cyan),
  ])
  drum(B, -1.85, 2.87, 1.7, 0.69, 0.1, ink, [
    disc(0, 0.291, 0, 0.151, 0.56, clear),
    orb(0, 0.727, 0, 0.751, berry),
  ])
  for (const [x, z, col] of [
    [0.61, 1.75, pink],
    [1.34, 1.86, honey],
    [1.95, 1.55, cyan],
  ])
    drum(B, x, 2.87, z, 0.54, 0.16, col, [disc(0, -0.06, 0, 0.64, 0.11, ink)])
  for (const s of sides) {
    for (let i = 0; i < 3; i++)
      B(s * 4.16, i * 1.26, -0.38, 1.74, 1.26, 2.16, navy, [
        disc(0, 0, 1.089, 1.14, 0.16, i === 1 ? pink : cyan, half),
        disc(0, 0, 1.167, 0.97, 0.113, ink, half),
        orb(0, 0, 1.207, 0.61, azur, 0.61, 0.23),
        ...sides.map((j) => t(j * 0.733, 0, 1.109, 0.099, 0.97, 0.09, i === 1 ? honey : pink)),
      ])
    B(4.16 * s, 3.78, -0.38, 1.69, 0.29, 2.09, azur)
    drum(B, 4.16 * s, 4.07, -0.38, 1.21, 0.44, ink, [
      orb(0, 0.42, 0, 0.91, s === 1 ? pink : cyan, 0.93, 0.91),
    ])
    fuse(B, 4.16 * s, 0, 1.54, 1.074, s === 1 ? berry : honey)
  }
}

// Alien round-up: the beam is made of load-bearing crystal slats. The cow
// travels with a middle ring, so it tumbles free when the saucer is hit.
function tractorBeam(b) {
  const B = builder(b)
  function bovine() {
    return [
      t(0, 0.61, 0.57, 1.22, 0.79, 1.13, snow),
      t(0, 0.69, 1.14, 1.144, 0.78, 0.63, snow),
      orb(0, 0.51, 1.51, 1.13, '#ffa792', 0.52, 0.36),
      ...sides.flatMap((s) => [
        orb(0.275 * s, 0.526, 1.68, 0.146, plum, 0.105, 0.07),
        orb(0.303 * s, 0.921, 1.462, 0.152, ink, 0.182, 0.07),
        orb(0.664 * s, 0.89, 1.243, 0.41, plum, 0.251, 0.31),
        cone(0.372 * s, 1.22, 1.17, 0.271, 0.48, honey, 0, -s * 0.312),
        t(0.466 * s, 0.21, 0.655, 0.25, 0.46, 0.34, ink),
        t(0.61 * s, 0.69, 0.353, 0.04, 0.42, 0.59, plum),
      ]),
      t(-0.321, 0.789, 1.44, 0.46, 0.61, 0.05, plum),
      orb(0.287, 0.944, 1.479, 0.072, snow),
      orb(-0.302, 0.944, 1.479, 0.072, snow),
      rod(-0.63, 0.625, 0.11, 0.58, 0.12, 0.13, plum, -0.443),
    ]
  }
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const x = (j - 1.5) * 1.14,
        z = (i - 1.5) * 1.14
      B(x, 0, z, 1.14, 0.251, 1.14, (i + j) % 2 ? pine : mint, [], 'box', 'glass')
    }
  }
  drum(B, 0, 0.251, 0, 4.23, 0.272, cyan, [disc(0, 0.1, 0, 3.86, 0.14, lemon)], 'glass')
  for (let k = 0; k < 2; k++) {
    for (const s of sides) {
      B(
        (1.413 - k * 0.226) * s,
        0.523 + k * 1.63,
        0,
        0.463,
        1.38,
        1.28,
        k ? clear : cyan,
        [t(0, 0, 0.66, 0.16, 1.39, 0.07, snow), t(0.25 * s, 0, 0, 0.111, 1.396, 0.22, lemon)],
        'box',
        'glass',
      )
      B(
        0.484 * s,
        0.523 + k * 1.63,
        k ? -1.032 : -1.261,
        0.959,
        1.38,
        0.594,
        mint,
        [rhomb(0, -0.014, 0.311, 0.35, lemon)],
        'box',
        'glass',
      )
    }
    drum(B, 0, 1.903 + k * 1.63, 0, 3.38 - 0.387 * k, 0.25, k ? green : mint, k ? [] : bovine(), 'glass')
  }
  fuse(B, 0, 0.523, 0.58, 1.046, honey)
  drum(B, 0, 3.783, 0, 3.71, 0.359, ink, [disc(0, -0.098, 0, 3.74, 0.081, cyan)])
  for (let k = 0; k < 2; k++) {
    const z = 1.018 * (2 * k - 1)
    for (let j = -1; j <= 1; j++) {
      B(2.23 * j, 4.142, z, 2.23, 0.521, 2.036, azur, [t(0, -0.14, 0, 2.26, 0.13, 2.08, lilac)])
    }
  }
  // Segmented elliptical rim, tiled with flashing portholes.
  for (let j = -3; j <= 3; j++) {
    let depth = [5.62, 5.38, 4.49, 2.93][Math.abs(j)]
    for (const s of sides) {
      B(j * 1.31, 4.663, s * depth * 0.25, 1.31, 0.72, depth * 0.5, ink, [
        t(0, 0.272, 0, 1.346, 0.14, depth * 0.5 + 0.016, pink),
        t(0, -0.287, 0, 1.33, 0.084, depth * 0.5 + 0.01, cyan),
        ...sides.map((d) =>
          orb(d * 0.321, 0, s * depth * 0.25, 0.386, (j + s) % 2 ? green : honey, 0.298, 0.21),
        ),
      ])
    }
  }
  for (let k = -2; k <= 2; k++) {
    B(k * 1.45, 5.383, 0, 1.45, 0.427, 4.76 - 0.44 * Math.abs(k), violet, [
      t(0, 0.136, 0, 1.48, 0.154, 4.792 - 0.44 * Math.abs(k), lilac),
    ])
  }
  drum(B, 0, 5.81, 0, 4.3, 0.311, cyan)
  // The pilot peeks over a ring of portholes.
  drum(B, 0, 6.121, 0, 3.25, 0.51, ink, [
    disc(0, 0.212, 0, 3.28, 0.126, lilac),
    ...[-2, -1, 0, 1, 2].map((i) =>
      orb(1.625 * Math.sin(i * 0.49), 0, 1.625 * Math.cos(i * 0.49), 0.23, honey),
    ),
  ])
  B(
    0,
    6.631,
    0,
    2.8,
    1.68,
    2.47,
    green,
    [
      ...sides.flatMap((s) => [
        orb(0.55 * s, 0.03, 1.113, 0.426, ink, 0.69, 0.211),
        orb(0.55 * s - 0.046, 0.17, 1.215, 0.131, snow),
        orb(0.968 * s, -0.227, 0.782, 0.43, pink, 0.179, 0.197),
        rod(0.747 * s, 0.9, 0, 0.083, 0.712, 0.096, cyan, -s * 0.318),
        orb(0.85 * s, 1.183, 0, 0.29, pink),
        disc(s * 1.341, 0, 0, 0.818, 0.32, iris, 0, half),
        disc(s * 1.502, 0, 0, 0.533, 0.18, cyan, 0, half),
      ]),
      orb(0, -0.229, 1.158, 0.28, ink, 0.132, 0.1),
    ],
    'ball',
  )
  for (const s of sides) {
    B(s * 3.81, 0, -0.36, 1.1, 0.3, 1.28, pine)
    for (let k = 0; k < 2; k++)
      drum(B, s * 3.81, 0.3 + 0.8 * k, -0.36, 0.61, 0.8, green, [
        t(0, 0, 0.321, 0.093, 0.813, 0.067, snow),
        ...(k ? [orb(0, 0.436, 0, 0.611, green), orb(0.121, 0.74, 0, 0.37, pink)] : []),
      ])
    B(s * 4.731, 0, -0.47, 0.68, 1.15, 0.63, mint, [orb(0, 0.57, 0, 0.679, mint)])
    fuse(B, 3.32 * s, 0, 1.57, 0.88, coral)
    B(4.7 * s, 0, 1.51, 0.32, 1.26, 0.32, biscuit, [t(-0.59 * s, 0.326, 0, 1.29, 0.228, 0.16, honey)])
  }
}

export const landsC = [
  { name: '霜冠王庭', theme: 'frost', build: crownCourt },
  { name: '冰羽幼龙', theme: 'frost', build: glacierDrake },
  { name: '糖霜松屋', theme: 'frost', build: gingerLodge },
  { name: '雪人守桥', theme: 'frost', build: solsticeBridge },
  { name: '发射倒计时', theme: 'neon', build: ignitionBay },
  { name: '午夜拉面街', theme: 'neon', build: noodleAlley },
  { name: '像素萤火虫', theme: 'neon', build: pixelQuest },
  { name: '飞碟牧场', theme: 'neon', build: tractorBeam },
]
