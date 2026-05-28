// Verification script using puppeteer-core + system Chrome
import puppeteer from '/tmp/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js'

const CHROME = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
const URL    = 'http://localhost:3000'

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
})

const page = await browser.newPage()
page.setViewport({ width: 1280, height: 720 })

// Collect console messages & errors
const consoleLogs = []
const pageErrors  = []
page.on('console', m => consoleLogs.push(`[${m.type()}] ${m.text()}`))
page.on('pageerror', e => pageErrors.push(e.message))

console.log('Navigating to', URL)
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 15000 })
await new Promise(r => setTimeout(r, 3000))  // wait for fonts + Three.js init

// Screenshot 1: title screen
await page.screenshot({ path: '/tmp/screen-title.png', fullPage: false })
console.log('Screenshot 1 saved: /tmp/screen-title.png')

// Check title screen elements
const titleVisible  = await page.$eval('#screen-title', el => !el.classList.contains('hidden')).catch(() => false)
const logoText      = await page.$eval('#title-logo', el => el.textContent).catch(() => 'NOT FOUND')
const btnVisible    = await page.$eval('#btn-play', el => el.offsetParent !== null).catch(() => false)
const starCount     = await page.$$eval('.star-particle', els => els.length).catch(() => 0)

console.log('\n--- TITLE SCREEN ---')
console.log('Title visible:', titleVisible)
console.log('Logo text:',     logoText.replace(/\n/g, ' '))
console.log('Play btn visible:', btnVisible)
console.log('Star particles:', starCount)

// Click JOGAR
await page.click('#btn-play')
await new Promise(r => setTimeout(r, 2000))

// Screenshot 2: in-game
await page.screenshot({ path: '/tmp/screen-game.png', fullPage: false })
console.log('\nScreenshot 2 saved: /tmp/screen-game.png')

// Check HUD
const hudVisible     = await page.$eval('#hud', el => !el.classList.contains('hidden')).catch(() => false)
const livesText      = await page.$eval('#hud-lives', el => el.textContent).catch(() => 'N/A')
const timerText      = await page.$eval('#hud-timer', el => el.textContent).catch(() => 'N/A')
const scoreText      = await page.$eval('#hud-score', el => el.textContent).catch(() => 'N/A')
const canvasEl       = await page.$('#game-canvas')
const canvasPresent  = !!canvasEl

console.log('\n--- IN-GAME STATE ---')
console.log('HUD visible:', hudVisible)
console.log('Lives:', livesText)
console.log('Timer:', timerText)
console.log('Score:', scoreText)
console.log('Canvas present:', canvasPresent)

// Check for JS errors
console.log('\n--- CONSOLE LOGS (first 20) ---')
consoleLogs.slice(0, 20).forEach(l => console.log(' ', l))

console.log('\n--- PAGE ERRORS ---')
if (pageErrors.length === 0) console.log('  (none)')
pageErrors.forEach(e => console.log(' ❌', e))

// Press W (move forward) and Space (jump)
console.log('\n--- INPUT TEST ---')
await page.keyboard.down('KeyW')
await new Promise(r => setTimeout(r, 500))
await page.keyboard.up('KeyW')
await page.keyboard.press('Space')
await new Promise(r => setTimeout(r, 1000))

await page.screenshot({ path: '/tmp/screen-moving.png', fullPage: false })
console.log('Screenshot 3 (post-movement) saved: /tmp/screen-moving.png')

// Grab player position from window if accessible
const playerPos = await page.evaluate(() => {
  // Try to access debug info
  return {
    windowKeys: Object.keys(window).filter(k => k.toLowerCase().includes('player') || k.toLowerCase().includes('game')).slice(0, 5)
  }
})
console.log('Window debug keys:', playerPos.windowKeys)

// Test Escape (pause)
await page.keyboard.press('Escape')
await new Promise(r => setTimeout(r, 500))
const pauseVisible = await page.$eval('#screen-pause', el => !el.classList.contains('hidden')).catch(() => false)
console.log('Pause screen visible after ESC:', pauseVisible)

await page.screenshot({ path: '/tmp/screen-pause.png', fullPage: false })
console.log('Screenshot 4 (pause) saved: /tmp/screen-pause.png')

await browser.close()

console.log('\n=== SUMMARY ===')
const pass = titleVisible && btnVisible && hudVisible && canvasPresent && pageErrors.length === 0
console.log('VERDICT:', pass ? 'PASS' : 'FAIL')
