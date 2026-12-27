// Mechanical toys and desert curios. Structural pieces are independent;
// the little inlays belong to their host even when the model is dismantled.
const brass = '#ffb53b',
  gold = '#ffda75',
  ivory = '#fff1c7',
  ochre = '#cc7837'
const coal = '#203244',
  iron = '#405364',
  copper = '#c9653e',
  dark = '#713d35',
  ruby = '#e84c38'
const jade = '#158887',
  lagoon = '#47c5b0',
  sea = '#175d69',
  windowBlue = '#67cfe8',
  rubyDeep = '#b93935'
const sun = '#ffbd51',
  sand = '#e7a15d',
  cream = '#ffe1a0',
  rose = '#e77a55',
  redrock = '#ac4c3a'
const indigo = '#263661',
  lapis = '#236aaf',
  berry = '#c94168',
  pine = '#28734e',
  leaf = '#6bab4d'
const PI = Math.PI,
  quarter = PI / 2,
  flip = [-1, 1]
const box = (x, y, z, w, h, d, c, attrs = {}) => [x, y, z, w, h, d, c, attrs]
const orb = (x, y, z, w, h, d, c) => box(x, y, z, w, h, d, c, { shape: 'ball' })
const disk = (x, y, z, r, t, c) => box(x, y, z, 2 * r, t, 2 * r, c, { shape: 'cylinder', rx: quarter })
const post = (x, y, z, w, h, c) => box(x, y, z, w, h, w, c, { shape: 'cylinder' })
const bar = (x, y, z, w, h, d, c, rz) => box(x, y, z, w, h, d, c, { rz })
const copperPost = { shape: 'cylinder', kind: 'metal' }
const pop = { kind: 'pop' }
const round = { shape: 'cylinder' }
const roof = { shape: 'roof' }
// Use a bottom datum for each course. Dimensions are always in world units.
function kit(b) {
  return (x, floor, z, w, h, d, color, trim = [], attrs = {}) =>
    b(x, floor + h / 2, z, w, h, d, color, { ...attrs, trim })
}
function studs(w, h, z, c = gold) {
  const a = []
  for (const s of flip) for (const v of flip) a.push(disk(w * s, h * v, z, 0.058, 0.055, c))
  return a
}
function rim(x, y, z, r, c = brass) {
  return [
    disk(x, y, z, r, 0.095, c),
    disk(x, y, z + 0.05, r * 0.78, 0.108, coal),
    disk(x, y, z + 0.108, r * 0.58, 0.09, windowBlue),
    disk(x - 0.155 * r, y + 0.13 * r, z + 0.153, r * 0.24, 0.028, ivory),
  ]
}
function wheel(x, y, z, r, face, teeth = false) {
  const out = [
    disk(x, y, z, r, 0.17, coal),
    disk(x, y, z + 0.095, r * 0.87, 0.11, face),
    disk(x, y, z + 0.163, r * 0.69, 0.06, teeth ? dark : rubyDeep),
  ]
  for (let i = 0; i < (teeth ? 6 : 4); i++) {
    const a = (PI * i) / (teeth ? 6 : 4)
    out.push(bar(x, y, z + 0.21, r * 1.52, r * 0.115, 0.05, teeth ? brass : ivory, a))
    if (teeth)
      for (let sign of flip)
        out.push(
          bar(
            x + r * 0.99 * sign * Math.cos(a),
            y + r * 0.99 * sign * Math.sin(a),
            z + 0.056,
            r * 0.32,
            r * 0.25,
            0.17,
            face,
            a,
          ),
        )
  }
  out.push(disk(x, y, z + 0.22, r * 0.35, 0.12, coal), disk(x, y, z + 0.285, r * 0.235, 0.12, brass))
  return out
}
function grille(x, y, z, w, h, count = 4) {
  const arr = [box(x, y, z, w, h, 0.07, coal)]
  for (let i = 0; i < count; i++)
    arr.push(box(x, y + h * ((i + 0.5) / count - 0.5), z + 0.05, w * 0.86, (h * 0.33) / count, 0.07, brass))
  return arr
}
function steam(x, y, z, scale) {
  return [
    [0, 0, 0.52],
    [-0.14, 0.48, 0.71],
    [-0.52, 0.92, 0.85],
    [-1.12, 1.2, 1],
    [-1.88, 1.26, 0.62],
  ].map(([a, b, r], i) =>
    orb(
      x + a * scale,
      y + b * scale,
      z + 0.12 * Math.sin(i),
      r * scale,
      r * 0.86 * scale,
      r * 0.88 * scale,
      i % 2 ? '#f1d8c4' : '#fff5e4',
    ),
  )
}

