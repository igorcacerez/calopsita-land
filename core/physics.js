import * as THREE from 'three'
import { AABB } from '../utils/math.js'

const STOMP_BOUNCE = 7
const FALL_DEATH_Y = -15

export function buildAABB(pos, w, h, d) {
  return AABB.fromCenterSize(pos.x, pos.y, pos.z, w, h, d)
}

export function resolvePlatforms(entity, platforms) {
  entity.onGround = false
  const eBox = buildAABB(entity.position, entity.colliderW, entity.colliderH, entity.colliderD)

  for (const plat of platforms) {
    if (!plat.active) continue
    const pBox = plat.aabb
    const pen  = eBox.getPenetration(pBox)
    if (!pen) continue

    entity.position.x += pen.x
    entity.position.y += pen.y
    entity.position.z += pen.z

    if (pen.y > 0) {
      entity.onGround   = true
      entity.velocity.y = 0
      // Transfer horizontal velocity from moving platforms
      if (plat.velocity) {
        entity.position.x += plat.velocity.x * (1/60)
        entity.position.z += plat.velocity.z * (1/60)
      }
    } else if (pen.y < 0) {
      entity.velocity.y = Math.min(entity.velocity.y, 0)
    } else {
      if (pen.x !== 0) entity.velocity.x = 0
      if (pen.z !== 0) entity.velocity.z = 0
    }

    // Recalc box after correction
    eBox.minX = entity.position.x - entity.colliderW / 2
    eBox.maxX = entity.position.x + entity.colliderW / 2
    eBox.minY = entity.position.y - entity.colliderH / 2
    eBox.maxY = entity.position.y + entity.colliderH / 2
    eBox.minZ = entity.position.z - entity.colliderD / 2
    eBox.maxZ = entity.position.z + entity.colliderD / 2
  }

  if (entity.position.y < FALL_DEATH_Y && entity.onFallDeath) {
    entity.onFallDeath()
  }
}

export function resolveEnemies(player, enemies) {
  if (player.isInvincible) return
  const pBox = buildAABB(player.position, player.colliderW, player.colliderH, player.colliderD)

  for (const enemy of enemies) {
    if (enemy.state === 'dead' || !enemy.active) continue
    const eBox = buildAABB(enemy.position, 0.9, 0.9, 0.9)
    if (!pBox.intersects(eBox)) continue

    // Stomp detection: player falling and above enemy center
    const playerBottom = player.position.y - player.colliderH / 2
    const enemyTop     = enemy.position.y + 0.3
    if (player.velocity.y < -1.0 && playerBottom >= enemyTop - 0.4) {
      enemy.takeDamage()
      player.velocity.y = STOMP_BOUNCE
      player.addScore(200)
    } else {
      player.takeDamage()
    }
  }
}

export function resolveItems(player, items, onCollect) {
  const pPos = player.position
  for (const item of items) {
    if (!item.active) continue
    const dist = pPos.distanceTo(item.position)
    if (dist < 0.9) {
      item.collect()
      onCollect(item)
    }
  }
}

export function resolveCheckpoints(player, checkpoints, onActivate) {
  const pPos = player.position
  for (const cp of checkpoints) {
    if (cp.activated) continue
    const dist = pPos.distanceTo(cp.position)
    if (dist < 1.5) {
      cp.activate()
      onActivate(cp)
    }
  }
}

export function resolveGoal(player, goal, onReach) {
  if (!goal || goal.reached) return
  const dist = player.position.distanceTo(goal.position)
  if (dist < 1.5) {
    goal.reached = true
    onReach()
  }
}
