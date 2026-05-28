import * as THREE from 'three'

function toon(hex, extra = {}) {
  return new THREE.MeshToonMaterial({ color: hex, ...extra })
}

function buildCoinMesh() {
  const g = new THREE.Group()
  const torus = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.07, 8, 20), toon(0xFFD700))
  torus.castShadow = true
  g.add(torus)
  const inner = new THREE.Mesh(new THREE.CircleGeometry(0.13, 8), toon(0xFFEB3B))
  g.add(inner)
  return g
}

function buildStarMesh() {
  const g = new THREE.Group()
  const oct = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    toon(0xFFD700, { emissive: 0xFFAA00, emissiveIntensity: 0.3 })
  )
  oct.castShadow = true
  g.add(oct)
  return g
}

function buildFeatherMesh() {
  const g = new THREE.Group()
  const angles = [-0.3, 0, 0.3]
  for (const a of angles) {
    const f = new THREE.Mesh(
      new THREE.ConeGeometry(0.06, 0.38, 5),
      toon(0xFFFFFF)
    )
    f.rotation.z = a
    f.position.y = 0.1
    g.add(f)
  }
  return g
}

function buildFruitMesh() {
  const g = new THREE.Group()
  const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), toon(0xFF8C00))
  fruit.castShadow = true
  g.add(fruit)
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.08, 5, 5), toon(0x2E7D32))
  leaf.position.set(0.05, 0.24, 0)
  leaf.scale.set(1, 0.4, 0.6)
  g.add(leaf)
  return g
}

// ── Item class ────────────────────────────────────────────────────────────────
export class Item {
  constructor(x, y, z, type) {
    this.position = new THREE.Vector3(x, y, z)
    this.type     = type
    this.active   = true
    this._t       = Math.random() * Math.PI * 2

    this.mesh = type === 'coin'    ? buildCoinMesh()    :
                type === 'star'    ? buildStarMesh()    :
                type === 'feather' ? buildFeatherMesh() : buildFruitMesh()

    this.mesh.position.copy(this.position)
    this._baseY = y
  }

  update(dt) {
    if (!this.active) return
    this._t += dt

    switch (this.type) {
      case 'coin':
        this.mesh.rotation.y += dt * 2.2
        break
      case 'star':
        this.mesh.rotation.y += dt * 1.8
        this.mesh.rotation.x += dt * 0.9
        this.mesh.scale.setScalar(1 + Math.sin(this._t * 3) * 0.08)
        break
      case 'feather':
        this.mesh.position.y = this._baseY + Math.sin(this._t * 2) * 0.15
        this.mesh.rotation.y += dt * 1.2
        break
      case 'fruit':
        this.mesh.rotation.y += dt * 0.9
        this.mesh.position.y = this._baseY + Math.sin(this._t * 2.5) * 0.1
        break
    }
  }

  collect() {
    if (!this.active) return
    this.active = false
    this._spawnParticles()
    this.mesh.visible = false
  }

  _spawnParticles() {
    const color = this.type === 'coin' ? 0xFFD700 :
                  this.type === 'star' ? 0xFFFF00 :
                  this.type === 'feather' ? 0xFFFFFF : 0xFF8C00
    // 5 tiny spheres dispersing
    for (let i = 0; i < 5; i++) {
      const p = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 4, 4),
        new THREE.MeshToonMaterial({ color })
      )
      p.position.copy(this.position)
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 3,
        Math.random() * 3 + 1,
        (Math.random() - 0.5) * 3
      )
      // Animate via requestAnimationFrame (self-contained)
      const start = performance.now()
      const scene = this.mesh.parent
      if (scene) {
        scene.add(p)
        const animP = () => {
          const t = (performance.now() - start) / 1000
          p.position.x = this.position.x + vel.x * t
          p.position.y = this.position.y + vel.y * t - 4.5 * t * t
          p.position.z = this.position.z + vel.z * t
          p.material.opacity = Math.max(0, 1 - t / 0.6)
          p.material.transparent = true
          if (t < 0.6) requestAnimationFrame(animP)
          else scene.remove(p)
        }
        requestAnimationFrame(animP)
      }
    }
  }
}
