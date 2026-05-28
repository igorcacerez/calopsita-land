// ── Screen manager ────────────────────────────────────────────────────────────
const screens = {}

export function initScreens(callbacks) {
  screens.title    = document.getElementById('screen-title')
  screens.howto    = document.getElementById('screen-howto')
  screens.pause    = document.getElementById('screen-pause')
  screens.gameover = document.getElementById('screen-gameover')
  screens.victory  = document.getElementById('screen-victory')

  // Star particles on title
  _spawnTitleStars()

  // Buttons
  document.getElementById('btn-play').addEventListener('click', callbacks.onPlay)
  document.getElementById('btn-howto').addEventListener('click', () => showScreen('howto'))
  document.getElementById('btn-howto-back').addEventListener('click', () => showScreen('title'))

  document.getElementById('btn-resume').addEventListener('click', callbacks.onResume)
  document.getElementById('btn-restart').addEventListener('click', callbacks.onRestart)
  document.getElementById('btn-menu').addEventListener('click', callbacks.onMenu)

  document.getElementById('btn-gameover-restart').addEventListener('click', callbacks.onRestart)
  document.getElementById('btn-gameover-menu').addEventListener('click', callbacks.onMenu)

  document.getElementById('btn-victory-restart').addEventListener('click', callbacks.onRestart)
  document.getElementById('btn-victory-menu').addEventListener('click', callbacks.onMenu)
}

export function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.add('hidden'))
  if (name && screens[name]) screens[name].classList.remove('hidden')
}

export function hideAllScreens() {
  Object.values(screens).forEach(s => s.classList.add('hidden'))
}

export function showGameOver(score) {
  document.getElementById('gameover-score').textContent = String(score).padStart(6, '0')
  showScreen('gameover')
}

export function showVictory(score) {
  document.getElementById('victory-score').textContent = String(score).padStart(6, '0')
  showScreen('victory')
}

function _spawnTitleStars() {
  const container = document.getElementById('star-container')
  if (!container) return
  const symbols = ['★', '✦', '✶', '⭐', '✨']
  for (let i = 0; i < 22; i++) {
    const el = document.createElement('div')
    el.className = 'star-particle'
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)]
    el.style.setProperty('--dur',   `${3 + Math.random() * 5}s`)
    el.style.setProperty('--delay', `${Math.random() * 5}s`)
    el.style.left     = `${Math.random() * 100}%`
    el.style.top      = `${60 + Math.random() * 50}%`
    el.style.fontSize = `${0.7 + Math.random() * 1.2}rem`
    container.appendChild(el)
  }
}
