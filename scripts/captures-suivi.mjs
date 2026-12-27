// Captures du suivi sur téléphone, du compte et des réglages des parties, avec des joueurs inventés.
// node scripts/captures-suivi.mjs <copie de Concors compilée avec « npm run build:web »>
// Rien ne sort de l'ordinateur : l'API est remplacée par celle des tests de Concors, et l'adresse du logiciel par la copie.
import { existsSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'

const copie = resolve(process.argv[2] ?? '')
const { FakeCloudApi } = await import(pathToFileURL(join(copie, 'tests/cloud-api.ts')).href)
const dossier = new URL('../src/assets/captures/', import.meta.url).pathname
const navigateur = await chromium.launch({ channel: 'chrome' })
const scores = [7, 11, 4, 9, 12, 6, 2, 10]

async function brancher(contexte, api) {
  contexte.setDefaultTimeout(8000)
  await contexte.route('https://concors.pedtanca.fr/**', (route) => {
    let fichier = join(copie, 'out/web', decodeURIComponent(new URL(route.request().url()).pathname))
    if (existsSync(fichier) && statSync(fichier).isDirectory()) fichier = join(fichier, 'index.html')
    return existsSync(fichier) ? route.fulfill({ path: fichier }) : route.fulfill({ status: 404 })
  })
  await contexte.route('https://api.pedtanca.fr/**', (route) => {
    const r = route.request()
    const headers = FakeCloudApi.headers(r.headers().origin)
    if (r.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    const url = new URL(r.url())
    const { status, data } = api.handle(r.method(), url.pathname + url.search, FakeCloudApi.body(r.postDataBuffer(), r.headers()['content-encoding']))
    return route.fulfill({ status, headers, json: data })
  })
}

const api = new FakeCloudApi()
api.name = 'Camille Robert'
const club = await navigateur.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, locale: 'fr-FR', timezoneId: 'Europe/Paris', reducedMotion: 'reduce', serviceWorkers: 'block' })
const mobile = await navigateur.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'fr-FR', timezoneId: 'Europe/Paris', reducedMotion: 'reduce', serviceWorkers: 'block' })
await Promise.all([brancher(club, api), brancher(mobile, api)])
// Un samedi après-midi, et non l'heure où ce script est lancé.
await Promise.all([club, mobile].map((c) => c.clock.install({ time: new Date('2027-04-17T15:12:00+02:00') })))
await club.addInitScript(() => { localStorage.setItem('pedtanca:analytics', 'denied'); localStorage.setItem('pedtanca:welcome-seen', '1') })

const page = await club.newPage()
const bouton = (nom, options) => page.getByRole('button', { name: nom, ...options })
const dialogue = page.getByRole('dialog')
const photo = async (titre, p = page, options = {}) => { await page.waitForTimeout(400); await p.screenshot({ path: `${dossier}${titre}.png`, ...options }); console.log(titre) }
const cadre = (x, y, l) => ({ clip: { x, y, width: l, height: Math.round(l / 1.5) } })

