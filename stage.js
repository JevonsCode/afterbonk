import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { V, clamp } from './math.js'
export { V, clamp }
const pi = Math.PI,
  tau = pi * 2,
  M = () => new T.Matrix4(),
  Q = () => new T.Quaternion(),
  C = (x) => new T.Color(x)
const rot = (o) => Q().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0))
export const palettes = {
  sakura: ['花见湖', '#f6c27a', '#876047', '#deb573', '#ffb3cb', '#fff0cf', '#9eacc3'],
  sea: ['蔚蓝港', '#c99558', '#265780', '#b77044', '#def9fd', '#fff9e7', '#a4c6e5'],
  brass: ['发条岛', '#a76a3d', '#644537', '#da9947', '#ffd475', '#ffe2ac', '#dab1c0'],
  desert: ['赤沙镇', '#eba561', '#ac523c', '#f2b765', '#fff0b4', '#ffdfa0', '#efb286'],
  frost: ['雪松谷', '#d8f7fe', '#476ba2', '#92cbdc', '#eaffff', '#e2f7ff', '#96b4ff'],
  neon: ['午夜城', '#39496a', '#302952', '#36eeee', '#f847ff', '#ffccea', '#9962f5'],
}
function texture(type) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const g = canvas.getContext('2d')
  g.fillStyle = 'white'
  g.fillRect(0, 0, 512, 512)
  if (type === 'shade') {
    g.clearRect(0, 0, 512, 512)
    const grad = g.createRadialGradient(256, 256, 10, 256, 256, 255)
    grad.addColorStop(0, 'rgba(46,19,10,0.67)')
    grad.addColorStop(0.55, 'rgba(37,21,11,0.29)')
    grad.addColorStop(1, 'rgba(20,0,0,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 512, 512)
  } else {
    const p = g.getImageData(0, 0, 512, 512)
    for (let y = 0; y < 512; y++)
      for (let x = 0; x < 512; x++) {
        let u = x / 512,
          v = y / 512
        let d = type === 'rings' ? Math.hypot(u - 0.49, v - 0.58) * 2 : v
        let grain =
          d * 225 +
          3 * Math.sin(u * 6.28) * Math.sin(v * 8 + 1) +
          2 * Math.sin(u * 12.56 + v * 6.28) +
          Math.sin(u * 20 + d * 80) * 0.75
        const n = Math.max(0, Math.sin(grain)) ** 3 * 18 + Math.sin(grain * 0.15) * 4 + Math.random() * 12
        let j = (x + y * 512) * 4
        p.data[j] = 255 - n * 0.57
        p.data[j + 1] = 255 - n * 0.91
        p.data[j + 2] = 255 - n
      }
    g.putImageData(p, 0, 0)
  }
  let t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
const geo = {
  box: new RoundedBoxGeometry(1, 1, 1, 1, 0.067),
  tiny: new T.BoxGeometry(1, 1, 1),
  cylinder: new T.CylinderGeometry(0.5, 0.5, 1, 24),
  ball: new T.SphereGeometry(0.5, 14, 10),
  cone: new T.ConeGeometry(0.5, 1, 20),
  pyramid: new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(pi / 4),
  roof: new T.ExtrudeGeometry(
    new T.Shape([new T.Vector2(-0.5, -0.5), new T.Vector2(0, 0.5), new T.Vector2(0.5, -0.5)]),
    { depth: 1, bevelEnabled: false },
  )
    .translate(0, 0, -0.5)
    .rotateY(pi / 2),
  shade: new T.PlaneGeometry(1, 1).rotateX(-pi / 2),
}
const tex = texture('grain'),
  shade = texture('shade'),
  ring = texture('rings')
const materials = {
  wood: new T.MeshStandardMaterial({ map: tex, roughness: 0.68 }),
  metal: new T.MeshStandardMaterial({ roughness: 0.27, metalness: 0.35 }),
  glass: new T.MeshPhysicalMaterial({
    roughness: 0.13,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    emissive: 0x152340,
  }),
  pop: new T.MeshStandardMaterial({ emissive: 0x5d1400, roughness: 0.49 }),
  light: new T.MeshBasicMaterial({ toneMapped: false }),
  shade: new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false, opacity: 0.68 }),
}
function mat(col, metal = false) {
  return new T.MeshStandardMaterial({
    color: col,
    roughness: metal ? 0.25 : 0.62,
    metalness: metal ? 0.32 : 0,
  })
}
function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  let b = new T.Mesh(geometry, material)
  b.position.set(x, y, z)
  b.castShadow = b.receiveShadow = true
  parent.add(b)
  return b
}
function platform(pal) {
  const [name, base, side, edge] = pal
  const root = new T.Group(),
    gold = mat('#ecae55', true),
    rail = mat(side),
    oak = mat(edge)
  const disk = (r, y, h, m, r2 = r) => mesh(root, new T.CylinderGeometry(r, r2, h, 96), m, 0, y, 0)
  disk(6.22, -0.82, 0.32, rail, 5.87)
  disk(6.32, -0.622, 0.095, gold)
  disk(6.36, -0.397, 0.38, rail)
  disk(6.42, -0.222, 0.059, gold)
  disk(6.45, -0.151, 0.11, oak)
  disk(6.36, -0.055, 0.11, new T.MeshStandardMaterial({ color: base, map: ring, roughness: 0.66 }), 6.45)
  const rim = (radius, d, col) => {
    let o = mesh(root, new T.TorusGeometry(radius, d, 8, 128), col, 0, 0, 0)
    o.rotation.x = pi / 2
    o.castShadow = false
  }
  rim(6.19, 0.033, gold)
  rim(5.99, 0.01, rail)
  const t = new T.InstancedMesh(geo.tiny, gold, 72)
  for (let i = 0; i < 72; i++) {
    let a = (tau * i) / 72
    const u = M().makeRotationY(a)
    u.scale(V(i % 3 ? 0.038 : 0.092, 0.018, i % 3 ? 0.105 : 0.188))
    u.setPosition(6.09 * Math.sin(a), 0.004, 6.09 * Math.cos(a))
    t.setMatrixAt(i, u)
  }
  root.add(t)
  for (let i = 0; i < 12; i++) {
    let a = (tau * i) / 12
    const peg = mesh(
      root,
      new T.SphereGeometry(0.097, 8, 6),
      gold,
      6.34 * Math.sin(a),
      -0.415,
      6.34 * Math.cos(a),
    )
    peg.castShadow = false
  }
  return root
}
const project = (x, y, z, w, h, d, o) => M().compose(V(x, y, z), rot(o), V(w, h, d))
export class Stage {
  constructor(canvas) {
    this.canvas = canvas
    this.scene = new T.Scene()
    this.cam = new T.PerspectiveCamera(33, 1, 0.35, 135)
    let r = (this.r = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    }))
    r.setClearColor(0, 0)
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFShadowMap
    this.low = /Android|iPhone|iPad/.test(navigator.userAgent)
    const sun = (this.sun = new T.DirectionalLight('#fff3d7', 2.05))
    sun.position.set(-6, 15, 8)
    sun.castShadow = true
    let n = this.low ? 1024 : 1536
    sun.shadow.mapSize.set(n, n)
    sun.shadow.bias = -0.00033
    sun.shadow.normalBias = 0.022
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 11, bottom: -8, near: 0.1, far: 42 })
    const edge = (this.edge = new T.DirectionalLight('#fff8df', 1.48))
    edge.position.set(4, 6, -7)
    this.hemi = new T.HemisphereLight('#fff7e7', '#dfa790', 1.64)
    this.scene.add(sun, this.hemi, edge)
    this.ray = new T.Raycaster()
    this.zoom = 1
    this.yaw = 0.34
    this.pitch = 0.36
    this.target = V(0, 2.7, 0)
    this.resize()
  }
  resize() {
    const w = (this.w = innerWidth),
      h = (this.h = innerHeight)
    this.cam.aspect = w / h
    this.cam.updateProjectionMatrix()
    this.r.setPixelRatio(Math.min(devicePixelRatio, this.low ? 1.65 : 2, 2000 / Math.max(w, h)))
    this.r.setSize(w, h, false)
    this.frustum = Math.max(
      13.25 / this.cam.aspect,
      w < h && w > 520 ? 19.9 : 0,
      16.2,
      h < 520 ? 20.8 : 0,
      w < h && h < 725 ? 24.6 : 0,
    )
  }
  load(data, guard = false) {
    this.data = data
    this.zoom = 1
    this.yaw = 0.31
    this.pitch = 0.34
    const pal = palettes[data.theme]
    const idx = Object.keys(palettes).indexOf(data.theme)
    document.documentElement.style.setProperty('--x', (idx % 3) * 50 + '%')
    document.documentElement.style.setProperty('--y', (idx < 3 ? 0 : 100) + '%')
    document.body.dataset.sea = data.theme
    this.sun.color.set(pal[5])
    this.hemi.groundColor.set(pal[6])
    this.edge.color.set(idx === 5 ? '#38fdff' : idx === 4 ? '#87c6ff' : '#ffecbf')
    if (this.platform) {
      this.scene.remove(this.platform)
      this.platform.traverse((m) => {
        if (m.geometry && !Object.values(geo).includes(m.geometry)) m.geometry.dispose()
        if (m.material) m.material.dispose()
        if (m.isInstancedMesh) m.dispose()
      })
      for (const m of this.groups) {
        this.scene.remove(m)
        m.dispose()
      }
    }
    this.platform = platform(pal)
    this.scene.add(this.platform)
    const batches = {},
      parts = (this.parts = []),
      ident = Q()
    function child(part, x, y, z, w, h, d, col, o = {}) {
      const shape = o.shape || (Math.min(w, h, d) < 0.085 ? 'tiny' : 'box'),
        kind = o.kind || 'wood'
      let a = (batches[shape + kind] ??= { shape, kind, items: [] })
      const item = { part, local: project(x, y, z, w, h, d, o), col: C(col), i: a.items.length }
      a.items.push(item)
      part.items.push(item)
    }
    const b = (x, y, z, w, h, d, col, o = {}) => {
      const p = V(x, y, z),
        q = rot(o)
      const a = {
        id: parts.length,
        p,
        pos: p.clone(),
        q,
        quat: q.clone(),
        sz: V(w, h, d),
        shape: o.shape || 'box',
        kind: o.kind || 'wood',
        col,
        items: [],
        m: M(),
        gone: false,
        loose: false,
      }
      parts.push(a)
      child(a, 0, 0, 0, w, h, d, col, { ...o, rx: 0, ry: 0, rz: 0 })
      for (let t of o.trim || []) child(a, ...t)
      if (o.kind === 'pop') {
        let u = Math.min(w, h) * 0.82
        for (let sign of [-1, 1]) {
          child(a, 0, 0, sign * (d / 2 + 0.012), u * 0.86, u * 0.86, 0.055, '#842d17', { rz: pi * 0.25 })
          child(a, 0, 0, sign * (d / 2 + 0.05), u * 0.73, u * 0.73, 0.04, '#ffcd43', {
            rz: pi * 0.25,
            kind: 'light',
          })
          child(a, 0, 0, sign * (d / 2 + 0.077), u * 0.26, u * 0.26, 0.063, '#fffbed', {
            shape: 'ball',
            kind: 'light',
          })
          child(a, sign * (w / 2 + 0.016), 0, 0, 0.035, u * 0.75, u * 0.75, '#ffdc59', {
            rx: pi * 0.25,
            kind: 'light',
          })
        }
        child(a, 0, h / 2 + 0.014, 0, w * 0.66, 0.038, d * 0.66, '#ffcb43', { ry: pi * 0.25, kind: 'light' })
      }
      if (y < 2) child(a, 0, -y + 0.015, 0, w * 1.9, 1, d * 1.9, 'white', { shape: 'shade', kind: 'shade' })
      return a
    }
    data.build(b)
    this.idol = null
    if (guard) {
      const x = data.name.charCodeAt(0) % 2 ? -2.56 : 2.56,
        z = 4.76
      this.idol = b(x, 0.95, z, 1.18, 1.9, 1.02, '#009b72', {
        kind: 'glass',
        shape: 'cylinder',
        trim: [
          [0, -0.8, 0, 1.41, 0.28, 1.41, '#ffbf3e', { shape: 'cylinder', kind: 'metal' }],
          [0, 0.74, 0, 1.29, 0.21, 1.29, '#ffd047', { shape: 'cylinder', kind: 'metal' }],
          [0, 1.32, 0, 1.63, 1.34, 1.63, '#39ffb0', { kind: 'glass', shape: 'ball' }],
          [0, 1.32, 0, 1.24, 1.61, 1.24, '#51ffbd', { kind: 'glass', shape: 'ball' }],
          [-0.31, 1.46, 0.7, 0.14, 0.19, 0.12, '#24243d', { shape: 'ball' }],
          [0.31, 1.46, 0.7, 0.14, 0.19, 0.12, '#24243d', { shape: 'ball' }],
          [0, 1.33, 0.83, 0.22, 0.17, 0.32, '#ffad15', { shape: 'cone', rx: 1.57 }],
          [-0.74, 1.12, 0, 0.52, 0.91, 0.6, '#00cc99', { shape: 'ball', rz: -0.45 }],
          [0.74, 1.12, 0, 0.52, 0.91, 0.6, '#00cc99', { shape: 'ball', rz: 0.45 }],
          [0.12, 2.13, 0, 0.27, 0.61, 0.32, '#ffdc4c', { shape: 'ball', rz: -0.55 }],
          [0, -0.16, 0.51, 0.57, 0.57, 0.18, '#f5ffe2', { kind: 'light', rz: 0.785 }],
        ],
      })
    }
    this.groups = Object.values(batches).map((batch) => {
      let g = new T.InstancedMesh(
        geo[batch.shape] || geo.box,
        materials[batch.kind] || materials.wood,
        batch.items.length,
      )
      g.castShadow = g.receiveShadow = batch.kind !== 'shade' && batch.kind !== 'light'
      g.frustumCulled = false
      g.userData.items = batch.items
      g.userData.shade = batch.kind === 'shade'
      batch.items.forEach((a, i) => {
        a.g = g
        g.setColorAt(i, a.col)
      })
      this.scene.add(g)
      return g
    })
    this.align()
    this.sync()
  }
  align(jitter = 0) {
    let dist = (this.frustum * 0.5) / Math.tan((this.cam.fov * pi) / 360) / this.zoom
    this.cam.position.setFromSphericalCoords(dist, pi / 2 - this.pitch, this.yaw).add(this.target)
    this.cam.lookAt(this.target)
    if (jitter) {
      this.cam.rotation.x += (Math.random() - 0.5) * jitter
      this.cam.rotation.y += (Math.random() - 0.5) * jitter
    }
    this.cam.updateMatrixWorld()
  }
  sync() {
    for (let p of this.parts) {
      p.m.compose(p.pos, p.quat, unit)
      for (let a of p.items) {
        let v = (a.g.userData.shade && p.loose) || p.gone ? zero : temp.multiplyMatrices(p.m, a.local)
        a.g.setMatrixAt(a.i, v)
      }
    }
    for (let g of this.groups) {
      g.instanceMatrix.needsUpdate = true
      g.boundingSphere = null
    }
  }
  aim(x, y) {
    this.ray.setFromCamera({ x: (x / this.w) * 2 - 1, y: 1 - (y / this.h) * 2 }, this.cam)
    const hits = this.ray.intersectObjects(
      this.groups.filter((g) => !g.userData.shade),
      false,
    )
    for (let a of hits) {
      let part = a.object.userData.items[a.instanceId]?.part
      if (part && !part.gone) return { part, at: a.point, dir: this.ray.ray.direction.clone() }
    }
  }
  screen(v) {
    const p = v.clone().project(this.cam)
    return [(p.x * 0.5 + 0.5) * this.w, (0.5 - p.y * 0.5) * this.h]
  }
  draw() {
    this.r.render(this.scene, this.cam)
  }
}
const unit = V(1, 1, 1),
  temp = M(),
  zero = M().makeScale(0, 0, 0)
