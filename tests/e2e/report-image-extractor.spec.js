const { test, expect } = require('@playwright/test')
const fs = require('node:fs')
const path = require('node:path')
const JSZip = require('jszip')

const iconPng = fs.readFileSync(path.resolve(__dirname, '../../icons/class_0.png'))
const iconBase64 = iconPng.toString('base64')

function reportSource() {
  return `<!DOCTYPE html>
<html>
<body>
<section>
  <h2>Gráficos técnicos</h2>
  <figure>
    <img src="data:image/png;base64,${iconBase64}" alt="Scores por bloco">
    <figcaption>Scores por bloco</figcaption>
  </figure>
  <svg viewBox="0 0 400 200" role="img">
    <title>Gráfico vetorial</title>
    <rect width="400" height="200" fill="#4f8fba"></rect>
    <circle cx="200" cy="100" r="60" fill="#962f2f"></circle>
  </svg>
</section>
<script>window.__reportScriptRan = true</script>
</body>
</html>`
}

test('extracts embedded PNGs and converts inline SVGs to PNG', async ({ page }) => {
  await page.goto('/tools/report-image-extractor.html')
  await page.locator('#report-file').setInputFiles({
    name: 'CometQuant_Test_report.html',
    mimeType: 'text/html',
    buffer: Buffer.from(reportSource())
  })

  await expect(page.locator('.image-card')).toHaveCount(2)
  await expect(page.locator('#status')).toHaveAttribute('data-kind', 'success')
  expect(await page.evaluate(() => window.__reportScriptRan)).toBeUndefined()

  const cards = page.locator('.image-card')
  await expect(cards.nth(0).locator('h3')).toHaveText('Scores_por_bloco.png')
  await expect(cards.nth(0).locator('.meta')).toContainText('512 × 512')
  await expect(cards.nth(1).locator('h3')).toHaveText('Grafico_vetorial.png')
  await expect(cards.nth(1).locator('.meta')).toContainText('800 × 400')

  const singleDownloadPromise = page.waitForEvent('download')
  await cards.nth(0).locator('.download-one').click()
  const singleDownload = await singleDownloadPromise
  expect(singleDownload.suggestedFilename()).toBe('Scores_por_bloco.png')

  const zipDownloadPromise = page.waitForEvent('download')
  await page.locator('#download-all').click()
  const zipDownload = await zipDownloadPromise
  const archive = await JSZip.loadAsync(fs.readFileSync(await zipDownload.path()))
  const names = Object.keys(archive.files).sort()
  expect(names).toEqual(['Grafico_vetorial.png', 'Scores_por_bloco.png'])

  const embeddedPng = await archive.file('Scores_por_bloco.png').async('nodebuffer')
  expect(embeddedPng.equals(iconPng)).toBe(true)
  const convertedPng = await archive.file('Grafico_vetorial.png').async('nodebuffer')
  expect(convertedPng.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  expect(convertedPng.readUInt32BE(16)).toBe(800)
  expect(convertedPng.readUInt32BE(20)).toBe(400)
})

test('reports a report without extractable images', async ({ page }) => {
  await page.goto('/tools/report-image-extractor.html')
  await page.locator('#report-file').setInputFiles({
    name: 'empty_report.html',
    mimeType: 'text/html',
    buffer: Buffer.from('<!DOCTYPE html><html><body><p>Sem gráficos</p></body></html>')
  })

  await expect(page.locator('#status')).toHaveAttribute('data-kind', 'warning')
  await expect(page.locator('.image-card')).toHaveCount(0)
  await expect(page.locator('#download-all')).toBeDisabled()
})
