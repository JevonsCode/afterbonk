import * as T from 'three'
import { V, clamp } from './stage.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const I = Math.PI,
  H = I * 0.5,
  rand = () => Math.random() - 0.5
const make = (root, g, c, x, y, z) => {
  const a = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 0.38, metalness: 0.12 }))
  a.position.set(x, y, z)
  a.castShadow = true
  root.add(a)
  return a
}
function glove() {
  let root = new T.Group()
  function round(x, y, z, w, h, d, c, r = 0.22) {
    return make(root, new RoundedBoxGeometry(w, h, d, 3, r), c, x, y, z)
  }
  round(0, 0, -0.31, 1.5, 1.46, 1.44, '#f44425', 0.51)
  round(0, 0.42, -0.35, 1.54, 0.96, 1.32, '#fb5536', 0.45)
  const thumb = round(-0.65, -0.14, -0.18, 0.67, 0.76, 0.97, '#df2c20', 0.28)
  thumb.rotation.z = 0.27
  round(0.05, -0.41, -0.08, 1.24, 0.56, 1.02, '#992323', 0.23)
  round(0.08, -0.12, 0.51, 1.16, 1.13, 0.42, '#fff3ce', 0.18)
  round(0.08, -0.12, 0.74, 1.2, 1.16, 0.27, '#172340', 0.1)
  round(0.08, -0.12, 0.97, 0.94, 0.94, 0.25, '#f3a129', 0.1)
  return root
}
export class Show {
  constructor(stage) {
    this.s = stage
    this.space = stage.scene
    this.striker = glove()
    this.space.add(this.striker)
    this.striker.visible = false
    this.debris = new T.InstancedMesh(
      new T.BoxGeometry(1, 1, 1),
      new T.MeshStandardMaterial({ roughness: 0.67 }),
      500,
    )
    this.debris.frustumCulled = false
    this.debris.count = 0
    this.space.add(this.debris)
    this.particles = []
    this.rings = []
    this.flash = new T.PointLight('#ffe5a9', 0, 7)
    this.space.add(this.flash)
    this.trajectories = []
  }
  clear() {
    this.particles = []
    this.debris.count = 0
    this.striker.visible = false
    this.flash.intensity = 0
    this.rings.forEach((r) => this.remove(r))
    this.rings = []
  }
  remove(r) {
    this.space.remove(r)
    r.geometry.dispose()
    r.material.dispose()
  }
  fist(at, dir, travel, progress, kind) {
    let g = this.striker
    g.visible = true
    g.position.copy(at).addScaledVector(dir, -travel)
    g.quaternion.copy(this.s.cam.quaternion)
    g.rotateY(-0.71)
    g.rotateZ(-0.23 - progress * 0.43)
    g.position.addScaledVector(V(1, -0.67, 0).applyQuaternion(this.s.cam.quaternion), travel * 0.23)
    g.scale.setScalar((0.64 + progress * 0.19) * (kind === 0 ? 1 : 0.68))
  }
  ring(at, col = 0xffeb84) {
    const r = new T.Mesh(
      new T.TorusGeometry(1, 0.038, 5, 45),
      new T.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false }),
    )
    r.position.copy(at)
    r.quaternion.copy(this.s.cam.quaternion)
    r.age = 0
    this.space.add(r)
    this.rings.push(r)
  }
  split(p, velocity) {
    const axis = p.sz.x > p.sz.z ? (p.sz.x > p.sz.y ? 'x' : 'y') : p.sz.z > p.sz.y ? 'z' : 'y'
    let start = -0.5
    const dir = V().copy(velocity).multiplyScalar(0.58)
    for (let i = 0; i < 4; i++) {
      const size = p.sz.clone()
      const fraction = i === 3 ? 0.5 - start : 0.23 + rand() * 0.12
      size[axis] *= fraction
      const offset = V()
      offset[axis] = p.sz[axis] * (start + fraction * 0.5)
      offset.applyQuaternion(p.quat)
      start += fraction
      const v = dir
        .clone()
        .addScaledVector(offset, 4)
        .add(V(rand() * 4, 2.8 + rand() * 6, rand() * 5))
      this.particles.unshift({
        x: p.pos.clone().add(offset),
        v,
        age: 0,
        life: 1 + Math.random() * 0.4,
        color: new T.Color(p.col).lerp(new T.Color('#ffcc81'), i % 2 ? 0.25 : 0.05),
        q: p.quat.clone(),
        size: 1,
        shape: size,
      })
    }
    this.burst(p.pos, 15, '#ffd794')
  }
  burst(at, n, col = null, winning = false) {
    for (let i = 0; i < n; i++) {
      let v = V(rand(), rand() + 0.34, rand())
        .normalize()
        .multiplyScalar(4 + Math.random() * 12)
      const color = new T.Color(
        col ||
          ['#ffdb6f', '#fffedd', winning ? '#ff723f' : '#ffe59c', winning ? '#7ff7de' : '#ffb124'][i % 4],
      )
      this.particles.push({
        x: at.clone(),
        v,
        age: 0,
        life: (winning ? 1.6 : col ? 0.48 : 0.8) * (0.7 + Math.random() * 0.6),
        color,
        q: new T.Quaternion().random(),
        size: winning ? 0.17 : col ? 0.064 : 0.08,
      })
    }
    if (this.particles.length > 495) this.particles.splice(0, this.particles.length - 495)
  }
  streak(from, to) {
    for (let i = 0; i < 6; i++)
      this.particles.push({
        x: from.clone(),
        v: to
          .clone()
          .sub(from)
          .multiplyScalar(2.4 + 0.32 * i),
        age: 0,
        life: 0.24,
        color: new T.Color(i % 2 ? '#79ffe1' : 'white'),
        q: new T.Quaternion().random(),
        size: 0.096,
      })
  }
  update(dt) {
    this.flash.intensity *= Math.exp(-dt * 21)
    for (let i = this.rings.length - 1; i >= 0; i--) {
      let r = this.rings[i]
      r.age += dt
      if (r.age > 0.43) {
        this.remove(r)
        this.rings.splice(i, 1)
        continue
      }
      r.scale.setScalar(0.24 + Math.sqrt(r.age) * 5)
      r.material.opacity = (1 - r.age / 0.43) ** 2
    }
    let mesh = this.debris,
      n = 0,
      m = new T.Matrix4(),
      q = new T.Quaternion().setFromAxisAngle(V(0.577, 0.577, 0.577), dt * 9)
    this.particles = this.particles.filter((a) => {
      a.age += dt
      if (a.age > a.life || n >= 500 || a.x.y < -3) return false
      a.x.addScaledVector(a.v, dt)
      a.v.y -= dt * 24
      if (a.x.y <= 0.02 && a.x.y >= -0.5 && a.x.length() < 6.3) {
        a.x.y = 0.03
        a.v.y = Math.abs(a.v.y) * 0.3
      }
      a.q.multiply(q)
      let u = a.size * Math.sqrt(1 - a.age / a.life)
      m.compose(
        a.x,
        a.q,
        a.shape ? a.shape.clone().multiplyScalar(Math.min(1, u * 2.2)) : V(u * 2.9, u * 0.6, u),
      )
      mesh.setMatrixAt(n, m)
      mesh.setColorAt(n++, a.color)
      return true
    })
    mesh.count = n
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }
}
