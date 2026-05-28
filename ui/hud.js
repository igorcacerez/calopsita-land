const els = {}
const dirty = {}
let _prev = {}

export function initHUD() {
  els.lives    = document.getElementById('hud-lives')
  els.coins    = document.getElementById('hud-coins-count')
  els.score    = document.getElementById('hud-score')
  els.timer    = document.getElementById('hud-timer')
  els.powerup  = document.getElementById('hud-powerup')
  els.hud      = document.getElementById('hud')
  _prev = {}
}

export function showHUD()  { els.hud.classList.remove('hidden') }
export function hideHUD()  { els.hud.classList.add('hidden') }

export function updateHUD(player, timeLeft) {
  // Lives
  if (player.lives !== _prev.lives) {
    _prev.lives = player.lives
    els.lives.innerHTML = ''
    for (let i = 0; i < 3; i++) {
      const s = document.createElement('span')
      s.textContent = '♥'
      s.style.color  = i < player.lives ? '#E8231A' : '#555'
      s.style.marginRight = '3px'
      els.lives.appendChild(s)
    }
  }

  // Coins
  if (player.coins !== _prev.coins) {
    _prev.coins = player.coins
    els.coins.textContent = `×${String(player.coins).padStart(2, '0')}`
  }

  // Score
  if (player.score !== _prev.score) {
    _prev.score = player.score
    els.score.textContent = String(player.score).padStart(6, '0')
  }

  // Timer
  const t = Math.ceil(timeLeft)
  if (t !== _prev.timer) {
    _prev.timer = t
    els.timer.textContent = String(t).padStart(3, '0')
    els.timer.classList.toggle('urgent', t < 60)
  }

  // Power-up badge
  if (player.activePowerUp !== _prev.powerUp) {
    _prev.powerUp = player.activePowerUp
    if (player.activePowerUp) {
      const icons = { star: '⭐ ESTRELA', feather: '🪶 PENA' }
      els.powerup.textContent = icons[player.activePowerUp] || player.activePowerUp
      els.powerup.classList.remove('hidden')
    } else {
      els.powerup.classList.add('hidden')
    }
  }
}
