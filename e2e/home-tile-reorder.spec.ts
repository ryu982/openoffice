import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { test, expect, type Page } from '@playwright/test'
import { launchShell, closeAndSaveVideo, screenshotPath } from './helpers'

/**
 * Home's new-document tiles can be dragged into a new order. The drop stores
 * the same `homeKinds` value Settings → General keeps, so the order is there
 * at the next launch and Settings lists it.
 *
 * The driver's drag sends one event per move and no Esc, so each move here
 * ends over the tile it means, and "no drop" is letting go beside the tiles.
 */

/** the tiles in the order they stand */
const tileKinds = (page: Page) =>
  page.locator('.quick-card').evaluateAll((tiles) => tiles.map((t) => t.getAttribute('data-kind')))

const FIRST = ['docx', 'xlsx', 'pptx', 'md', 'html', 'xmind', 'drawio', 'whiteboard', 'hwp', 'pdf']
/** HWP dragged onto Docs */
const MOVED = ['hwp', 'docx', 'xlsx', 'pptx', 'md', 'html', 'xmind', 'drawio', 'whiteboard', 'pdf']

/** `homeKinds` in this run's app-settings.json */
async function storedHomeKinds(userDataDir: string): Promise<unknown> {
  const raw = await readFile(join(userDataDir, 'app-settings.json'), 'utf8')
  return (JSON.parse(raw) as { homeKinds?: unknown }).homeKinds
}

async function openGeneralSettings(page: Page) {
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await page.locator('.set-nav-item').filter({ hasText: 'General' }).click()
  return page.getByTestId('home-kinds')
}

test.describe('home new-document tiles, dragged into a new order', () => {
  test('a drop stores the order; letting go elsewhere puts the tiles back', async () => {
    const launched = await launchShell({ onboardingSeen: true, videoDir: 'home-tile-reorder' })
    const { page, userDataDir } = launched
    const tile = (kind: string) => page.locator(`.quick-card[data-kind="${kind}"]`)
    try {
      await expect(page.locator('.quick-card')).toHaveCount(FIRST.length)
      expect(await tileKinds(page)).toEqual(FIRST)

      // HWP dragged onto Docs takes its place; the tiles between step along
      await tile('hwp').hover()
      await page.mouse.down()
      await tile('xlsx').hover({ force: true })
      await tile('docx').hover({ force: true })
      // meanwhile the tiles already stand as the drop would leave them
      await expect(tile('hwp')).toHaveClass(/dragging/)
      await expect.poll(() => tileKinds(page)).toEqual(MOVED)
      // no file is on its way in: the drop-to-open overlay stays away
      await expect(page.locator('.home-drop-overlay')).toHaveCount(0)
      await page.screenshot({ path: screenshotPath('home-tile-reorder-dragging') })
      await page.mouse.up()

      await expect.poll(() => tileKinds(page)).toEqual(MOVED)
      await expect(page.locator('.quick-card.dragging')).toHaveCount(0)
      // PDF tools is not a tile: it keeps the last place in the stored order
      await expect
        .poll(() => storedHomeKinds(userDataDir))
        .toEqual({ order: [...MOVED, 'pdfTools'] })
      // a drag is not a click: no document was made
      await expect(page.locator('.tab-bar .tab-item')).toHaveCount(1)
      await page.screenshot({ path: screenshotPath('home-tile-reorder-dropped') })

      // letting go outside the tiles ends the drag without a drop: they go back
      await tile('pdf').hover()
      await page.mouse.down()
      await tile('xlsx').hover({ force: true })
      await tile('hwp').hover({ force: true })
      await expect.poll(async () => (await tileKinds(page))[0]).toBe('pdf')
      await page.locator('.hero-title').hover({ force: true })
      await page.mouse.up()
      await expect(page.locator('.quick-card.dragging')).toHaveCount(0)
      await expect.poll(() => tileKinds(page)).toEqual(MOVED)
      expect(await storedHomeKinds(userDataDir)).toEqual({ order: [...MOVED, 'pdfTools'] })

      // Settings → General lists the same order
      const field = await openGeneralSettings(page)
      await expect(field.locator('.set-home-kind').first()).toHaveAttribute('data-kind', 'hwp')
      await expect(field.locator('.set-home-kind').nth(1)).toHaveAttribute('data-kind', 'docx')
      await page.locator('.set-close').click()
    } finally {
      await closeAndSaveVideo(launched, 'home-tile-reorder')
    }

    // the order is there at the next launch, and Settings can still put it back
    const again = await launchShell({ userDataDir, videoDir: 'home-tile-reorder-again' })
    try {
      const page = again.page
      await expect.poll(() => tileKinds(page)).toEqual(MOVED)
      const field = await openGeneralSettings(page)
      await field.getByRole('button', { name: 'Restore original order' }).click()
      await expect(field.locator('.set-home-kind').first()).toHaveAttribute('data-kind', 'docx')
      await page.locator('.set-close').click()
      await expect.poll(() => tileKinds(page)).toEqual(FIRST)
      // back in the first state: no order is left to store
      await expect.poll(() => storedHomeKinds(userDataDir)).toEqual({})
    } finally {
      await closeAndSaveVideo(again, 'home-tile-reorder-again')
    }
  })

  test('a hidden kind keeps its stored place, and a click still makes a document', async () => {
    const launched = await launchShell({
      onboardingSeen: true,
      videoDir: 'home-tile-reorder-hidden',
      settings: {
        homeKinds: {
          // PDF and HWP first; Sheets hidden
          order: [
            'pdf',
            'hwp',
            'docx',
            'xlsx',
            'pptx',
            'md',
            'html',
            'xmind',
            'drawio',
            'whiteboard',
            'pdfTools',
          ],
          hidden: ['xlsx'],
        },
      },
    })
    const { page, userDataDir } = launched
    const tile = (kind: string) => page.locator(`.quick-card[data-kind="${kind}"]`)
    try {
      await expect
        .poll(() => tileKinds(page))
        .toEqual(['pdf', 'hwp', 'docx', 'pptx', 'md', 'html', 'xmind', 'drawio', 'whiteboard'])

      // Markdown dragged onto PDF, picked up by its icon: the whole tile comes along
      await tile('md').locator('img').hover()
      await page.mouse.down()
      await tile('docx').hover({ force: true })
      await tile('pdf').hover({ force: true })
      await page.mouse.up()
      await expect
        .poll(() => tileKinds(page))
        .toEqual(['md', 'pdf', 'hwp', 'docx', 'pptx', 'html', 'xmind', 'drawio', 'whiteboard'])
      // Sheets is still the fourth kind, and still hidden
      await expect
        .poll(() => storedHomeKinds(userDataDir))
        .toEqual({
          order: [
            'md',
            'pdf',
            'hwp',
            'xlsx',
            'docx',
            'pptx',
            'html',
            'xmind',
            'drawio',
            'whiteboard',
            'pdfTools',
          ],
          hidden: ['xlsx'],
        })

      // a plain click on a tile still makes that document
      await tile('md').click()
      await expect(page.locator('.tab-bar .tab-item')).toHaveCount(2)
    } finally {
      await closeAndSaveVideo(launched, 'home-tile-reorder-hidden')
    }
  })
})