async function creer(titre, capture) {
  await page.locator('.sidebar').getByRole('button', { name: 'Créer un concours' }).click()
  await page.getByLabel('Nom du concours').fill(titre)
  for (let i = 0; i < 3; i++) await bouton('Suivant').click()
  await page.locator('.big-choice', { hasText: 'Doublette' }).click()
  await bouton('Suivant').click()
  if (capture) {
    await page.getByText('11 points', { exact: true }).click()
    await page.getByText('1 h', { exact: true }).click()
    await photo('creation-parties', page, cadre(430, 158, 900))
    await page.getByText('13 points', { exact: true }).click()
    await page.getByText('Sans limite', { exact: true }).click()
  }
  await bouton('Suivant').click()
  await bouton('Créer le concours').click()
}
async function simuler(combien) {
  await bouton(/Effectuer une simulation d'équipe|Inscrire des joueurs fictifs/).click()
  await page.getByLabel('Définir la quantité').fill(String(combien))
  await dialogue.getByRole('button', { name: 'Continuer' }).click()
}
async function jouer(combien = Infinity) {
  const equipes = page.locator('.board .party-card button.party-team')
  await equipes.first().waitFor()
  for (let i = 0; i < combien && (await equipes.count()); i++) {
    await equipes.nth(i % 3 === 1 ? 1 : 0).click()
    await dialogue.getByRole('button', { name: String(scores[i % 8]), exact: true }).click()
    await page.waitForTimeout(60)
  }
}

try {
  await page.goto('https://concors.pedtanca.fr/app/')
  // Un premier concours, pour que ses joueurs soient proposés au suivant.
  await creer('Concours de l’été')
  for (const [a, b] of [['Nadia Ferrand', 'Marcel Aubert'], ['Nathalie Giraud', 'Paul Vidal']]) {
    await page.getByLabel('Joueur n°1').fill(a)
    await page.getByLabel('Joueur n°2').fill(b)
    await page.getByLabel('Joueur n°2').press('Enter')
    await dialogue.getByRole('button', { name: "D'accord" }).click()
  }
  await creer('Concours du printemps', true)
  await simuler(12)
  await page.getByLabel('Joueur n°1').pressSequentially('na', { delay: 60 })
  await photo('joueurs-deja-venus', page, cadre(300, 80, 1140))
  await page.getByLabel('Joueur n°1').fill('')
  await page.getByText('Terrains', { exact: true }).first().click()
  await page.getByLabel('Nombre de terrains').fill('6')
  await bouton('Valider').click()

  // Compte
  await page.locator('.sidebar').getByRole('button', { name: 'Se connecter' }).click()
  const compte = page.getByRole('region', { name: 'Mon compte' })
  await compte.getByLabel('Adresse e-mail').fill('club@exemple.fr')
  await compte.getByLabel('Mot de passe', { exact: true }).fill('une-boule-pres-du-but')
  await compte.getByRole('button', { name: 'Se connecter' }).click()
  await page.getByText('Vos concours sont enregistrés en ligne.').first().waitFor()
  await photo('compte')
  await page.locator('.contest-pane-open', { hasText: 'printemps' }).click()
  await bouton('Démarrer le concours').click()
  await bouton('Continuer').click({ timeout: 1500 }).catch(() => {})
  await jouer()
  await bouton(/Tirer le tour n°2/).click()

  // Suivi
  await bouton('Suivi sur téléphone').click()
  await dialogue.getByRole('button', { name: 'Avec les noms' }).click()
  await dialogue.getByRole('button', { name: 'Activer le suivi' }).click()
  await dialogue.getByRole('img', { name: 'QR code du suivi sur téléphone' }).waitFor()
  await page.waitForTimeout(1200)
  await photo('suivi-qr-code', page, cadre(225, 118, 990))
  const [affiche] = await Promise.all([club.waitForEvent('page'), dialogue.getByRole('button', { name: "Imprimer l'affiche" }).click()])
  await affiche.waitForLoadState()
  await affiche.emulateMedia({ media: 'print' })
  await affiche.setViewportSize({ width: 820, height: 900 })
  await photo('suivi-affiche', affiche)
  await affiche.close()
  await dialogue.getByRole('button', { name: 'Fermer' }).click()

  const { code } = [...api.follows.values()][0]
  const tel = await mobile.newPage()
  await tel.goto(`https://concors.pedtanca.fr/suivre/?c=${code}`)
  await tel.getByRole('button', { name: 'Choisir une équipe' }).click()
  await photo('suivi-choix', tel)
  await tel.getByRole('button', { name: /Équipe n°7/ }).click()
  await tel.getByRole('button', { name: "C'est bon" }).click()
  await photo('suivi-partie', tel)
  await jouer(4)
  await page.waitForTimeout(1200)
  await tel.evaluate(() => window.dispatchEvent(new Event('online')))
  await tel.getByRole('button', { name: 'Classement' }).click()
  await tel.getByRole('button', { name: 'Classement' }).evaluate((b) => window.scrollTo(0, b.getBoundingClientRect().top + scrollY - 90))
  await photo('suivi-classement', tel)
  console.log(JSON.stringify([...api.follows.values()][0].annonces.slice(0, 3)))
} catch (erreur) {
  await page.screenshot({ path: 'capture-erreur.png' })
  console.error(erreur.message)
  process.exitCode = 1
}
await navigateur.close()