function automaton(b) {
  const put = kit(b)
  for (const s of flip) {
    const x = 1.19 * s,
      z = s * 0.48
    put(x, 0, z, 1.83, 0.28, 2.48, coal)
    put(x, 0.28, z, 1.8, 0.56, 2.44, sea, [
      box(0, -0.06, 1.24, 1.52, 0.19, 0.12, brass),
      ...studs(0.68, 0.18, 1.22),
    ])
    put(x, 0.84, z, 1.64, 0.19, 2.18, lagoon)
    put(x, 1.03, z, 1.08, 0.25, 1.08, iron, [], copperPost)
    put(x, 1.28, z, 0.93, 0.55, 0.93, brass, [post(0, 0.05, 0, 1.03, 0.12, dark)], copperPost)
    put(x, 1.83, z, 1.29, 0.67, 1.34, jade, [
      ...rim(0, 0, 0.68, 0.36),
      box(0.66 * s, 0, 0, 0.11, 0.49, 0.8, sea),
    ])
    // Side stacks support each gauntlet independently.
    const end = 3.62 * s
    for (let i = 0; i < 3; i++) {
      put(end, i * 0.65, 0, 1.28, 0.65, 1.34, i == 1 ? ochre : dark, [
        box(0, -0.21, 0.682, 1.27, 0.09, 0.075, copper),
        box(0, 0.21, 0.682, 1.27, 0.09, 0.075, copper),
        bar(0, 0, 0.7, 0.93, 0.12, 0.07, sand, 0.42 * s),
      ])
    }
    put(end, 1.95, 0, 1.52, 0.2, 1.6, iron)
    for (let k = -1; k <= 1; k++)
      put(end + k * 0.47, 2.15, 0.06, 0.454, 0.67, 1.45, brass, [
        box(0, -0.1, 0.73, 0.44, 0.082, 0.095, ochre),
        disk(0, 0.135, 0.748, 0.082, 0.08, ivory),
      ])
    put(end, 2.82, 0, 1.57, 0.26, 1.62, sea)
    put(end, 3.08, 0, 1.31, 0.65, 1.31, coal, [post(0, 0, 0, 1.39, 0.15, brass)], round)
    put(end, 3.73, 0, 1.42, 0.26, 1.43, copper)
    put(end, 3.99, 0, 1.95, 1.61, 2.15, s < 0 ? jade : lagoon, [
      ...wheel(0, 0, 1.09, 0.58, brass, true),
      box(s * 0.99, 0, 0, 0.09, 0.81, 1.87, sea),
      box(s * 1.04, 0, 0, 0.075, 0.21, 1.76, ivory),
      box(0, 0, -1.09, 1.62, 0.77, 0.09, coal),
      box(-1.25 * s, 0.1, 0, 0.61, 0.87, 1.15, coal),
      box(-1.25 * s, 0.1, 0.57, 0.27, 0.81, 0.087, brass),
    ])
    put(end, 5.6, 0, 1.93, 0.21, 2.15, sea)
    put(end, 5.81, 0, 0.96, 0.75, 1.12, ruby, [], pop)
    put(end, 6.56, 0, 0.99, 0.12, 1.21, brass)
  }
  put(0, 2.5, 0, 3.83, 0.31, 2.52, coal, [box(0, 0, 1.28, 2.48, 0.13, 0.075, gold)])
  for (let i = -2; i <= 2; i++)
    put(i * 0.74, 2.81, 0, 0.725, 0.55, 2.16, iron, grille(0, 0, 1.09, 0.58, 0.48, 3))
  put(0, 3.36, 0, 4.17, 0.23, 2.58, brass)
  for (let i = -1; i <= 1; i++) {
    const x = 1.38 * i
    put(
      x,
      3.59,
      0,
      1.37,
      1.63,
      2.39,
      i === 0 ? ruby : jade,
      i === 0
        ? []
        : [
            ...rim(0, 0.24, 1.22, 0.38),
            ...grille(0, -0.42, 1.21, 0.98, 0.39, 3),
            ...studs(0.55, 0.68, 1.2),
            box(0, 0, -1.2, 0.84, 1.38, 0.12, sea),
          ],
      i === 0 ? pop : {},
    )
  }
  put(0, 5.22, 0, 4.19, 0.29, 2.59, sea, [box(0, 0, 1.34, 3.9, 0.16, 0.1, lagoon)])
  put(0, 5.51, 0, 2.09, 0.37, 1.82, brass, [], round)
  put(0, 5.88, 0, 3.19, 0.45, 2.21, jade, [
    ...grille(0, 0, 1.14, 1.62, 0.3, 1),
    ...studs(1.31, 0.115, 1.12),
  ])
  for (let s of flip) {
    put(0.81 * s, 6.33, 0, 1.61, 1.38, 2.3, sea, [
      disk(-0.083 * s, 0, 1.19, 0.68, 0.22, coal),
      disk(-0.083 * s, 0, 1.3, 0.56, 0.13, brass),
      disk(-0.083 * s, 0, 1.38, 0.43, 0.129, ivory),
      disk(-0.15 * s, -0.03, 1.48, 0.28, 0.105, coal),
      disk(-0.15 * s - 0.069, 0.069, 1.56, 0.094, 0.053, ivory),
      box(0, 0, -1.16, 1.35, 1.05, 0.13, jade),
      box(0.86 * s, 0, 0, 0.37, 1.11, 1.51, brass),
      box(1.08 * s, 0, 0, 0.24, 0.8, 1.11, copper),
    ])
  }
  put(0, 7.71, 0, 3.65, 0.22, 2.61, brass, [box(0, -0.065, 1.36, 3.22, 0.22, 0.13, ochre)])
  put(0, 7.93, 0, 2.95, 0.36, 2.14, jade)
  put(0, 8.29, 0, 0.88, 0.22, 0.88, iron, [orb(0, 0.18, 0, 0.43, 0.45, 0.43, ruby)], round)
}

