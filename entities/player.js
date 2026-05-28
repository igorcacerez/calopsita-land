import * as THREE from 'three'
import { lerp, lerpAngle } from '../utils/math.js'
import { getCameraForward, getCameraTheta } from '../core/engine.js'

const GRAVITY       = 28
const JUMP_VEL      = 12
const DBL_JUMP_VEL  = 9
const SPEED         = 5.5
const RUN_MULT      = 1.6
const MAX_FALL      = -25
const COYOTE_TIME   = 0.1
const JUMP_BUFFER   = 0.12

// ── Mesh builder ──────────────────────────────────────────────────────────────
function buildCalopsitaMesh() {
  const g = new THREE.Group()

  const toon = (hex, extra = {}) => new THREE.MeshToonMaterial({ color: hex, ...extra })

  // Body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), toon(0xFF8C00))
  body.scale.y = 0.92
  body.castShadow = true
  g.add(body)

  // Belly
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), toon(0xFFFACD))
  belly.position.set(0, -0.04, 0.2)
  g.add(belly)

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), toon(0xFF8C00))
  head.position.set(0, 0.52, 0)
  head.castShadow = true
  g.add(head)

  // Crest (3 cones)
  const crestGroup = new THREE.Group()
  crestGroup.position.set(0, 0.82, 0)
  const crestAngles = [-0.25, 0, 0.25]
  const crestColors = [0xFF6B35, 0xFFD700, 0xFF6B35]
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(
      new THREE.ConeGeometry(0.045, 0.3, 5),
      toon(crestColors[i])
    )
    c.rotation.z = crestAngles[i]
    c.position.y = 0.12
    crestGroup.add(c)
  }
  g.add(crestGroup)

  // Beak
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 5), toon(0xFFB300))
  beak.rotation.x = Math.PI / 2
  beak.position.set(0, 0.46, 0.28)
  g.add(beak)

  // Eyes
  const eyePositions = [[-0.13, 0.57, 0.22], [0.13, 0.57, 0.22]]
  for (const [x, y, z] of eyePositions) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), toon(0x1A1A2E))
    eye.position.set(x, y, z)
    g.add(eye)
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.025, 5, 5), toon(0xFFFFFF))
    shine.position.set(x + 0.02, y + 0.03, z + 0.05)
    g.add(shine)
  }

  // Wings
  const wingL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), toon(0xE67E00))
  wingL.scale.set(0.32, 0.65, 1)
  wingL.position.set(-0.42, 0, 0)
  wingL.castShadow = true
  g.add(wingL)
  const wingR = wingL.clone()
  wingR.position.set(0.42, 0, 0)
  g.add(wingR)

  // Legs
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.04, 0.2, 5),
      toon(0xE67E00)
    )
    leg.position.set(side * 0.15, -0.46, 0)
    g.add(leg)
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), toon(0xE67E00))
    foot.position.set(side * 0.15, -0.58, 0.05)
    foot.scale.z = 1.4
    g.add(foot)
  }

  // Store refs for animation
  g.userData = {
    wingL, wingR,
    body, head, crestGroup,
    legL: g.children.find((c, i) => i === 15),
    legR: g.children.find((c, i) => i === 17),
    _wingAnim: 0,
    _bobT: 0,
  }

  return g
}

// ── Player class ──────────────────────────────────────────────────────────────
export class Player {
  constructor() {
    this.position     = new THREE.Vector3(0, 2, 0)
    this.velocity     = new THREE.Vector3(0, 0, 0)
    this.mesh         = buildCalopsitaMesh()
    this.mesh.castShadow = true

    this.colliderW    = 0.7
    this.colliderH    = 1.1
    this.colliderD    = 0.7

    this.onGround     = false
    this.coyoteTimer  = 0
    this.jumpBuffer   = 0
    this.canDoubleJump = false
    this._usedDoubleJump = false

    this.lives        = 3
    this.coins        = 0
    this.score        = 0
    this.state        = 'idle'
    this.facing       = 0  // rotation Y

    this.isInvincible     = false
    this.invincibleTimer  = 0
    this._flickerTimer    = 0

    this.activePowerUp  = null
    this.powerUpTimer   = 0

    this._onDeath   = null
    this._onScore   = null

    this._respawnPos = new THREE.Vector3(0, 2, 0)
  }

  setCallbacks({ onDeath, onScore }) {
    this._onDeath = onDeath
    this._onScore = onScore
  }

  addScore(n) {
    this.score += n
    if (this._onScore) this._onScore(n, this.mesh.position.clone())
  }

  onFallDeath() { this.takeDamage(true) }

  takeDamage(fell = false) {
    if (this.isInvincible) return
    this.lives--
    if (this.lives <= 0) {
      this.state = 'dead'
      if (this._onDeath) this._onDeath()
      return
    }
    this.isInvincible    = true
    this.invincibleTimer = 2.0
    this._flickerTimer   = 0
    this.respawn()
  }

  respawn(pos) {
    const p = pos || this._respawnPos
    this.position.set(p.x, p.y + 0.5, p.z)
    this.velocity.set(0, 0, 0)
    this.state = 'idle'
    this.mesh.visible = true
  }

