import * as THREE from 'three'
import { lerp } from '../utils/math.js'

function buildParrotMesh() {
  const g = new THREE.Group()
  const toon = hex => new THREE.MeshToonMaterial({ color: hex })

  // Body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.35, 9, 8), toon(0x2E7D32))
  body.scale.y = 0.88
  body.castShadow = true
  g.add(body)

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 9, 8), toon(0x2E7D32))
  head.position.set(0, 0.44, 0.04)
  head.castShadow = true
  g.add(head)

  // Beak top
  const beakTop = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 6), toon(0xFF8F00))
  beakTop.rotation.x = Math.PI / 2 + 0.5
  beakTop.position.set(0, 0.38, 0.24)
  g.add(beakTop)

  // Beak bottom
  const beakBot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.12), toon(0xFF8F00))
  beakBot.position.set(0, 0.32, 0.26)
  g.add(beakBot)

  // Wings
  const wingL = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), toon(0xE53935))
  wingL.scale.set(1.1, 0.6, 0.28)
  wingL.position.set(-0.38, 0, 0.0)
  wingL.castShadow = true
  g.add(wingL)

  const wingR = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), toon(0x1565C0))
  wingR.scale.set(1.1, 0.6, 0.28)
  wingR.position.set(0.38, 0, 0.0)
  wingR.castShadow = true
  g.add(wingR)

  // Tail feathers
  const tailColors = [0xE53935, 0x1565C0, 0xFFD700]
  for (let i = 0; i < 3; i++) {
    const tail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.01, 0.45, 5),
      toon(tailColors[i])
    )
    tail.rotation.x = -Math.PI / 2 + (i - 1) * 0.25
    tail.rotation.z = (i - 1) * 0.2
    tail.position.set((i - 1) * 0.1, -0.05, -0.28)
    g.add(tail)
  }

  // Eyes
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 7), toon(0xFFEB3B))
    eye.position.set(side * 0.14, 0.5, 0.18)
    g.add(eye)
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 5, 5), toon(0x1A1A2E))
    pupil.position.set(side * 0.14, 0.5, 0.235)
    g.add(pupil)
  }

  g.userData = { wingL, wingR, body, head, _wingT: 0, _dieT: 0 }
  return g
}

// ── Enemy FSM ─────────────────────────────────────────────────────────────────
export class Enemy {
  constructor(x, y, z, wpOffset = 2) {
    this.position  = new THREE.Vector3(x, y, z)
    this.velocity  = new THREE.Vector3()
    this.mesh      = buildParrotMesh()
    this.mesh.position.copy(this.position)

    this.state     = 'patrol'
    this.active    = true

    this.wpA       = new THREE.Vector3(x - wpOffset, y, z)
    this.wpB       = new THREE.Vector3(x + wpOffset, y, z)
    this._goingToB = true   // flag-based waypoint tracking (avoids reference bugs)

    this.attackCooldown = 0
    this._facing        = 0

    this.colliderW = 0.9
    this.colliderH = 0.9
    this.colliderD = 0.9
    this._removeCallback = null
  }

  onRemove(cb) { this._removeCallback = cb }

  takeDamage() {
    if (this.state === 'dead') return
    this.state = 'dead'
    this.mesh.userData._dieT = 0
  }

  update(dt, playerPos, platforms) {
    if (!this.active) return

    const ud = this.mesh.userData
    ud._wingT += dt

    switch (this.state) {
      case 'patrol': this._patrol(dt, playerPos); break
      case 'chase':  this._chase(dt, playerPos, platforms); break
      case 'attack': this._attack(dt); break
      case 'dead':   this._die(dt); return
    }

    this.mesh.position.copy(this.position)
    this.mesh.rotation.y = lerp(this.mesh.rotation.y, this._facing, 0.15)
  }

  _patrol(dt, playerPos) {
    const speed  = 1.5
    const target = this._goingToB ? this.wpB : this.wpA
    const dx     = target.x - this.position.x
    const dz     = target.z - this.position.z
    const len    = Math.sqrt(dx * dx + dz * dz)

    if (len < 0.3) {
      this._goingToB = !this._goingToB
    } else {
      this.position.x += (dx / len) * speed * dt
      this.position.z += (dz / len) * speed * dt
      this._facing = Math.atan2(dx, dz)
    }

    this._animWings(dt, 2.5)

    const dist = this.position.distanceTo(playerPos)
    if (dist < 8) this.state = 'chase'
  }

  _chase(dt, playerPos, platforms) {
    const speed = 3.5
    const dir   = new THREE.Vector3().subVectors(playerPos, this.position)
    dir.y = 0
    const dist  = dir.length()

    if (dist > 12) { this.state = 'patrol'; return }
    if (dist < 0.7) { this.state = 'attack'; this.attackCooldown = 1.2; return }

    dir.normalize()
    // Simple edge check: cast downward slightly ahead
    const nextX = this.position.x + dir.x * 0.6
    const nextZ = this.position.z + dir.z * 0.6
    const hasGround = platforms && platforms.some(p => {
      const ax = p.aabb
      return nextX > ax.minX && nextX < ax.maxX &&
             (this.position.y - 0.8) > ax.minY &&
             (this.position.y - 0.8) < ax.maxY + 0.6
    })

    if (platforms && !hasGround) {
      // Don't walk off edge
      this._animWings(dt, 4)
      return
    }

    this.position.x += dir.x * speed * dt
    this.position.z += dir.z * speed * dt
    this._facing = Math.atan2(dir.x, dir.z)
    this._animWings(dt, 4)
  }

  _attack(dt) {
    // Spread wings wide while cooldown runs
    const ud = this.mesh.userData
    ud.wingL.rotation.z = Math.sin(ud._wingT * 8) * 0.8 - 0.6
    ud.wingR.rotation.z = -Math.sin(ud._wingT * 8) * 0.8 + 0.6
    this.attackCooldown -= dt
    if (this.attackCooldown <= 0) this.state = 'chase'
  }

  _die(dt) {
    const ud = this.mesh.userData
    ud._dieT += dt
    this.mesh.rotation.z += dt * 8
    this.mesh.scale.setScalar(Math.max(0, 1 - ud._dieT / 0.5))
    if (ud._dieT >= 0.55) {
      this.active = false
      this.mesh.visible = false
      if (this._removeCallback) this._removeCallback(this)
    }
  }

  _animWings(dt, freq) {
    const ud = this.mesh.userData
    ud.wingL.rotation.z = Math.sin(ud._wingT * freq) * 0.4 - 0.2
    ud.wingR.rotation.z = -Math.sin(ud._wingT * freq) * 0.4 + 0.2
  }
}
