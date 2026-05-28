const container = document.getElementById('notifications')

export function spawnScorePopup(worldPos, value, camera, canvas) {
  // Project 3D position to 2D screen
  const vec = worldPos.clone()
  vec.project(camera)
  const x = (vec.x * 0.5 + 0.5) * canvas.clientWidth
  const y = (-vec.y * 0.5 + 0.5) * canvas.clientHeight

  const el = document.createElement('div')
  el.className = 'score-popup'
  el.textContent = `+${value}`
  el.style.left = `${x}px`
  el.style.top  = `${y}px`
  container.appendChild(el)
  setTimeout(() => el.remove(), 1200)
}

export function spawnFlash(color = 'rgba(255,0,0,0.35)') {
  const el = document.createElement('div')
  el.className = 'flash-overlay'
  el.style.background = color
  container.appendChild(el)
  setTimeout(() => el.remove(), 450)
}

export function spawnCheckpointBanner() {
  const el = document.createElement('div')
  el.className = 'checkpoint-banner'
  el.textContent = '✔ CHECKPOINT!'
  container.appendChild(el)
  setTimeout(() => el.remove(), 2100)
}

export function spawnItemBanner(text) {
  const el = document.createElement('div')
  el.className = 'checkpoint-banner'
  el.style.top = '42%'
  el.textContent = text
  container.appendChild(el)
  setTimeout(() => el.remove(), 1800)
}
