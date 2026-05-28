import * as THREE from 'three'

export function clamp(v, min, max) { return Math.max(min, Math.min(max, v)) }
export function lerp(a, b, t) { return a + (b - a) * t }
export function lerpAngle(a, b, t) {
  let diff = b - a
  while (diff > Math.PI)  diff -= Math.PI * 2
  while (diff < -Math.PI) diff += Math.PI * 2
  return a + diff * t
}

export class AABB {
  constructor(cx, cy, cz, hw, hh, hd) {
    this.minX = cx - hw; this.maxX = cx + hw
    this.minY = cy - hh; this.maxY = cy + hh
    this.minZ = cz - hd; this.maxZ = cz + hd
  }

  static fromCenterSize(cx, cy, cz, w, h, d) {
    return new AABB(cx, cy, cz, w / 2, h / 2, d / 2)
  }

  intersects(other) {
    return this.maxX > other.minX && this.minX < other.maxX &&
           this.maxY > other.minY && this.minY < other.maxY &&
           this.maxZ > other.minZ && this.minZ < other.maxZ
  }

  // Returns penetration vector (shortest axis) or null
  getPenetration(other) {
    if (!this.intersects(other)) return null
    const ox = Math.min(this.maxX - other.minX, other.maxX - this.minX)
    const oy = Math.min(this.maxY - other.minY, other.maxY - this.minY)
    const oz = Math.min(this.maxZ - other.minZ, other.maxZ - this.minZ)
    if (oy <= ox && oy <= oz) return new THREE.Vector3(0, this.minY < other.minY ? -oy : oy, 0)
    if (ox <= oz)             return new THREE.Vector3(this.minX < other.minX ? -ox : ox, 0, 0)
    return new THREE.Vector3(0, 0, this.minZ < other.minZ ? -oz : oz)
  }

  translate(dx, dy, dz) {
    this.minX += dx; this.maxX += dx
    this.minY += dy; this.maxY += dy
    this.minZ += dz; this.maxZ += dz
    return this
  }
}