function clockFace() {
  const dial = [
    disk(0, 0, 1.38, 1.84, 0.26, coal),
    disk(0, 0, 1.51, 1.73, 0.18, brass),
    disk(0, 0, 1.6, 1.55, 0.14, ivory),
  ]
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6
    dial.push(
      bar(
        1.27 * Math.sin(a),
        1.27 * Math.cos(a),
        1.7,
        i % 3 ? 0.075 : 0.135,
        i % 3 ? 0.205 : 0.322,
        0.08,
        i % 3 ? iron : dark,
        -a,
      ),
    )
  }
  for (let [a, l, c] of [
    [1.07, 1.04, coal],
    [-1.08, 1.33, rubyDeep],
  ]) {
    dial.push(bar(-Math.sin(a) * l * 0.41, Math.cos(a) * l * 0.41, 1.78, 0.132, l, 0.086, c, a))
  }
  dial.push(disk(0, 0, 1.85, 0.19, 0.12, coal), disk(0, 0, 1.93, 0.104, 0.07, brass))
  return dial.map(([u, v, w, h, d, l, c, o]) =>
    box(u * 0.868, v * 0.868 - 0.21, w, h * 0.868, d * 0.868, l * 0.868, c, o),
  )
}
function clockwork(b) {
  const put = kit(b),
    x = -0.65
  for (const side of flip) {
    const a = side < 0 ? -4.15 : 3.39
    put(a, 0, 0, side < 0 ? 2.06 : 3.34, 0.36, 2.8, coal)
    for (let k = -1; k <= 1; k++) {
      const w = side < 0 ? 0.64 : 1
      put(
        a + k * w,
        0.36,
        0,
        w - 0.015,
        0.77,
        2.53,
        k === 0 ? ruby : copper,
        k === 0 ? [] : studs(w * 0.34, 0.257, 1.28),
        k === 0 ? pop : {},
      )
    }
    put(a, 1.13, 0, side < 0 ? 2.14 : 3.45, 0.26, 2.77, brass)
    if (side < 0) {
      for (let s of flip) put(a + s * 0.53, 1.39, 0, 0.99, 1.19, 2.21, sea, [...rim(0, 0, 1.128, 0.35)])
      put(a, 2.58, 0, 2.38, 0.84, 2.48, jade, [], roof)
      put(a - 0.11, 3.42, 0, 0.63, 1.12, 0.67, dark, [box(0, 0.15, 0, 0.72, 0.13, 0.75, brass)])
      put(a - 0.11, 4.54, 0, 0.82, 0.22, 0.79, copper)
    } else {
      for (const s of flip)
        put(a + s * 1.18, 1.39, -0.23, 0.52, 2.82, 1.57, sea, [box(0, 0, 0.82, 0.27, 2.51, 0.15, lagoon)])
      put(a, 1.39, -0.36, 1.73, 1.51, 1.54, iron, [...wheel(-0.15, 0.56, 1.32, 1.16, brass, true)])
      put(a, 2.9, -0.36, 1.73, 1.31, 1.54, sea, [...wheel(0.645, 0.39, 1.39, 0.59, copper, true)])
      put(a, 4.21, -0.24, 3.23, 0.25, 2.23, dark)
      for (const s of flip) put(a + s * 1.38, 4.46, -0.24, 0.31, 0.46, 1.94, copper)
      put(a, 4.46, -0.24, 1.97, 0.36, 1.6, jade, [box(0, 0, 0.83, 1.62, 0.12, 0.06, gold)])
      put(a, 4.82, -0.24, 1.26, 0.88, 1.26, sea, [...grille(0, 0, 0.66, 0.86, 0.53, 3)])
      put(a, 5.7, -0.24, 1.63, 1.02, 1.61, jade, [], { shape: 'pyramid' })
      put(a, 6.72, -0.24, 0.28, 0.31, 0.28, brass, [], round)
    }
  }
  put(x, 0, 0, 4.62, 0.33, 3.55, dark)
  put(x, 0.33, 0, 4.3, 0.27, 3.32, copper)
  for (let s of flip) {
    put(x + 1.55 * s, 0.6, 0, 0.89, 0.36, 3.05, ochre)
    for (let n = 0; n < 3; n++)
      put(x + 1.55 * s, 0.96 + n * 0.763, 0, 0.79, 0.76, 2.97, n % 2 ? sea : jade, [
        box(0, 0, 1.51, 0.37, 0.62, 0.09, brass),
      ])
    put(x + 1.55 * s, 3.25, 0, 0.93, 0.32, 3.07, ochre)
  }
  put(x, 0.6, -0.49, 2.09, 2.97, 1.86, coal, [
    box(0, 0.47, 1, 0.118, 2.06, 0.12, brass),
    disk(0, -0.48, 1.07, 0.62, 0.21, ochre),
    disk(0, -0.48, 1.21, 0.49, 0.19, brass),
    disk(0, -0.48, 1.32, 0.33, 0.09, gold),
    ...flip.map((s) => box(0.83 * s, 0, 0.96, 0.074, 2.85, 0.08, copper)),
  ])
  for (let i = 0; i < 3; i++)
    put(x, i * 0.18, 2.42 - i * 0.086, 2.35 - i * 0.23, 0.18, 1.26 - i * 0.24, ochre)
  for (let s of flip) {
    const y = x + s * 1.61
    put(y, 0, 2.44, 0.59, 0.27, 0.64, dark)
    put(y, 0.27, 2.44, 0.32, 0.58, 0.32, brass, [], round)
    put(y, 0.85, 2.44, 0.44, 0.37, 0.44, windowBlue, [post(0, 0.19, 0, 0.49, 0.09, iron)], {
      kind: 'glass',
    })
  }
  put(x, 3.57, 0, 4.35, 0.21, 3.2, brass)
  put(x, 3.78, 0, 3.51, 2.79, 2.63, sea, [
    ...clockFace(),
    ...wheel(0, 0, 1.38, 1.2, brass, true).map(([u, v, w, ...r]) => [u, v, -w, ...r]),
  ])
  for (let s of flip) for (let v of flip) put(x + 1.921 * s, 3.78, 0.99 * v, 0.3, 2.79, 0.59, copper)
  put(x, 6.57, 0, 4.54, 0.28, 3.39, brass)
  put(x, 6.85, 0, 4.24, 0.87, 3.24, jade, [], { shape: 'pyramid' })
  put(x, 7.72, 0, 1.7, 0.53, 1.45, sea, [
    box(0, -0.385, 0, 1.59, 0.348, 1.36, jade),
    box(0, -0.301, 0, 1.79, 0.129, 1.49, brass),
    ...grille(0, 0, 0.78, 1.31, 0.45, 2),
  ])
  put(x, 8.25, 0, 1.99, 0.4, 1.76, lagoon, [orb(0, 0.31, 0, 0.33, 0.33, 0.33, gold)], { shape: 'pyramid' })
}
function locomotive(b) {
  const put = kit(b)
  for (let i = -6; i <= 6; i++) put(i * 0.84, 0, 0, 0.61, 0.19, 3.96, dark)
  for (let s of flip) {
    for (let i = -1; i <= 1; i++) put(i * 3.58, 0.19, 1.3 * s, 3.57, 0.17, 0.29, iron)
    for (const [a, r] of [
      [-3.22, 0.92],
      [-1.16, 0.92],
      [0.9, 0.92],
      [2.65, 0.69],
      [4.02, 0.6],
    ]) {
      put(a, 0.36, s * 1.27, 1.04, 1.61, 0.53, coal, [
        ...wheel(0, 0, 0.29, r, ruby).map(([x, y, z, w, h, d, c, k]) => [x, y, z * s, w, h, d, c, k]),
      ])
    }
  }
  put(-0.19, 1.97, 0, 9.7, 0.25, 3.55, rubyDeep, [
    box(-1.03, -0.64, 1.94, 4.43, 0.13, 0.1, brass),
    box(-1.03, -0.64, -1.94, 4.47, 0.13, 0.1, brass),
  ])
  for (let i = 0; i < 5; i++) put(-4.005 + i * 1.9, 2.22, 0, 1.89, 0.24, 3.35, brass)
  // Louvered driver's cab and brass signal bell.
  for (let i = 0; i < 3; i++)
    put(
      -4.28 + 1.04 * i,
      2.46,
      0,
      1.03,
      1.17,
      3.1,
      i === 1 ? ruby : jade,
      i === 1 ? [] : [...studs(0.36, 0.43, 1.56), box(0, 0, 1.56, 0.52, 0.71, 0.08, sea)],
      i === 1 ? pop : {},
    )
  put(-3.24, 3.63, 0, 3.176, 0.23, 3.25, sea)
  for (let s of flip) {
    for (let x of [-4.59, -3.23, -1.89]) put(x, 3.86, s * 1.42, 0.24, 1.68, 0.24, brass)
    for (let x of [-3.9, -2.54])
      put(
        x,
        3.86,
        s * 1.42,
        1.04,
        1.68,
        0.15,
        windowBlue,
        [box(0, 0.46, 0.09 * s, 1.04, 0.089, 0.07, ivory)],
        { kind: 'glass' },
      )
  }
  put(-3.24, 5.54, 0, 3.69, 0.22, 3.56, rubyDeep)
  put(-3.24, 5.76, 0, 3.73, 0.58, 3.68, ruby, [], roof)
  for (let i = 0; i < 5; i++) {
    const x = -1.05 + i * 1.18
    // Separate boiler rings give a layered break when hit from either end.
    const tr = [
      box(0, 0.04, 0, 2.53, 1.16, 2.53, sea, { shape: 'cylinder', rz: quarter }),
      box(-0.5, 0.04, 0, 2.59, 0.12, 2.59, brass, { shape: 'cylinder', rz: quarter }),
      box(0, -0.53, 1.26, 1.22, 0.13, 0.13, copper),
      box(0, -0.53, -1.26, 1.22, 0.13, 0.13, copper),
    ]
    if (i === 4)
      for (const [x1, r, c] of [
        [0.58, 1.3, brass],
        [0.68, 1.13, coal],
        [0.81, 0.8, ruby],
        [0.89, 0.59, ivory],
      ])
        tr.push(box(x1, 0.04, 0, r * 2, 0.145, r * 2, c, { shape: 'cylinder', rz: quarter }))
    if (i === 2) tr.push(...rim(0, 0.34, 1.28, 0.4))
    put(x, 2.46, 0, 1.16, 2.49, 1.66, sea, tr)
  }
  put(-0.78, 4.95, 0, 0.96, 0.63, 0.96, ochre, [orb(0, 0.32, 0, 1, 0.52, 1, brass)], round)
  put(0.86, 4.95, 0, 1.14, 0.81, 1.17, ruby, [], pop)
  put(0.86, 5.76, 0, 1.28, 0.16, 1.31, brass)
  put(2.95, 4.95, 0, 1.44, 0.26, 1.44, brass, [], round)
  put(2.95, 5.21, 0, 0.88, 0.81, 0.88, iron, [post(0, 0.09, 0, 0.95, 0.15, ruby)], round)
  put(2.95, 6.02, 0, 1.26, 0.33, 1.26, coal, [], round)
  put(
    2.95,
    6.35,
    0,
    1.55,
    0.4,
    1.55,
    rubyDeep,
    [post(0, 0.23, 0, 1.7, 0.13, brass), post(0, 0.31, 0, 1.36, 0.05, coal), ...steam(0, 0.55, 0, 0.92)],
    round,
  )
}

