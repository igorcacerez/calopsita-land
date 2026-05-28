const keys = {}
const _justPressed  = {}
const _justReleased = {}
const _queue = { pressed: [], released: [] }

window.addEventListener('keydown', e => {
  if (!keys[e.code]) _queue.pressed.push(e.code)
  keys[e.code] = true
  // Prevent scrolling with arrow keys / space
  if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault()
})

window.addEventListener('keyup', e => {
  if (keys[e.code]) _queue.released.push(e.code)
  keys[e.code] = false
})

export const input = {
  update() {
    for (const k in _justPressed)  delete _justPressed[k]
    for (const k in _justReleased) delete _justReleased[k]
    for (const k of _queue.pressed)  _justPressed[k]  = true
    for (const k of _queue.released) _justReleased[k] = true
    _queue.pressed.length = 0
    _queue.released.length = 0
  },
  isDown(code)      { return !!keys[code] },
  wasPressed(code)  { return !!_justPressed[code] },
  wasReleased(code) { return !!_justReleased[code] },

  get moveX() {
    return (this.isDown('KeyD') || this.isDown('ArrowRight') ? 1 : 0)
         - (this.isDown('KeyA') || this.isDown('ArrowLeft')  ? 1 : 0)
  },
  get moveZ() {
    return (this.isDown('KeyS') || this.isDown('ArrowDown')  ? 1 : 0)
         - (this.isDown('KeyW') || this.isDown('ArrowUp')    ? 1 : 0)
  },
  get jump()    { return this.wasPressed('Space') },
  get run()     { return this.isDown('ShiftLeft') || this.isDown('ShiftRight') },
  get pause()   { return this.wasPressed('Escape') },
}
