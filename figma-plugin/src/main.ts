// OpsDesk — Prototype generator. Run inside an empty Figma file named "OpsDesk — Prototype".
import { loadFonts } from './lib'
import { cleanupTokens, buildTokens, renderTokensPage } from './tokens'
import { buildComponents } from './components'
import { buildCoreScreens } from './screens'
import { buildPrototype } from './prototype'
import { addSignInScreens } from './signin'

const PAGES = ['01 Theme & Tokens', '02 UI Components', '03 Core Screens', '04 Interactive Prototype']

async function step(label: string, fn: () => Promise<void>): Promise<void> {
  figma.notify(`OpsDesk: ${label}…`, { timeout: 1500 })
  console.log(`[OpsDesk] ${label}`)
  await fn()
}

async function main(): Promise<void> {
  await step('Loading fonts', loadFonts)
  await figma.loadAllPagesAsync()

  // Fresh pages; old OpsDesk pages and the empty default page are removed afterwards.
  const old = figma.root.children.filter((p) => PAGES.includes(p.name) || (p.children.length === 0 && /^Page \d+$/.test(p.name)))
  const pages = PAGES.map((name) => {
    const p = figma.createPage()
    p.name = name
    return p
  })
  await figma.setCurrentPageAsync(pages[0])
  for (const p of old) p.remove()
  pages.forEach((p, i) => figma.root.insertChild(i, p))

  await step('Creating variables and styles', async () => { await cleanupTokens(); await buildTokens() })
  await step('Drawing token reference', () => renderTokensPage(pages[0]))
  await figma.setCurrentPageAsync(pages[1])
  await step('Building components', () => buildComponents(pages[1]))
  await figma.setCurrentPageAsync(pages[2])
  await step('Assembling core screens', () => buildCoreScreens(pages[2]))
  await figma.setCurrentPageAsync(pages[3])
  await step('Wiring the prototype', () => buildPrototype(pages[3]))
  figma.viewport.scrollAndZoomIntoView(pages[3].children)
  figma.closePlugin('OpsDesk prototype built ✓')
}

async function signIn(): Promise<void> {
  await step('Loading fonts', loadFonts)
  await step('Adding sign-in screens', addSignInScreens)
  figma.closePlugin('Sign-in screens added ✓')
}

;(figma.command === 'sign-in' ? signIn() : main()).catch((e: unknown) => {
  const msg = e instanceof Error ? `${e.message}\n${e.stack ?? ''}` : String(e)
  console.error('[OpsDesk] failed:', msg)
  figma.closePlugin(`OpsDesk build failed: ${e instanceof Error ? e.message : String(e)}`)
})