function zeppelin(b) {
  const put = kit(b)
  // The mooring cradle doubles as a pair of port workshops.
  for (let x of [-2.64, 0, 2.64]) {
    put(x, 0, 0, 2.21, 0.31, 3.02, iron)
    for (let side of flip) {
      const z = side * 0.93
      put(x, 0.31, z, 1.76, 0.22, 0.91, ochre)
      put(
        x,
        0.53,
        z,
        1.27,
        0.95,
        0.81,
        x === 0 ? ruby : jade,
        x === 0 ? [] : [box(0, 0, side * 0.42, 0.84, 0.59, 0.11, sea)],
        x === 0 ? pop : {},
      )
      put(x, 1.48, z, 1.48, 0.22, 1.03, brass)
    }
    put(x, 1.7, 0, 1.63, 0.25, 2.92, dark)
  }
  put(0, 1.95, 0, 7.15, 0.25, 2.75, copper)
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.07
    put(x, 2.2, 0, 1.06, 0.66, 2.65, i % 2 ? ochre : dark, [...studs(0.33, 0.21, 1.34)])
  }
  put(0, 2.86, 0, 8.14, 0.25, 2.92, brass, [box(0, 0, 1.52, 7.73, 0.12, 0.09, ivory)])
  for (let i = -2; i <= 2; i++) {
    const x = i * 1.12
    put(x, 3.11, 0, 1.11, 0.91, 2.33, i === 0 ? sea : jade, [...rim(0, 0, 1.2, 0.388)])
  }
  for (let side of flip) {
    put(3.31 * side, 3.11, 0, 0.41, 0.91, 0.42, brass, [
      disk(0, 0, 1.21, 0.44, 0.32, dark),
      ...Array.from({ length: 3 }, (_, k) =>
        bar(0, 0, 1.48, 1.84, 0.17, 0.11, ivory, (k * PI) / 3 + side * 0.28),
      ),
      disk(0, 0, 1.56, 0.207, 0.17, ruby),
    ])
    for (let x of [-3.79, -2.97, 2.97, 3.79]) put(x, 3.11, side * 1.19, 0.14, 0.5, 0.14, dark)
    for (let x of [-3.38, 3.38]) put(x, 3.61, side * 1.19, 1.07, 0.09, 0.14, copper)
  }
  put(0, 4.02, 0, 9.14, 0.23, 2.48, sea)
  // The airship splits into nine independent hoop sections with curved fabric
  // outside the collision frame. Its fan and tailfins ride the aft hoop.
  const rs = [0.89, 1.39, 1.72, 1.95, 2.08, 2.08, 1.9, 1.55, 1.06]
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 1.06,
      r = rs[i]
    const color = [copper, ivory, lagoon, ivory, ruby, ivory, lagoon, ivory, brass][i]
    const cap = [
      orb(0, 0.02, 0, i === 0 || i === 8 ? 1.96 : 2.03, r * 2, r * 2, color),
      box(0, 0.02, 0, r * 2 + 0.04, 0.11, r * 2 + 0.04, brass, { shape: 'cylinder', rz: quarter }),
    ]
    for (const side of flip) cap.push(box(0, 0.02, side * (r - 0.018), 1.14, 0.115, 0.118, dark))
    if (i === 4)
      cap.push(
        disk(0, 0.02, r + 0.018, 0.61, 0.12, sea),
        disk(0, 0.02, r + 0.083, 0.43, 0.1, brass),
        bar(0, 0.02, r + 0.16, 0.47, 0.47, 0.095, ivory, 0.785),
      )
    if (i === 0) {
      cap.push(
        bar(-0.13, 0.78, 0, 1.05, 1.69, 0.26, ruby, 0.44),
        bar(-0.13, -0.69, 0, 1.05, 1.51, 0.26, ruby, -0.48),
        box(0, 0, 0, 1.56, 0.22, 3.84, ruby),
        box(0, 0, 1.77, 1.48, 0.22, 0.14, brass),
      )
    }
    if (i === 8)
      cap.push(
        box(0.93, 0, 0, 0.49, 0.19, 0.49, brass, { shape: 'cylinder', rz: quarter }),
        orb(1.09, 0, 0, 0.32, 0.32, 0.32, ruby),
      )
    const h = r * 1.24
    const y = 6.25 - h / 2
    if (i === 0 || i === 8) {
      // Fold in vertical undercarriage framing to the end segments.
      put(x, 4.25, 0, 0.95, y - 4.25, 0.68, copper, [
        box(0.29 * Math.sign(x), 0, 0, 0.31, y - 4.25, 0.81, brass),
      ])
    } else put(x, 4.25, 0, 0.83, y - 4.25, 0.66, ochre)
    put(x, y, 0, 1.04, h, h * 0.84, color, cap)
  }
}

