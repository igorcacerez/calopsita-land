const puppeteer = require('puppeteer-core')

const CHROME = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
const URL    = 'http://localhost:7777';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security', '--disable-features=VizDisplayCompositor']
  })

  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 720 })

  const consoleLogs = []
  const pageErrors  = []
  page.on('console', m => consoleLogs.push(`[${m.type()}] ${m.text()}`))
  page.on('pageerror', e => pageErrors.push(e.message))

  console.log('Navigating to', URL)
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 15000 })
  await new Promise(r => setTimeout(r, 4000))

  await page.screenshot({ path: 'C:\\Users\\sn1081503\\Downloads\\joguinho\\screen-title.png' })
  console.log('Screenshot 1: screen-title.png')

  const titleVisible = await page.$eval('#screen-title', el => !el.classList.contains('hidden')).catch(() => false)
  const logoText     = await page.$eval('#title-logo',   el => el.textContent.trim()).catch(() => 'NOT FOUND')
  const btnVisible   = await page.$eval('#btn-play',     el => el.offsetParent !== null).catch(() => false)
  const starCount    = await page.$$eval('.star-particle', els => els.length).catch(() => 0)

  console.log('\n--- TITLE SCREEN ---')
  console.log('Title visible:', titleVisible)
  console.log('Logo text:', logoText.replace(/\n/g, ' / '))
  console.log('Play button visible:', btnVisible)
  console.log('Star particles:', starCount)

  await page.click('#btn-play')
  await new Promise(r => setTimeout(r, 3000))

  await page.screenshot({ path: 'C:\\Users\\sn1081503\\Downloads\\joguinho\\screen-game.png' })
  console.log('Screenshot 2: screen-game.png')

  const hudVisible  = await page.$eval('#hud', el => !el.classList.contains('hidden')).catch(() => false)
  const livesText   = await page.$eval('#hud-lives',       el => el.textContent.trim()).catch(() => 'N/A')
  const timerText   = await page.$eval('#hud-timer',       el => el.textContent.trim()).catch(() => 'N/A')
  const scoreText   = await page.$eval('#hud-score',       el => el.textContent.trim()).catch(() => 'N/A')
  const gamePaused  = await page.$eval('#screen-pause',    el => !el.classList.contains('hidden')).catch(() => false)
  const gameoverVis = await page.$eval('#screen-gameover', el => !el.classList.contains('hidden')).catch(() => false)

  console.log('\n--- IN-GAME STATE ---')
  console.log('HUD visible:', hudVisible)
  console.log('Lives:', livesText)
  console.log('Timer:', timerText)
  console.log('Score:', scoreText)
  console.log('Pause visible:', gamePaused)
  console.log('Gameover visible:', gameoverVis)

  // Test movement
  await page.keyboard.down('KeyW')
  await new Promise(r => setTimeout(r, 600))
  await page.keyboard.up('KeyW')
  await new Promise(r => setTimeout(r, 200))
  await page.keyboard.press('Space')
  await new Promise(r => setTimeout(r, 1200))

  await page.screenshot({ path: 'C:\\Users\\sn1081503\\Downloads\\joguinho\\screen-moving.png' })
  console.log('Screenshot 3: screen-moving.png')

  await page.keyboard.press('Escape')
  await new Promise(r => setTimeout(r, 600))
  const pauseNow = await page.$eval('#screen-pause', el => !el.classList.contains('hidden')).catch(() => false)
  console.log('Pause after ESC:', pauseNow)

  await page.screenshot({ path: 'C:\\Users\\sn1081503\\Downloads\\joguinho\\screen-pause.png' })
  console.log('Screenshot 4: screen-pause.png')

  console.log('\n--- CONSOLE LOG (first 25) ---')
  consoleLogs.slice(0, 25).forEach(l => console.log(' ', l))

  console.log('\n--- PAGE ERRORS ---')
  if (pageErrors.length === 0) {
    console.log('  (none)')
  } else {
    pageErrors.forEach(e => console.log('  ❌', e))
  }

  await browser.close()

  const pass = titleVisible && btnVisible && hudVisible && !gamePaused && !gameoverVis && pageErrors.length === 0
  console.log('\n=== VERDICT:', pass ? 'PASS' : 'FAIL', '===')
})().catch(e => { console.error('Script error:', e.message); process.exit(1) })
