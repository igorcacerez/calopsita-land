const puppeteer = require('puppeteer-core')

const CHROME = 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
const URL    = 'http://localhost:7777';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
  })

  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 720 })

  const logs = [], errors = []
  page.on('console', m => logs.push(`[${m.type()}] ${m.text()}`))
  page.on('pageerror', e => errors.push(e.message))

  await page.goto(URL, { waitUntil: 'networkidle0', timeout: 20000 })
  await new Promise(r => setTimeout(r, 5000))

  await page.screenshot({ path: 'C:\\Users\\sn1081503\\Downloads\\joguinho\\screen1.png' })

  // Dump what's in the body
  const bodyHTML = await page.evaluate(() => document.body.innerHTML.substring(0, 2000))
  console.log('BODY HTML (first 2000):\n', bodyHTML)

  console.log('\n--- ALL CONSOLE LOGS ---')
  logs.forEach(l => console.log(l))

  console.log('\n--- PAGE ERRORS ---')
  errors.forEach(e => console.log('ERROR:', e))

  await browser.close()
})().catch(e => console.error('Fatal:', e.message))