function pennantLine(x1, y1, x2, y2, z, n) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const tr = [bar((x1 + x2) / 2, (y1 + y2) / 2, z, Math.hypot(x2 - x1, y2 - y1), 0.052, 0.065, dark, a)]
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n
    tr.push(
      box(
        x1 + (x2 - x1) * t,
        y1 + (y2 - y1) * t - 0.168,
        z,
        0.31,
        0.34,
        0.063,
        [ruby, brass, lagoon, berry][i % 4],
        { shape: 'roof', rz: PI + a },
      ),
    )
  }
  return tr
}
function balloon(b) {
  const put = kit(b)
  function envelope(x, z, k, pattern) {
    const set = (u, v, w, h, d, color, trim = [], attrs = {}) => {
      const local = trim.map(([a, b, c, i, j, l, col, o]) =>
        box(a * k, b * k, c * k, i * k, j * k, l * k, col, o),
      )
      put(x + u * k, v * k, z, w * k, h * k, d * k, color, local, attrs)
    }
    set(0, 0, 1.96, 0.29, 1.71, dark)
    for (let j = -1; j <= 1; j++) {
      const core = j === 0 && k === 1
      set(
        0.61 * j,
        0.29,
        0.6,
        0.85,
        1.6,
        core ? ruby : ochre,
        core ? [] : [...studs(0.2, 0.27, 0.82)],
        core ? pop : {},
      )
    }
    set(0, 1.14, 2.05, 0.21, 1.93, dark, [box(0, 0, 0.984, 1.76, 0.117, 0.09, gold)])
    for (let sx of flip)
      for (let sz of flip)
        put(
          x + sx * 0.79 * k,
          1.35 * k,
          z + sz * 0.72 * k,
          0.145 * k,
          0.99 * k,
          0.145 * k,
          brass,
          [],
          round,
        )
    set(0, 1.35, 0.75, 0.99, 0.72, copper, [orb(0, 0.27, 0, 0.55, 0.94, 0.55, sun)])
    set(0, 2.34, 2.26, 0.24, 2.1, iron)
    set(0, 2.58, 2.64, 0.26, 2.65, brass, [], round)
    set(0, 2.84, 3.39, 0.42, 3.39, pattern[0], [], round)
    set(0, 3.26, 3.96, 0.38, 3.96, pattern[1], [], round)
    // Eight equal gores make a scalloped silhouette and split at the seams.
    for (let i = 0; i < 8; i++) {
      const a = (PI * i) / 4,
        s = Math.sin(a),
        c = Math.cos(a)
      const tx = 1.37 * s,
        tz = 1.37 * c
      const tr = [
        orb(0.075 * s, 0, 0.075 * c, 2.59, 4.33, 2.59, pattern[i % 4]),
        box(1.33 * s, -0.42, 1.33 * c, 0.52, 0.52, 0.067, gold, { ry: a, rz: 0.785 }),
        box(1.38 * s, -0.42, 1.38 * c, 0.26, 0.26, 0.082, pattern[(i + 2) % 4], { ry: a, rz: 0.785 }),
      ]
      for (let j = 0; j < 3; j++) {
        const t = a + (j - 1) * 0.256
        const py = -0.41 + (j === 1 ? 0 : 0.14)
        tr.push(orb(2.655 * Math.sin(t) - tx, py, 2.655 * Math.cos(t) - tz, 0.134, 0.134, 0.134, ivory))
      }
      put(
        x + tx * k,
        3.64 * k,
        z + tz * k,
        0.77 * k,
        3.38 * k,
        0.77 * k,
        pattern[i % 4],
        tr.map(([a, b, c, i, j, l, col, o]) => box(a * k, b * k, c * k, i * k, j * k, l * k, col, o)),
      )
    }
    set(0, 3.64, 1.1, 3.6, 1.1, pattern[0], [], round)
    set(0, 7.24, 1.12, 0.3, 1.12, brass, [], round)
    set(0, 7.54, 0.093, 0.97, 0.097, dark, [
      box(0.46, 0.21, 0, 0.85, 0.43, 0.07, pattern[0]),
      box(0.46, 0.21, 0.047, 0.53, 0.09, 0.04, gold),
    ])
  }
  envelope(-1.95, 0, 1, [ruby, ivory, lagoon, brass])
  envelope(3.22, -0.6, 0.699, [lapis, gold, berry, cream])
  for (let side of flip) {
    const x = side * 1.34 + 1.45
    put(x, 0, 2.2, 1.58, 0.81, 0.94, ochre, [
      box(0, 0, 0.5, 1.56, 0.14, 0.078, dark),
      ...studs(0.66, 0.29, 0.48),
    ])
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++)
        put(x + (i - 1) * 0.45, 0.81, 2.01 + j * 0.43, 0.405, 0.401, 0.405, side > 0 ? ruby : sun, [], {
          shape: 'ball',
        })
  }
  put(1.45, 0, 2.16, 0.89, 1.62, 0.79, jade, [
    ...rim(0, -0.19, 0.415, 0.278),
    box(0, -0.605, 0.401, 0.814, 0.107, 0.095, brass),
    ...pennantLine(-2.51, 0.51, 2.54, 1.23, 0.45, 12),
    box(2.54, 0.53, 0.45, 0.084, 1.47, 0.084, dark),
    box(-2.51, 0.16, 0.45, 0.084, 0.73, 0.084, dark),
  ])
}