  setRespawnPoint(pos) {
    this._respawnPos.copy(pos)
  }

  activatePowerUp(type) {
    this.activePowerUp = type
    if (type === 'feather') {
      this.powerUpTimer  = 30
      this.canDoubleJump = true
    } else if (type === 'star') {
      this.powerUpTimer  = 8
      this.isInvincible  = true
      this.invincibleTimer = 8
    }
  }

  update(dt, inp, platforms) {
    // Power-up timer
    if (this.activePowerUp) {
      this.powerUpTimer -= dt
      if (this.powerUpTimer <= 0) {
        if (this.activePowerUp === 'feather') this.canDoubleJump = false
        this.activePowerUp = null
      }
    }

    // Invincibility
    if (this.isInvincible && this.activePowerUp !== 'star') {
      this.invincibleTimer -= dt
      if (this.invincibleTimer <= 0) {
        this.isInvincible = false
        this.mesh.visible = true
      } else {
        // Flicker
        this._flickerTimer += dt
        this.mesh.visible = Math.floor(this._flickerTimer / 0.08) % 2 === 0
      }
    }

    if (this.state === 'dead') return

    // ── Movement ──────────────────────────────────────────────────────────────
    const camTheta = getCameraTheta()
    const mx = inp.moveX
    const mz = inp.moveZ
    const speed = (inp.run ? SPEED * RUN_MULT : SPEED)

    // Rotate input by camera angle
    const cos = Math.cos(camTheta), sin = Math.sin(camTheta)
    const worldX =  mx * cos - mz * sin
    const worldZ =  mx * sin + mz * cos

    const moving = Math.abs(mx) > 0.01 || Math.abs(mz) > 0.01

    if (moving) {
      this.velocity.x = lerp(this.velocity.x, worldX * speed, 1 - Math.exp(-14 * dt))
      this.velocity.z = lerp(this.velocity.z, worldZ * speed, 1 - Math.exp(-14 * dt))
      this.facing = lerpAngle(this.facing, Math.atan2(worldX, worldZ), 1 - Math.exp(-12 * dt))
    } else {
      this.velocity.x = lerp(this.velocity.x, 0, 1 - Math.exp(-16 * dt))
      this.velocity.z = lerp(this.velocity.z, 0, 1 - Math.exp(-16 * dt))
    }

    // ── Jump logic ────────────────────────────────────────────────────────────
    if (this.onGround) {
      this.coyoteTimer = COYOTE_TIME
      this._usedDoubleJump = false
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt)
    }

    if (inp.jump) {
      this.jumpBuffer = JUMP_BUFFER
    } else {
      this.jumpBuffer = Math.max(0, this.jumpBuffer - dt)
    }

    const canJump = this.coyoteTimer > 0
    if (this.jumpBuffer > 0 && canJump) {
      this.velocity.y  = JUMP_VEL
      this.coyoteTimer = 0
      this.jumpBuffer  = 0
    } else if (inp.jump && !canJump && this.canDoubleJump && !this._usedDoubleJump) {
      this.velocity.y     = DBL_JUMP_VEL
      this._usedDoubleJump = true
    }

    // ── Gravity ───────────────────────────────────────────────────────────────
    this.velocity.y = Math.max(MAX_FALL, this.velocity.y - GRAVITY * dt)

    // ── Integrate ─────────────────────────────────────────────────────────────
    this.position.x += this.velocity.x * dt
    this.position.y += this.velocity.y * dt
    this.position.z += this.velocity.z * dt

    // ── State ─────────────────────────────────────────────────────────────────
    if (!this.onGround) {
      this.state = this.velocity.y > 0 ? 'jumping' : 'falling'
    } else if (moving) {
      this.state = inp.run ? 'running' : 'walking'
    } else {
      this.state = 'idle'
    }

    this._animate(dt, moving)

    // Apply to mesh
    this.mesh.position.copy(this.position)
    this.mesh.rotation.y = this.facing
  }

  _animate(dt, moving) {
    const ud = this.mesh.userData
    ud._bobT += dt

    // Wing flap
    if (moving || !this.onGround) {
      ud._wingAnim += dt * (moving ? 6 : 4)
      ud.wingL.rotation.z = Math.sin(ud._wingAnim) * 0.45 - 0.2
      ud.wingR.rotation.z = -Math.sin(ud._wingAnim) * 0.45 + 0.2
    } else {
      ud.wingL.rotation.z = lerp(ud.wingL.rotation.z, -0.15, 0.1)
      ud.wingR.rotation.z = lerp(ud.wingR.rotation.z,  0.15, 0.1)
    }

    // Idle bob
    if (this.state === 'idle') {
      this.mesh.position.y += Math.sin(ud._bobT * 2.5) * 0.018
    }

    // Jump stretch / squash
    const targetScaleY =
      this.state === 'jumping' ? 1.12 :
      this.state === 'falling' ? 0.88 : 1.0

    ud.body.scale.y = lerp(ud.body.scale.y, targetScaleY, 1 - Math.exp(-12 * dt))
    ud.head.scale.y = lerp(ud.head.scale.y, targetScaleY, 1 - Math.exp(-12 * dt))
  }
}
