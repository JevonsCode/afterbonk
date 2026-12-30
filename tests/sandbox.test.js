import test from 'node:test'
import assert from 'node:assert/strict'
import { Euler, Quaternion } from 'three'
import { V } from '../math.js'
import { boot, Breaker } from '../engine.js'
import { landsA } from '../lands-a.js'
import { landsB } from '../lands-b.js'
import { landsC } from '../lands-c.js'

await boot()
const worlds = [...landsA, ...landsB, ...landsC]
const target = V(0, -0.12, -1).normalize()
function pieces(model) {
  const a = []
  model.build((x, y, z, w, h, d, col, o = {}) => {
    const p = V(x, y, z),
      q = new Quaternion().setFromEuler(new Euler(o.rx || 0, o.ry || 0, o.rz || 0))
    const t = {
      p,
      q,
      pos: p.clone(),
      quat: q.clone(),
      id: a.length,
      sz: V(w, h, d),
      col,
      kind: o.kind || 'wood',
      shape: o.shape || 'box',
    }
    a.push(t)
    return t
  })
  return a
}
function advance(b, n) {
  for (let i = 0; i < n; i++) b.update(1 / 60, 1)
}
function intact(b) {
  assert.equal(b.total, 0)
  for (const p of b.parts) {
    assert.equal(p.broken || p.gone || p.loose || p.spent, false)
    assert(p.pos.distanceTo(p.p) < 1e-5)
    assert(p.body.isFixed())
    assert(p.body.isEnabled())
    assert(p.quat.angleTo(p.q) < 1e-6)
  }
}
test('24 architectural builds in six worlds', () => {
  assert.equal(new Set(worlds.map((a) => a.name)).size, 24)
  const themes = new Set(worlds.map((a) => a.theme))
  assert.equal(themes.size, 6)
  for (const k of themes) assert.equal(worlds.filter((a) => a.theme === k).length, 4)
})
test('two targets share a single reversible impact', () => {
  const b = new Breaker(() => {})
  const parts = pieces(worlds[0])
  b.load(parts, worlds[0].theme)
  const a = parts[0]
  const other = parts.find(p => p.p.distanceTo(a.p) > 2)
  assert.ok(other)
  b.fire(a, a.p.clone(), target, 0.82, 0)
  b.strike(other, other.p.clone(), target, 0.91, 0)
  advance(b, 36)
  assert.equal(b.history.length, 1)
  assert(a.loose && other.loose)
  assert(b.rewind())
  advance(b, 55)
  intact(b)
  b.world.free()
})
for (const [i, m] of worlds.entries()) {
  test(m.name + ' • settle and restore', () => {
    const b = new Breaker(() => {})
    const parts = pieces(m)
    assert(parts.length >= 40)
    for (const p of parts) assert(p.sz.toArray().every((x) => Number.isFinite(x) && x > 0))
    const gold = parts.find((p) => p.kind === 'pop')
    assert(gold)
    b.load(parts, m.theme)
    b.fire(gold, gold.p.clone(), target, 0.92, i % 3)
    advance(b, 23)
    assert(gold.spent)
    let p = parts.find((p) => !p.loose)
    if (p) b.fire(p, p.p.clone(), target, 0.9, 0, true)
    advance(b, 250)
    assert(!b.active)
    assert(b.total > 0 && b.total <= parts.length)
    assert.equal(b.history.length, 1)
    for (const k of parts) assert(k.pos.toArray().every(Number.isFinite))
    assert(b.rewind())
    advance(b, 53)
    intact(b)
    assert.equal(b.rewind(), false)
    b.world.free()
  })
}
test('pull, in-flight hit, undo twice across a running simulation', () => {
  const b = new Breaker(() => {})
  b.load(pieces(worlds[0]))
  const p = b.parts.find((p) => p.kind === 'pop')
  b.fling(p, V(1, 3, 1))
  advance(b, 17)
  const saved = b.parts.map((t) => t.pos.clone())
  const other = b.parts.find((t) => !t.broken)
  b.fire(other, other.pos.clone(), target, 0.89, 0)
  advance(b, 100)
  assert(b.rewind())
  advance(b, 49)
  assert.equal(b.active, true)
  for (const a of b.parts) assert(a.pos.distanceTo(saved[a.id]) < 0.0001)
  assert(b.rewind())
  advance(b, 49)
  intact(b)
  b.world.free()
})
test('eight retained shots even with repeated, overlapping volleys', () => {
  const b = new Breaker(() => {})
  b.load(pieces(worlds[17]))
  for (let i = 0; i < 12; i++) {
    const k = b.parts[i]
    b.fire(k, k.p.clone(), target, 0.4, i % 3)
    advance(b, 2)
  }
  assert.equal(b.history.length, 8)
  for (let i = 0; i < 8; i++) {
    assert(b.rewind())
    advance(b, 49)
  }
  assert(!b.rewind())
  advance(b, 300)
  assert(!b.active)
  b.world.free()
})
test('manual rewind reserves exactly one echo, automatic rescue reserves none', () => {
  const fx = []
  const b = new Breaker((kind) => fx.push(kind))
  b.load(pieces(worlds[0]))
  const p = b.parts.find((p) => p.kind === 'pop'),
    q = b.parts.find((p) => p.kind === 'wood' && p.p.y > 4)
  b.fire(p, p.p.clone(), target, 0.8, 0)
  advance(b, 30)
  b.rewind()
  advance(b, 50)
  intact(b)
  assert(b.echo.pos.distanceTo(p.p) < 0.01)
  b.fire(q, q.p.clone(), target, 0.76, 0)
  assert(!b.echo)
  advance(b, 64)
  assert.equal(fx.filter((s) => s === 'echo').length, 1)
  assert(fx.includes('split'))
  assert(p.spent)
  assert.equal(b.history.length, 1)
  b.rewind(false)
  advance(b, 50)
  intact(b)
  assert(!b.echo)
  b.world.free()
})