// Painted sandstone architecture, palm fronds and domed rooftops.
function palms(put, x, floor, z, k = 1) {
  for (let i = 0; i < 4; i++)
    put(
      x,
      floor + i * 0.57 * k,
      z,
      0.41 * k,
      0.57 * k,
      0.41 * k,
      i % 2 ? dark : ochre,
      [post(0, -0.205 * k, 0, 0.48 * k, 0.091 * k, ochre)],
      round,
    )
  const tr = []
  for (let i = 0; i < 7; i++) {
    const a = (i * 2 * PI) / 7,
      dx = Math.sin(a),
      dz = Math.cos(a)
    tr.push(
      box(dx * 0.46 * k, 0.18 * k, dz * 0.46 * k, 0.42 * k, 0.17 * k, 1.14 * k, i % 2 ? leaf : pine, {
        ry: a,
        rx: -0.37,
      }),
      box(
        dx * 1.03 * k,
        0.067 * k,
        dz * 1.03 * k,
        0.33 * k,
        0.141 * k,
        0.74 * k,
        i % 2 ? '#9ec74b' : '#52a259',
        { ry: a, rx: 0.92 },
      ),
    )
  }
  tr.push(
    orb(0.13 * k, -0.12 * k, 0.27 * k, 0.32 * k, 0.36 * k, 0.32 * k, dark),
    orb(-0.14 * k, -0.2 * k, 0.32 * k, 0.32 * k, 0.34 * k, 0.32 * k, ochre),
  )
  put(x, floor + 2.28 * k, z, 0.62 * k, 0.38 * k, 0.64 * k, pine, tr, round)
}
function lancet(x, y, z, w, h, frame = cream, glass = indigo) {
  const r = w * 0.5,
    cy = y + h / 2 - r
  return [
    disk(x, cy, z, r, 0.113, frame),
    box(x, y - r * 0.5, z, w, h - r, 0.114, frame),
    disk(x, cy, z + 0.069, 0.76 * r, 0.1, glass),
    box(x, y - r * 0.5, z + 0.07, 0.76 * w, h - r - 0.022, 0.101, glass),
    box(x, y - r * 0.38, z + 0.13, w * 0.066, h - r * 0.61, 0.075, brass),
  ]
}
function palace(b) {
  const put = kit(b)
  function dome(x, y, z, k, col) {
    put(x, y, z, 2.72 * k, 0.19 * k, 2.72 * k, brass, [], round)
    put(x, y + 0.19 * k, z, 2.51 * k, 0.35 * k, 2.51 * k, ivory, [], round)
    const tr = [orb(0, -0.14 * k, 0, 2.65 * k, 1.74 * k, 2.65 * k, col)]
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6
      tr.push(
        box(
          1.297 * k * Math.sin(a),
          -0.01 * k,
          1.298 * k * Math.cos(a),
          0.14 * k,
          0.14 * k,
          0.068 * k,
          gold,
          { ry: a, rz: 0.785 },
        ),
      )
    }
    put(x, y + 0.54 * k, z, 2.19 * k, 0.86 * k, 2.19 * k, col, tr, round)
    put(x, y + 1.4 * k, z, 1.56 * k, 0.55 * k, 1.56 * k, col, [], { shape: 'cone' })
    put(
      x,
      y + 1.95 * k,
      z,
      0.23 * k,
      0.42 * k,
      0.23 * k,
      brass,
      [orb(0, 0.24 * k, 0, 0.33 * k, 0.33 * k, 0.33 * k, gold)],
      round,
    )
  }
  put(0, 0, 0, 8.8, 0.31, 4.25, redrock)
  put(0, 0.31, 0, 8.46, 0.28, 3.94, rose)
  for (let s of flip) {
    const x = 3.13 * s
    for (let i = 0; i < 3; i++)
      put(
        x + (i - 1) * 0.71,
        0.59,
        0,
        0.7,
        0.83,
        3.71,
        i === 1 ? ruby : sand,
        i === 1 ? [] : [...studs(0.18, 0.24, 1.88)],
        i === 1 ? pop : {},
      )
    put(x, 1.42, 0, 2.12, 0.22, 3.8, cream)
    put(x, 1.64, 0, 2.09, 1.55, 3.59, sand, [
      ...lancet(-0.48, 0, 1.82, 0.67, 1.18),
      ...lancet(0.48, 0, 1.82, 0.67, 1.18),
      ...flip.map((z) => box(1.08 * s, 0, z * 0.85, 0.16, 1, 0.71, indigo)),
    ])
    put(x, 3.19, 0, 2.21, 0.29, 3.83, jade)
    dome(x, 3.48, 0.81, 0.66, lagoon)
    // Tall minaret on its own rear plinth.
    put(x, 3.48, -1.02, 1.13, 1.48, 1.23, cream, [...lancet(0, 0, 0.625, 0.62, 1.02, ochre)])
    put(x, 4.96, -1.02, 1.44, 0.28, 1.39, rubyDeep)
    put(x, 5.24, -1.02, 1.03, 1.24, 1.03, ivory, [...lancet(0, 0.021, 0.54, 0.63, 0.99, brass, sea)])
    put(x, 6.48, -1.02, 1.25, 0.27, 1.25, brass)
    put(x, 6.75, -1.02, 1.34, 0.89, 1.34, jade, [], { shape: 'pyramid' })
    put(x, 7.64, -1.02, 0.198, 0.4, 0.19, gold, [], round)
    for (let v of flip) put(x + v * 0.996, 3.48, 1.796, 0.158, 0.4, 0.173, cream)
    for (let dz of [-0.68, 0.62])
      put(x + 1.64 * s, 0, dz, 0.65, 0.68, 1.17, rose, [box(s * 0.35, 0, 0, 0.103, 0.24, 0.86, cream)])
  }
  put(0, 0.59, -0.56, 3.89, 2.82, 2.59, rose, [
    ...lancet(0, 0.05, 1.33, 2.1, 2.59, brass, dark),
    disk(0, -0.39, 1.54, 0.22, 0.076, brass),
  ])
  for (let s of flip) {
    put(1.56 * s, 0.59, 1.42, 0.84, 0.28, 0.91, ivory)
    put(
      1.56 * s,
      0.87,
      1.42,
      0.58,
      2.16,
      0.58,
      cream,
      [post(0, -0.56, 0, 0.69, 0.12, brass), post(0, 0.68, 0, 0.69, 0.15, brass)],
      round,
    )
    put(1.56 * s, 3.03, 1.42, 0.88, 0.38, 0.91, ivory)
  }
  put(0, 3.41, 0, 4.02, 0.37, 3.97, cream, [box(0, 0, 2.01, 3.86, 0.152, 0.134, gold)])
  for (let i = -1; i <= 1; i++) {
    put(i * 1.24, 3.78, 0, 1.21, 1.49, 3.34, sand, [
      ...lancet(0, 0, 1.69, 0.94, 1.28, ivory, i ? sea : lapis),
    ])
  }
  put(0, 5.27, 0, 4.01, 0.25, 3.58, jade, [
    ...Array.from({ length: 11 }, (_, i) =>
      bar((i - 5) * 0.35, 0, 1.81, 0.147, 0.147, 0.072, ivory, 0.785),
    ),
  ])
  dome(0, 5.52, 0, 1.225, lapis)
  for (let i = 0; i < 3; i++)
    put(0, 0.196 * i, 2.69 - i * 0.106, 2.58 - i * 0.15, 0.196, 0.89 - i * 0.22, i === 1 ? sand : cream)
  for (let s of flip) palms(put, s * 4.27, 0, 2.49, s < 0 ? 0.81 : 0.68)
}
function cactus(put, x, y, z, k) {
  put(
    x,
    y,
    z,
    0.66 * k,
    1.38 * k,
    0.66 * k,
    pine,
    [post(0.14 * k, 0, 0.258 * k, 0.13 * k, 1.27 * k, leaf)],
    round,
  )
  const arms = []
  for (let s of flip) {
    arms.push(
      box(0.53 * s * k, 0.11 * s * k, 0, 0.74 * k, 0.36 * k, 0.37 * k, leaf),
      post(0.86 * s * k, (0.43 + 0.12 * s) * k, 0, 0.41 * k, 1.07 * k, pine),
      orb(0.86 * s * k, (0.97 + 0.12 * s) * k, 0, 0.41 * k, 0.32 * k, 0.41 * k, leaf),
    )
  }
  put(x, y + 1.38 * k, z, 0.67 * k, 0.61 * k, 0.67 * k, pine, arms, round)
  put(
    x,
    y + 1.99 * k,
    z,
    0.59 * k,
    0.92 * k,
    0.59 * k,
    leaf,
    [
      orb(0, 0.44 * k, 0, 0.57 * k, 0.53 * k, 0.57 * k, leaf),
      orb(0.11 * k, 0.69 * k, 0.09 * k, 0.34 * k, 0.36 * k, 0.31 * k, berry),
    ],
    round,
  )
}
function cantina(b) {
  const put = kit(b),
    x = 0.76
  const timber = '#a74f30'
  // Water-pumping windmill made from a fan of tapered brass paddles.
  const wx = -3.72
  put(wx, 0, 0.15, 2.29, 0.34, 2.39, dark)
  for (let s of flip) {
    put(wx + 0.78 * s, 0.34, 0, 0.39, 2.52, 1.46, ochre, [
      bar(-0.61 * s, 0, 0.69, 2.45, 0.145, 0.12, dark, 1.1 * s),
    ])
  }
  put(wx, 2.86, 0.03, 2.33, 0.27, 1.99, timber)
  put(wx, 3.13, 0, 0.97, 1.94, 0.99, ochre, [box(0, 0, 0.52, 0.48, 1.77, 0.15, dark)])
  put(wx, 5.07, 0, 1.43, 0.34, 1.37, copper)
  const fan = [disk(0, 0, 0.86, 0.43, 0.23, dark), disk(0, 0, 1.06, 0.26, 0.28, gold)]
  for (let i = 0; i < 10; i++) {
    const r = (i * PI) / 5 + 0.22
    fan.push(
      bar(Math.cos(r) * 1, Math.sin(r) * 1, 0.78, 1.79, 0.082, 0.084, coal, r),
      bar(Math.cos(r) * 1.49, Math.sin(r) * 1.49, 0.82, 0.91, 0.386, 0.14, i % 2 ? ruby : cream, r + 0.11),
    )
  }
  put(wx, 5.41, 0, 1.09, 0.86, 1.26, iron, fan)
  put(wx, 6.27, 0, 1.41, 0.6, 1.47, ruby, [], roof)
  put(wx, 0.34, 0.05, 0.98, 1.07, 0.93, ruby, [], pop)
  // Red rock formations frame the inn from behind.
  for (let [a, z, k] of [
    [4.52, -1.63, 1.16],
    [4.42, -0.23, 0.88],
    [-4.42, -1.78, 0.65],
    [-2.88, -1.91, 1.29],
  ]) {
    for (let i = 0; i < 5; i++) {
      const w = 1.43 - i * 0.123
      put(a, i * 1.04 * k, z, w, 1.04 * k, 1.29 - i * 0.085, [redrock, rose, redrock, rose, ochre][i])
    }
  }
  put(x, 0, 0, 5.72, 0.33, 4.61, dark)
  for (let i = -2; i <= 2; i++)
    put(
      x + i * 1.07,
      0.33,
      -0.35,
      1.066,
      2.15,
      3.13,
      i === 0 ? dark : rose,
      i === 0
        ? flip.map((s) => box(0.229 * s, -0.034, 1.61, 0.44, 1.13, 0.105, sand))
        : [...lancet(0, 0.16, 1.577, 0.72, 1.19, cream, sea)],
    )
  for (let s of flip) {
    put(x + s * 2.54, 0.33, 1.94, 0.29, 2.15, 0.29, ochre, [box(0, 0, 0.157, 0.163, 1.93, 0.055, cream)])
    put(
      x + s * 1.73,
      0.33,
      1.84,
      0.84,
      0.91,
      0.79,
      s < 0 ? ruby : ochre,
      s < 0 ? [] : [...studs(0.26, 0.27, 0.41)],
      s < 0 ? pop : {},
    )
    put(x + s * 2.19, 0.33, -2.22, 0.42, 2.15, 0.46, dark)
  }
  put(x, 2.48, 0, 5.97, 0.28, 4.74, timber, [box(0, -0.015, 2.4, 5.9, 0.097, 0.093, sun)])
  for (let j = -2; j <= 2; j++)
    put(
      x + j * 1.05,
      2.76,
      -0.6,
      1.042,
      1.89,
      2.91,
      j === 0 ? timber : sand,
      j === 0 ? [...grille(0, 0.06, 1.49, 0.84, 1, 5)] : [...lancet(0, 0, 1.468, 0.81, 1.43, cream, lapis)],
    )
  for (let s of flip) put(x + s * 2.58, 2.76, 1.78, 0.19, 1.89, 0.19, dark)
  for (let j = -4; j <= 4; j++) put(x + j * 0.58, 2.76, 2, 0.106, 0.72, 0.118, ivory)
  put(x, 3.48, 2, 5.33, 0.129, 0.157, dark)
  put(x, 4.65, -0.14, 5.65, 0.21, 4.17, ochre)
  for (let j = -4; j <= 4; j++)
    put(x + j * 0.617, 4.86, 1.46, 0.613, 0.16, 1.87, j % 2 ? cream : ruby, [
      box(0, -0.153, 0.857, 0.605, 0.263, 0.16, j % 2 ? ivory : rubyDeep),
    ])
  put(x, 4.86, -0.85, 5.36, 0.41, 2.44, dark)
  for (let s of flip) put(x + s * 1.75, 5.27, -0.78, 0.71, 0.56, 1.99, copper)
  put(x, 5.27, -0.78, 2.55, 0.9, 2.26, rose)
  const badge = [
    disk(0, 0, 0.62, 1.03, 0.27, dark),
    disk(0, 0, 0.78, 0.902, 0.119, sun),
    disk(0, 0, 0.86, 0.723, 0.14, rubyDeep),
  ]
  for (let i = 0; i < 5; i++) {
    const a = (2 * PI * i) / 5
    badge.push(bar(Math.sin(a) * 0.286, Math.cos(a) * 0.286, 0.94, 0.21, 0.603, 0.076, gold, -a))
  }
  for (const s of flip)
    badge.push(
      bar(1.18 * s, 0.19, 0.66, 0.871, 0.22, 0.17, ivory, 0.28 * s),
      bar(1.65 * s, 0.446, 0.66, 0.536, 0.134, 0.143, ivory, 0.83 * s),
    )
  put(x, 6.17, -0.58, 2.12, 0.77, 1.12, timber, badge)
  cactus(put, 4.7, 0, 1.56, 0.92)
  cactus(put, -4.49, 0, 2.17, 0.75)
}

