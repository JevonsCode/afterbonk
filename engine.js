import R from '@dimforge/rapier3d-compat'
import { Box3, Matrix4, Quaternion } from 'three'
import { V, clamp } from './math.js'
export async function boot() {
  await R.init()
}
const rnd = (r = 1) => r * (Math.random() - 0.5)
function bounds(p) {
  const v = p.sz.clone().multiplyScalar(0.5)
  return new Box3(v.clone().negate(), v)
    .applyMatrix4(new Matrix4().makeRotationFromQuaternion(p.q))
    .translate(p.p)
}
function overlaps(a, b, k) {
  return Math.min(a.max[k], b.max[k]) - Math.max(a.min[k], b.min[k])
}
export class Breaker {
  constructor(fx) {
    this.fx = fx
  }
  load(parts, theme = 'sakura') {
    this.theme = theme
    this.echo = null
    if (this.world) this.world.free()
    this.world = new R.World({ x: 0, y: -21, z: 0 })
    this.world.timestep = 1 / 60
    this.world.numSolverIterations = 5
    this.world.createCollider(
      R.ColliderDesc.cylinder(0.5, 6.39)
        .setTranslation(0, -0.5, 0)
        .setFriction(theme === 'frost' ? 0.022 : 0.75)
        .setRestitution(theme === 'sea' ? 0.82 : 0.19),
    )
    this.parts = parts
    for (let p of parts) {
      p.box = bounds(p)
      let { x, y, z } = p.sz
      const mass = x * y * z
      const k = Math.min(0.048, x * 0.13, y * 0.13, z * 0.13)
      let c =
        p.shape === 'ball'
          ? R.ColliderDesc.ball(Math.min(x, y, z) * 0.47)
          : p.shape === 'cylinder' && Math.abs(x - z) < 0.05
            ? R.ColliderDesc.cylinder(y * 0.493, x * 0.489)
            : R.ColliderDesc.roundCuboid(x * 0.492 - k, y * 0.493 - k, z * 0.492 - k, k)
      p.body = this.world.createRigidBody(
        R.RigidBodyDesc.fixed().setTranslation(p.p.x, p.p.y, p.p.z).setRotation(p.q),
      )
      this.world.createCollider(
        c
          .setMass(clamp(Math.sqrt(mass), 0.25, 5))
          .setRestitution(p.kind === 'metal' ? 0.32 : 0.17)
          .setFriction(theme === 'frost' ? 0.045 : 0.64),
        p.body,
      )
      p.body.setLinearDamping(0.19)
      p.body.setAngularDamping(0.49)
      p.loose = p.broken = p.gone = p.spent = false
      p.wait = -1
    }
    this.tier = 0
    this.current = null
    this.ranks = parts.slice().sort((a, b) => a.box.min.y - b.box.min.y)
    for (let p of this.ranks) {
      let eligible = parts.filter(
        (b) =>
          b !== p &&
          b.p.y < p.p.y - 0.001 &&
          overlaps(p.box, b.box, 'x') > 0.008 &&
          overlaps(p.box, b.box, 'z') > 0.008,
      )
      let below = eligible.filter((b) => Math.abs(b.box.max.y - p.box.min.y) < 0.21)
      if (!below.length && p.box.min.y > 0.13) {
        let near = parts
          .filter((b) => b.p.y < p.p.y - 0.015)
          .sort((a, b) => a.box.distanceToPoint(p.p) - b.box.distanceToPoint(p.p))
        if (near[0]) below = [near[0]]
      }
      p.support = p.box.min.y > 0.105 ? below : []
    }
    this.t = 0
    this.acc = 0
    this.total = 0
    this.history = []
    this.rewinding = null
    this.fuses = []
    this.vortex = null
    this.active = false
    this.cool = 0
    this.minTime = 0
    this.returned = false
  }
  begin(hit, dir) {
    const before = this.parts.map((p) => ({
      x: p.pos.clone(),
      q: p.quat.clone(),
      loose: p.loose,
      broken: p.broken,
      gone: p.gone,
      spent: p.spent,
      v: p.body.linvel(),
      w: p.body.angvel(),
      wait: p.wait,
    }))
    const shot = {
      before,
      point: hit.clone(),
      dir: dir.clone(),
      echo: !!this.echo,
      split: 0,
      frames: [],
      t: this.t,
      prev: this.active
        ? { age: this.age, vortex: this.vortex, fuses: this.fuses.slice(), current: this.current }
        : null,
    }
    this.history.push(shot)
    if (this.history.length > 8) {
      const dropped = this.history.shift()
      dropped.prev = null
      dropped.frames = []
      dropped.before = []
    }
    this.active = true
    this.returned = false
    this.current = shot
    if (this.echo) {
      this.fuses.push({ ...this.echo, time: this.t + 0.12, echo: true })
      this.echo = null
    }
    this.age = 0
    this.record()
  }
  record() {
    let f = new Float32Array(this.parts.length * 8)
    for (let p of this.parts) {
      let i = p.id * 8
      p.pos.toArray(f, i)
      p.quat.toArray(f, i + 3)
      f[i + 7] = p.gone ? 2 : p.loose ? 1 : 0
    }
    this.current.frames.push(f)
  }
  rewind(useEcho = true) {
    if (!this.history.length || this.rewinding) return false
    this.rewinding = this.history.pop()
    this.echo = useEcho ? { pos: this.rewinding.point.clone(), dir: this.rewinding.dir.clone() } : null
    this.active = false
    this.reverseAt = 0
    this.vortex = null
    this.fuses = []
    return true
  }
  reverse(dt) {
    this.reverseAt += dt
    const { frames, before, t, prev } = this.rewinding
    const f =
      frames[Math.max(0, Math.floor((frames.length - 1) * (1 - this.reverseAt / 0.81) ** 1))] || frames[0]
    for (let p of this.parts) {
      const i = p.id * 8
      p.pos.fromArray(f, i)
      p.quat.fromArray(f, i + 3)
      p.loose = f[i + 7] > 0
      p.gone = f[i + 7] === 2
    }
    if (this.reverseAt < 0.81) return
    for (let p of this.parts) {
      const a = before[p.id],
        b = p.body
      p.pos.copy(a.x)
      p.quat.copy(a.q)
      for (let k of ['broken', 'loose', 'spent', 'wait', 'gone']) p[k] = a[k]
      b.setEnabled(!a.gone)
      b.setBodyType(a.loose ? R.RigidBodyType.Dynamic : R.RigidBodyType.Fixed, true)
      b.setTranslation(a.x, true)
      b.setRotation(a.q, true)
      if (a.loose) {
        b.setLinvel(a.v, true)
        b.setAngvel(a.w, true)
        if (Math.hypot(a.v.x, a.v.y, a.v.z) < 0.15) b.sleep()
      }
    }
    this.t = t
    this.total = this.parts.filter((p) => p.broken).length
    this.rewinding = null
    this.acc = 0
    if (prev) {
      this.active = true
      this.age = prev.age
      this.vortex = prev.vortex
      this.fuses = prev.fuses
      this.current = prev.current
    }
    this.fx('back', V(0, 2, 0))
  }
  release(p, vel, spin = 8) {
    if (p.gone) return
    if (!p.loose) {
      p.loose = true
      p.body.setBodyType(R.RigidBodyType.Dynamic, true)
    }
    p.wait = -1
    if (vel) {
      p.body.setLinvel(vel, true)
      p.body.setAngvel(V(rnd(spin), rnd(spin), rnd(spin)), true)
    }
  }
  dislodge(p, force) {
    if (p.broken) return
    p.broken = true
    this.total++
    if (p.kind === 'pop' && !p.spent) {
      p.spent = true
      this.fuses.push({ pos: p.pos.clone(), time: this.t + 0.105 })
    }
    this.fx('chip', p.pos.clone(), p.col, force)
  }
  blast(hit, dir, radius, strength, center = null, kind = 0) {
    let n = 0
    for (let p of this.parts) {
      if (p.gone) continue
      const d = p === center ? 0 : p.loose ? p.pos.distanceTo(hit) : p.box.distanceToPoint(hit)
      if (d > radius) continue
      if (kind === 2 && p !== center && !p.loose && (p.kind === 'metal' || p.body.mass() > 1.45) && d > 0.26)
        continue
      n++
      const factor = Math.pow(1 - d / radius, 0.72)
      const force = (strength * (0.22 + 0.78 * factor)) / (1 + p.body.mass() * 0.054)
      const v = p.pos.clone().sub(hit).normalize().multiplyScalar(0.73)
      v.addScaledVector(dir, kind === 1 ? 0.96 : 0.66)
      v.y += kind === 2 ? 1.25 : 0.57
      v.x += rnd(0.28)
      v.z += rnd(0.28)
      if (kind === 2) {
        v.x += (p.pos.z - hit.z) * 0.5
        v.z -= (p.pos.x - hit.x) * 0.5
      }
      v.normalize().multiplyScalar(force)
      this.release(p, v, 4 + force * 0.85)
      if (factor > 0.39 || p === center) this.dislodge(p, true)
      if (
        force > 8.5 &&
        kind !== 2 &&
        p.kind === 'wood' &&
        p.shape === 'box' &&
        p.sz.length() > 1.24 &&
        p.sz.length() < 5.1 &&
        this.current.split < 2 &&
        p.broken &&
        !p.gone &&
        !this.fuses.some((a) => a.splinter === p)
      ) {
        this.current.split++
        this.fuses.push({ splinter: p, time: this.t + 0.073 })
      }
    }
    return n
  }
  fling(p, offset) {
    this.begin(p.pos, offset.clone().normalize().negate())
    const pos = p.pos.clone().add(offset)
    p.body.setTranslation(pos, true)
    p.pos.copy(pos)
    const vel = offset.clone().multiplyScalar(-5.3).clampLength(7, 27)
    vel.y += 2.15
    this.release(p, vel, 9)
    this.dislodge(p, true)
    this.fx('streak', p.pos, p.p)
    this.fx('impact', p.pos, 0, 0.7)
    this.fuses.push({ time: this.t + 0.15, pos: p.p.clone(), dir: vel.clone().normalize(), riposte: true })
  }
  fire(target, at, dir, power, kind, reply = false) {
    if (!reply) this.begin(at, dir)
    else {
      this.returned = true
      const flyers = this.parts
        .filter((p) => p.loose && !p.gone && p.pos.y > 0.45 && p !== target)
        .sort((a, b) => b.pos.y - a.pos.y)
        .slice(0, 18)
      for (let p of flyers) {
        const delta = at.clone().sub(p.pos)
        delta.y += 0.53
        this.release(p, delta.multiplyScalar(4.25).clampLength(6, 28), 16)
        this.fx('streak', p.pos.clone(), at.clone())
      }
      this.fuses.push({ time: this.t + 0.19, pos: at.clone(), dir, riposte: true, target })
      this.fx('reply', at)
      this.age = Math.min(this.age, 0.68)
      return
    }
    this.strike(target, at, dir, power, kind)
  }
  // A paired impact shares one pre-hit snapshot and one rewind with its partner.
  strike(target, at, dir, power, kind) {
    const d = dir.clone()
    d.y = Math.max(d.y, -0.25)
    if (kind === 0) this.blast(at, d, 0.98 + power * 0.92, 13 + power * 11, target)
    if (kind === 1) {
      const across = V(-d.z, 0, d.x).normalize()
      for (let u of [-1, 0, 1]) {
        const a = at.clone().addScaledVector(across, (1.16 + power * 0.79) * u)
        this.blast(a, d, 0.86 + power * 0.48, 9 + power * 6, u === 0 ? target : null, 1)
        if (u) this.fx('burst', a)
      }
    }
    if (kind === 2) {
      this.blast(at, d, 1.02 + power * 0.64, 6 + power * 3, target, 2)
      this.vortex = { at: at.clone(), until: this.t + 0.32 + power * 0.31 }
    }
    this.fx('impact', at, kind, power)
  }
  step() {
    const h = 1 / 60
    this.t += h
    this.age += h
    for (let i = this.fuses.length - 1; i >= 0; i--) {
      const a = this.fuses[i]
      if (this.t < a.time) continue
      this.fuses.splice(i, 1)
      if (a.splinter) {
        const k = a.splinter
        if (!k.gone) {
          this.fx('split', k.pos, k, k.body.linvel())
          k.gone = true
          k.body.setEnabled(false)
        }
        continue
      }
      if (a.echo) {
        this.fx('echo', a.pos)
        this.blast(a.pos, a.dir, 1.62, 16)
        continue
      }
      if (this.theme === 'neon' && !a.riposte && Math.abs(a.pos.x) > 0.4) {
        this.fuses.push({
          echo: true,
          pos: V(-a.pos.x, a.pos.y, a.pos.z),
          dir: V(0, 0.42, -1),
          time: this.t + 0.22,
        })
      }
      this.blast(
        a.pos,
        a.dir || V(0, 0.31, 0),
        a.riposte ? 1.78 : 1.92 - this.tier * 0.12,
        a.riposte ? 15 : 12 - this.tier * 0.68,
        a.target,
      )
      this.fx(a.riposte ? 'smack' : 'pop', a.pos)
    }
    let collisions = 0
    for (let p of this.ranks) {
      if (p.gone) continue
      if (!p.loose) {
        if (p.wait < 0 && p.support.length && p.support.every((a) => a.loose)) p.wait = this.t + 0.044
        if (p.wait >= 0 && this.t >= p.wait) this.release(p, V(rnd(0.95), -0.38, rnd(0.82)), 1.7)
        continue
      }
      if (p.body.isSleeping()) continue
      const v = p.body.linvel()
      if (this.age < 1.45 && p.pos.y > 0.32) {
        if (this.theme === 'brass' && p.kind === 'metal' && this.age > 0.18) {
          p.body.setLinvel(V(v.x * 0.97 - 0.18 * p.pos.x, v.y + 0.26, v.z * 0.97 - 0.18 * p.pos.z), true)
        }
        if (this.theme === 'desert' && this.age > 0.14) {
          p.body.setLinvel(V(v.x + Math.sin(this.t * 3.1) * 0.26, v.y + 0.09, v.z), true)
        }
        if (this.theme === 'sea' && p.pos.y < 0.75 && v.y < -4 && Math.hypot(p.pos.x, p.pos.z) < 5.9) {
          p.body.setLinvel(V(v.x * 0.76, Math.min(13, -v.y * 0.84), v.z * 0.76), true)
        }
      }
      if (this.vortex && this.t < this.vortex.until && p.pos.distanceTo(this.vortex.at) < 3.55) {
        const delta = p.pos.clone().sub(this.vortex.at)
        p.body.setLinvel(
          V(
            v.x * 0.94 + 0.44 * delta.z - 0.17 * delta.x,
            v.y + 0.48,
            v.z * 0.94 - 0.44 * delta.x - 0.17 * delta.z,
          ),
          true,
        )
      }
      p.pre = v
      if (v.x * v.x + v.y * v.y + v.z * v.z < 45 + this.tier * 12 || collisions > 6) continue
      const next = V().copy(v).multiplyScalar(h).add(p.pos)
      const reach = Math.min(0.59, Math.min(p.sz.x, p.sz.y, p.sz.z) * 0.52)
      for (let k of this.parts) {
        if (k.loose || k.gone || k.box.distanceToPoint(next) > reach) continue
        let delta = k.p.clone().sub(p.pos)
        if (delta.dot(v) <= 0) continue
        const u = V().copy(v).multiplyScalar(0.51)
        u.y += 0.95
        this.release(k, u, 5)
        collisions++
        break
      }
    }
    this.world.step()
    let clacks = 0
    for (let p of this.parts) {
      if (!p.loose || p.gone) continue
      const b = p.body
      p.pos.copy(b.translation())
      p.quat.copy(b.rotation())
      if (!p.broken && (p.pos.distanceTo(p.p) > 0.48 || p.quat.angleTo(p.q) > 0.72)) this.dislodge(p, false)
      if (p.pos.y < -3.5 || p.pos.lengthSq() > 500) {
        this.dislodge(p, false)
        p.gone = true
        b.setEnabled(false)
        continue
      }
      if (p.pre && clacks < 3 && V().copy(b.linvel()).sub(p.pre).lengthSq() > 21) {
        this.fx('clack', p.pos, p.kind)
        clacks++
      }
      p.pre = null
    }
    if (Math.floor(this.age * 60) % 3 === 0) this.record()
    if (this.age > 3.55 && !this.fuses.length) {
      this.active = false
      for (let p of this.parts)
        if (p.loose && !p.gone) {
          if (Math.hypot(p.pos.x, p.pos.z) > 6.9 || p.pos.y < -0.22) {
            this.dislodge(p, false)
            p.gone = true
            p.body.setEnabled(false)
          } else p.body.sleep()
        }
      this.record()
    }
  }
  update(dt, rate) {
    if (this.rewinding) {
      this.reverse(dt)
      return
    }
    if (!this.active) return
    this.acc = Math.min(0.135, this.acc + dt * rate)
    while (this.acc >= 1 / 60 && this.active) {
      this.step()
      this.acc -= 1 / 60
    }
  }
}
