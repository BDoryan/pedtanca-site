// Prend les captures de Concors dans src/assets/captures/, avec des équipes fictives.
// node scripts/captures.mjs [adresse] [scène…]   (par défaut : la version publiée, toutes les scènes)
import { chromium } from 'playwright-core'

const adresse = process.argv[2] ?? 'https://concors.pedtanca.fr/app/'
const dossier = new URL('../src/assets/captures/', import.meta.url).pathname
const navigateur = await chromium.launch({ channel: 'chrome' })
const voulues = process.argv.slice(3)
const scores = [7, 11, 4, 9, 12, 6, 2, 10]

/** Une scène = un navigateur neuf avec ses propres concours. Les scènes se déroulent en parallèle. */
async function scene(nom, deroule) {
  if (voulues.length && !voulues.includes(nom)) return
  const contexte = await navigateur.newContext({
    viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, locale: 'fr-FR', timezoneId: 'Europe/Paris', reducedMotion: 'reduce'
  })
  contexte.setDefaultTimeout(8000)
  // Statistiques refusées : la prise de captures n'envoie rien.
  await contexte.addInitScript(() => localStorage.setItem('pedtanca:analytics', 'denied'))
  const page = await contexte.newPage()
  const bouton = (titre, options) => page.getByRole('button', { name: titre, ...options })
  const dialogue = page.getByRole('dialog')
  const equipes = page.locator('.board .party-card button.party-team')
  const outils = {
    contexte, page, bouton, dialogue, equipes,
    // cadre : [x, y, largeur] d'un détail au format 3:2, lisible sur un téléphone
    async photo(titre, cadre, p = page) {
      await p.mouse.move(1430, 450)
      await p.waitForTimeout(350)
      const clip = cadre && { x: cadre[0], y: cadre[1], width: cadre[2], height: Math.round(cadre[2] / 1.5) }
      await p.screenshot({ path: dossier + titre + '.png', clip })
      console.log(titre)
    },
    async creer(titre, { poules = false, concoursB = false, melee = false, tournante = false, formation = 'Doublette', capture = false } = {}) {
      await page.locator('.sidebar').getByRole('button', { name: 'Créer un concours' }).click()
      await page.getByLabel('Nom du concours').fill(titre)
      await bouton('Suivant').click()
      if (poules) await page.locator('.big-choice', { hasText: 'Poules, puis phase finale' }).click()
      if (concoursB) await page.getByRole('switch', { name: /concours B/ }).check()
      if (capture) await outils.photo(capture, [430, 148, 900])
      await bouton('Suivant').click()
      await page.locator('.big-choice', { hasText: melee ? 'Mêlée' : 'Équipes déjà formées' }).first().click()
      if (tournante) await page.getByRole('switch', { name: /Changer les équipes/ }).check()
      await bouton('Suivant').click()
      await page.locator('.big-choice', { hasText: formation }).click()
      await bouton('Suivant').click()
      await bouton('Suivant').click()
      await bouton('Créer le concours').click()
    },
    async simuler(combien, capture) {
      await bouton(/Effectuer une simulation d'équipe|Inscrire des joueurs fictifs/).click()
      await page.getByLabel('Définir la quantité').fill(String(combien))
      if (capture) await outils.photo(capture, [360, 190, 780])
      await dialogue.getByRole('button', { name: 'Continuer' }).click()
    },
    /** Saisit les résultats des parties en attente, avec des scores variés. */
    async jouer(combien = Infinity) {
      await equipes.first().waitFor()
      for (let i = 0; i < combien; i++) {
        if (!(await equipes.count())) break
        await equipes.nth(i % 3 === 1 ? 1 : 0).click()
        await dialogue.getByRole('button', { name: String(scores[i % 8]), exact: true }).click()
        await page.waitForTimeout(60)
      }
    },
    async fenetre(ouvrir) {
      const [autre] = await Promise.all([contexte.waitForEvent('page'), ouvrir()])
      await autre.waitForLoadState()
      return autre
    }
  }
  try {
    await page.goto(adresse)
    await page.getByRole('dialog', { name: 'Bienvenue !' }).getByRole('button', { name: 'Commencer' }).click()
    await deroule(outils)
  } catch (erreur) {
    await page.screenshot({ path: 'capture-erreur.png' })
    console.error(`${nom} : ${erreur.message}`)
    process.exitCode = 1
  } finally {
    await contexte.close()
  }
}

await Promise.all([
  scene('poules', async ({ page, bouton, dialogue, equipes, photo, creer, simuler, jouer, fenetre }) => {
    await creer('Concours du 14 juillet', { poules: true, capture: 'creation' })
    await simuler(16)
    await photo('inscriptions', [300, 80, 1140])
    await bouton('Démarrer le concours').click()
    await jouer(3)
    await bouton('Recentrer').click()
    await photo('poules')
    await photo('tirage', [310, 85, 1000])
    await equipes.first().click()
    await photo('score', [240, 140, 960])
    await page.keyboard.press('Escape')
    await bouton('Écran public').first().click()
    const ecran = await fenetre(() => dialogue.getByRole('button', { name: /Parties en cours/ }).click())
    await ecran.setViewportSize({ width: 1440, height: 810 })
    await photo('ecran-public', [20, 0, 1215], ecran)
  }),
  scene('phase finale', async ({ bouton, photo, creer, simuler, jouer, page }) => {
    await creer('Challenge du club', { poules: true, concoursB: true })
    await simuler(16)
    await bouton('Démarrer le concours').click()
    for (let tour = 0; tour < 5; tour++) {
      await jouer()
      const suite = bouton(/^Tirer/)
      if (!(await suite.count())) break
      await suite.first().click()
    }
    await jouer(3)
    await bouton('Recentrer').click()
    await page.waitForTimeout(200)
    await photo('poules-terminees')
    await page.mouse.move(900, 500)
    await page.mouse.down()
    await page.mouse.move(900, -900, { steps: 8 })
    await page.mouse.up()
    await photo('phase-finale')
  }),
  scene('mêlée tournante', async ({ bouton, photo, creer, simuler, jouer }) => {
    await creer('Mêlée du vendredi', { melee: true, tournante: true })
    await simuler(16)
    await photo('inscriptions-melee', [300, 80, 1140])
    await bouton('Démarrer le concours').click()
    await jouer()
    await bouton(/Tirer le tour n°2/).click()
    await jouer(2)
    await bouton('Recentrer').click()
    await photo('melee-tournante')
  }),
  scene('quatre parties', async ({ page, bouton, dialogue, photo, creer, simuler, jouer, fenetre }) => {
    await creer('Concours du printemps')
    await simuler(12, 'simulation')
    await page.getByText('Terrains', { exact: true }).first().click()
    await page.getByLabel('Nombre de terrains').fill('3')
    await photo('terrains', [360, 150, 780])
    await bouton('Valider').click()
    await bouton('Démarrer le concours').click()
    await jouer(1)
    await bouton('Recentrer').click()
    for (let i = 0; i < 3; i++) await bouton('Réduire').click()
    await photo('terrains-tableau', [310, 85, 1000])
    await bouton('Recentrer').click()
    await jouer()
    for (const tour of [2, 3, 4]) {
      await bouton(new RegExp(`Tirer le tour n°${tour}`)).click()
      await jouer()
    }
    await bouton('Recentrer').click()
    await photo('quatre-parties')
    await bouton(/Terminer le concours/).first().click()
    await dialogue.getByRole('button', { name: /Terminer|Continuer|Confirmer|Oui/ }).first().click()
    await page.waitForTimeout(300)
    await page.getByText('Participants', { exact: true }).first().click()
    await photo('classement', [300, 80, 1140])
    await bouton('Imprimer').first().click()
    await photo('choix-impression', [390, 160, 780])
    const apercu = await fenetre(() => dialogue.getByRole('button', { name: /Classement/ }).click())
    await photo('impression', undefined, apercu)
  }),
  scene('imprévus', async ({ page, bouton, dialogue, photo, creer, simuler, jouer }) => {
    await creer('Concours de rentrée')
    await simuler(9)
    await bouton('Démarrer le concours').click()
    await photo('nombre-impair', [390, 150, 780])
    await dialogue.getByRole('button', { name: 'Continuer' }).click()
    await jouer(3)
    await page.getByText('Participants', { exact: true }).first().click()
    await page.getByRole('button', { name: /Équipe n°2/ }).first().click()
    await photo('fiche-equipe', [300, 80, 1140])
    await bouton('Équipe en retard').click()
    await photo('retard', [330, 130, 870])
    await page.keyboard.press('Escape')
    await page.getByText('Tableau', { exact: true }).first().click()
    await bouton(/Corriger/).first().click()
    await photo('correction', [240, 140, 960])
    await page.keyboard.press('Escape')
    await page.locator('.sidebar').getByRole('button', { name: /Tableau de bord/ }).click()
    await photo('sauvegarde')
  })
])
await navigateur.close()