function sphinx(b) {
  const put = kit(b)
  // Striped terrace with an outstretched royal guardian.
  for (let i = 0; i < 2; i++)
    put(0, 0.287 * i, -0.04, 6.24 - 0.38 * i, 0.287, 5.56 - 0.32 * i, i ? sun : redrock)
  for (let i = -2; i <= 2; i++)
    put(i * 1.06, 0.574, -0.07, 1.048, 0.51, 4.94, i % 2 ? cream : sand, [
      bar(0, 0, 2.49, 0.29, 0.29, 0.078, lapis, 0.785),
    ])
  for (let s of flip) {
    const x = s * 1.76
    put(x, 1.084, 0.14, 1.56, 0.66, 4.51, ochre, [box(0, 0, 2.27, 1.396, 0.314, 0.139, sand)])
    for (let j = -1; j <= 1; j++)
      put(x + 0.48 * j, 1.744, 1.57, 0.47, 0.541, 1.64, sun, [
        orb(0, 0.008, 0.843, 0.446, 0.43, 0.56, ivory),
      ])
    put(x, 1.744, -1, 1.53, 1.03, 2.56, sun, [box(0.77 * s, -0.11, -0.14, 0.061, 0.25, 1.93, lapis)])
    put(x, 2.774, -1.13, 1.37, 0.57, 2.21, cream)
  }
  put(0, 1.084, -0.51, 1.92, 1.15, 3.55, rose)
  put(0, 1.084, 1.87, 1.22, 1.15, 1.16, ruby, [], pop)
  put(0, 2.234, -0.09, 1.94, 0.55, 3.84, sun)
  put(0, 2.784, -0.278, 2.07, 0.61, 3.55, ochre, [bar(0, 0, 1.86, 0.57, 0.57, 0.17, lapis, 0.785)])
  // Collar with a central scarab and a pair of inlaid wings.
  for (let i = 0; i < 3; i++)
    put(0, 3.395 + 0.227 * i, -0.41, 2.87 - 0.13 * i, 0.227, 3.32 - 0.13 * i, [lapis, jade, brass][i], [
      box(0, 0, 1.68 - 0.065 * i, 2.69 - 0.15 * i, 0.09, 0.058, ivory),
    ])
  put(0, 4.076, -0.33, 3.04, 0.37, 3.08, cream, [
    disk(0, -0.469, 1.96, 0.459, 0.124, brass),
    orb(0, -0.483, 2.07, 0.519, 0.72, 0.25, sea),
    ...flip.flatMap((s) => [
      bar(0.81 * s, -0.452, 1.95, 0.953, 0.196, 0.137, gold, 0.29 * s),
      bar(0.815 * s, -0.654, 1.97, 0.871, 0.156, 0.109, lagoon, 0.29 * s),
    ]),
  ])
  for (let s of flip) {
    // The flared nemes cloth descends along both cheeks in alternating bands.
    for (let j = 0; j < 7; j++)
      put(s * (1.964 + j * 0.078), 3.345 + 0.49 * j, -1.04, 0.954, 0.49, 1.82, j % 2 ? brass : lapis, [
        box(0, 0, 0.987, 0.968, 0.482, 0.185, j % 2 ? sun : indigo),
      ])
    put(s * 0.81, 4.446, -0.29, 1.613, 0.957, 2.66, brass, [
      orb(-s * 0.403, -0.207, 1.35, 1.089, 0.684, 0.58, cream),
      ...[-1, 0, 1].map((i) => disk(0.31 * s, i * 0.117 - 0.161, 1.522, 0.039, 0.03, dark)),
    ])
    const eye = [
      bar(0, 0.267, 1.502, 1.21, 0.228, 0.18, coal, 0.183 * s),
      disk(-0.018 * s, 0, 1.56, 0.445, 0.195, coal),
      disk(-0.018 * s, 0.014, 1.666, 0.359, 0.083, lagoon),
      orb(-0.028 * s, 0.037, 1.709, 0.192, 0.568, 0.143, indigo),
      disk(-0.127, 0.144, 1.811, 0.078, 0.055, ivory),
      bar(0, -0.49, 1.49, 0.793, 0.119, 0.108, lapis, 0.13 * s),
    ]
    put(s * 0.799, 5.403, -0.307, 1.59, 1.26, 2.95, sun, eye)
  }
  put(0, 6.663, -0.3, 3.48, 0.29, 3.08, lapis, [
    bar(0, -1.773, 1.849, 0.397, 0.397, 0.163, rubyDeep, 0.785),
    box(0, -1.238, 1.65, 0.215, 0.724, 0.134, cream),
  ])
  put(0, 6.953, -0.45, 5.67, 0.23, 2.98, brass)
  put(0, 7.183, -0.45, 4.71, 0.43, 2.68, indigo, [box(0, -0.032, 1.372, 4.41, 0.14, 0.095, lapis)])
  for (let s of flip) {
    put(
      1.598 * s,
      7.613,
      -0.57,
      1.32,
      1.03,
      1.21,
      indigo,
      [box(0, 0, 0.631, 0.688, 0.711, 0.113, brass, { shape: 'pyramid' })],
      { shape: 'pyramid' },
    )
  }
  put(0, 7.613, -0.31, 0.4, 0.61, 0.37, brass, [
    disk(0, -0.324, 1.449, 0.549, 0.217, brass),
    disk(0, -0.324, 1.596, 0.39, 0.162, ruby),
    box(0, -0.302, 0.65, 0.252, 0.178, 1.311, gold),
  ])
  // Obelisks with inset golden bands and a pair of sun seals.
  for (let s of flip) {
    const x = 4.2 * s,
      z = -0.82
    put(x, 0, z, 1.89, 0.307, 1.87, redrock)
    put(x, 0.307, z, 1.6, 0.36, 1.65, sand)
    put(x, 0.667, z, 1.24, 0.953, 1.33, ruby, [], pop)
    put(x, 1.62, z, 1.48, 0.297, 1.52, indigo)
    for (let i = 0; i < 4; i++)
      put(x, 1.917 + 0.874 * i, z, 1.13 - 0.086 * i, 0.874, 1.171 - i * 0.075, i % 2 ? sun : sand, [
        bar(0, 0, 0.6 - i * 0.037, 0.336, 0.336, 0.088, lapis, 0.785),
      ])
    put(x, 5.413, z, 1.177, 0.207, 1.18, brass)
    put(x, 5.62, z, 1.177, 0.978, 1.18, lapis, [], { shape: 'pyramid' })
    palms(put, 4.23 * s, 0, 1.36, 0.694)
  }
}

export const landsB = [
  { name: '齿轮巨匠', theme: 'brass', build: automaton },
  { name: '报时工坊', theme: 'brass', build: clockwork },
  { name: '汽笛号', theme: 'brass', build: locomotive },
  { name: '金翅飞艇', theme: 'brass', build: zeppelin },
  { name: '彩球庆典', theme: 'desert', build: balloon },
  { name: '琉璃千夜', theme: 'desert', build: palace },
  { name: '落日旅店', theme: 'desert', build: cantina },
  { name: '砂海守梦者', theme: 'desert', build: sphinx },
]
