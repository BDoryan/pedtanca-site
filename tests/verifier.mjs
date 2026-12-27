// Contrôle le site généré : npm run build, npm run preview, puis npm test
import { gunzipSync } from 'node:zlib'
import { readFile, readdir } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { AxeBuilder } from '@axe-core/playwright'

const site = process.env.SITE ?? 'http://127.0.0.1:4321'
const dist = new URL('../dist/', import.meta.url)
const erreurs = []
const verifier = (ok, message) => { if (!ok) erreurs.push(message) }

// 1. Pages générées : titres, descriptions, un seul h1, liens internes
const toutes = (await readdir(dist, { recursive: true })).filter((f) => f.endsWith('.html'))
const adresses = new Set(toutes.map((f) => '/' + f.replace(/index\.html$/, '')))
const fichiers = []
for (const f of toutes) {
  // Une redirection n'est pas une page : on vérifie seulement qu'elle mène quelque part.
  const vers = (await readFile(new URL(f, dist), 'utf8')).match(/http-equiv="refresh" content="0;url=([^"]*)"/)?.[1]
  if (vers) verifier(adresses.has(vers) || (f === 'app/index.html' && vers === 'https://marca.pedtanca.fr/app/'), `${f} : redirection cassée vers ${vers}`)
  else fichiers.push(f)
}
const ancres = new Map()
const plan = await readFile(new URL('sitemap-0.xml', dist), 'utf8')
const titres = new Map()
for (const f of fichiers) {
  const html = await readFile(new URL(f, dist), 'utf8')
  const adresse = '/' + f.replace(/index\.html$/, '')
  ancres.set(adresse, new Set([...html.matchAll(/ id="([^"]*)"/g)].map((m) => m[1])))
  const brouillon = html.includes('content="noindex"')
  const titre = html.match(/<title>(.*?)<\/title>/)?.[1]
  const description = html.match(/<meta name="description" content="(.*?)"/)?.[1]
  verifier(titre && !titres.has(titre), `${f} : titre absent ou identique à ${titres.get(titre)}`)
  titres.set(titre, f)
  verifier((html.match(/<h1[ >]/g) ?? []).length === 1, `${f} : il faut un seul h1`)
  verifier(plan.includes(`<loc>https://www.pedtanca.fr${adresse}</loc>`) === !brouillon, `${f} : mal rangée dans le plan de site`)
  if (!brouillon) {
    verifier(titre.length <= 65, `${f} : titre trop long (${titre.length})`)
    verifier(description?.length >= 70 && description.length <= 170, `${f} : description de ${description?.length} caractères`)
    verifier(html.includes('rel="canonical"'), `${f} : adresse canonique absente`)
  }
  for (const [, lien] of html.matchAll(/href="(\/[^"#]*)/g)) {
    if (/\.\w+$/.test(lien)) continue
    verifier(adresses.has(lien), `${f} : lien cassé vers ${lien}`)
  }
}

for (const f of fichiers) {
  const html = await readFile(new URL(f, dist), 'utf8')
  for (const [, lien, ancre] of html.matchAll(/href="(\/[^"#]*)#([^"]+)"/g)) verifier(ancres.get(lien)?.has(ancre), `${f} : ancre cassée ${lien}#${ancre}`)
  for (const [, bloc] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) { try { JSON.parse(bloc) } catch { erreurs.push(`${f} : données structurées illisibles`) } }
}
const flux = await readFile(new URL('rss.xml', dist), 'utf8')
for (const [, lien] of flux.matchAll(/<link>https:\/\/www\.pedtanca\.fr(\/blog\/[^<]+)<\/link>/g)) verifier(adresses.has(lien), `rss.xml : lien cassé vers ${lien}`)
verifier(flux.includes('<item>'), 'rss.xml : aucun article')

const indexIA = await readFile(new URL('llms.txt', dist), 'utf8')
const adressesIA = [...indexIA.matchAll(/\]\((https:\/\/www\.pedtanca\.fr[^)]+)\)/g)].map((lien) => lien[1])
verifier(adressesIA.length > 0, 'llms.txt : aucune page du site recommandée')
for (const adresse of adressesIA) {
  verifier(plan.includes(`<loc>${adresse}</loc>`), `llms.txt : page absente du plan de site ${adresse}`)
}

// 2. Accessibilité (axe, WCAG 2.2 AA) et utilisation au clavier
const navigateur = await chromium.launch({ channel: 'chrome' })
const ecrans = { ordinateur: { width: 1440, height: 900 }, telephone: { width: 360, height: 740 } }
async function controler(ecran, chemin, etat, action, accord = 'denied') {
  const contexte = await navigateur.newContext({ viewport: ecrans[ecran], reducedMotion: 'reduce' })
  await contexte.route('https://*.posthog.com/**', (r) => r.fulfill({ json: {} }))
  if (accord) await contexte.addInitScript((a) => localStorage.setItem('pedtanca:analytics', a), accord)
  const page = await contexte.newPage()
  const nom = `${chemin} sur ${ecran}${etat ? `, ${etat}` : ''}`
  page.on('pageerror', (e) => erreurs.push(`${nom} : ${e.message}`))
  await page.goto(site + chemin)
  if (action) await action(page, nom)
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
  for (const v of violations) erreurs.push(`${nom} : ${v.id} (${v.nodes.length}) ${v.nodes[0].target} ${v.nodes[0].failureSummary?.split('\n')[1] ?? ''}`)
  verifier(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${nom} : la page déborde en largeur`)
  await contexte.close()
}
const ouvrir = (rubrique) => async (page) => page.getByRole('button', { name: rubrique }).click()
const clavier = async (page, nom) => {
  const bouton = page.getByRole('button', { name: 'Ressources' })
  await bouton.focus()
  await page.keyboard.press('Enter')
  verifier(await page.getByRole('link', { name: /Tous les tutoriels/ }).first().isVisible(), `${nom} : Entrée n'ouvre pas le panneau`)
  await page.keyboard.press('Tab')
  verifier(await page.evaluate(() => !!document.activeElement.closest('#panneau-ressources')), `${nom} : Tab n'entre pas dans le panneau`)
  await page.keyboard.press('Escape')
  verifier(await bouton.evaluate((b) => b.ariaExpanded === 'false' && b === document.activeElement), `${nom} : Échap ne ferme pas le panneau`)
}
const mobile = async (page, nom) => {
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('button', { name: 'Nos logiciels' }).click()
  verifier(await page.locator('main').evaluate((m) => m.inert), `${nom} : la page reste atteignable derrière le menu`)
}
const erreurFormulaire = async (page, nom) => {
  await page.locator('main form button[type=submit]').click()
  verifier(await page.locator('main .erreur').first().innerText() !== '', `${nom} : un champ vide ne donne pas d'erreur`)
  verifier(await page.evaluate(() => document.activeElement?.matches('[aria-invalid=true]')), `${nom} : le champ en erreur ne reçoit pas le focus`)
}
/** Comme un gestionnaire de mots de passe : ajoute un élément à côté de chaque champ. Rien ne doit bouger. */
const extension = async (page, nom) => {
  const deplacements = await page.evaluate(() => {
    const champs = [...document.querySelectorAll('main input')]
    const places = () => champs.map((c) => { const r = c.getBoundingClientRect(); return [r.top, r.left, r.height].map(Math.round).join() })
    const avant = places()
    champs.forEach((c) => { const e = document.createElement('div'); e.style.cssText = 'position:relative;width:0;height:0;margin:0'; c.after(e) })
    return places().filter((p, i) => p !== avant[i]).length
  })
  verifier(deplacements === 0, `${nom} : ${deplacements} champ(s) déplacé(s) par une extension`)
}
const idee = async (page, nom) => {
  await page.locator('#probleme').fill('Un chronomètre')
  await page.getByLabel('J’ai une idée').check()
  verifier(await page.locator('#idee').inputValue() === 'Un chronomètre', `${nom} : le texte écrit ne suit pas le choix`)
  verifier(await page.locator('#idee').isVisible() && !(await page.locator('#probleme').isVisible()), `${nom} : le choix ne change pas les questions`)
}
const recherche = async (page, nom) => {
  await page.locator('#mot').fill('cochonnet perdu telephone')
  verifier((await page.locator('.recherche [role=status]').innerText()).startsWith('Aucun résultat'), `${nom} : recherche sans résultat mal annoncée`)
  await page.locator('#mot').fill('téléphone')
  verifier(await page.locator('.themes li:visible').count() === 1, `${nom} : la recherche ne filtre pas`)
}
function lireEnvois(requete) {
  const contenu = requete.postDataBuffer()
  if (!contenu) return []
  const gzip = contenu[0] === 0x1f && contenu[1] === 0x8b
  const charge = JSON.parse((gzip ? gunzipSync(contenu) : contenu).toString())
  return Array.isArray(charge) ? charge : charge.batch ?? [charge]
}

/** Les tests de statistiques et de replay ne transmettent aucune donnée à PostHog. */
async function statistiques() {
  const contexte = await navigateur.newContext({ viewport: ecrans.telephone, reducedMotion: 'reduce', serviceWorkers: 'block' })
  const vues = []
  const replays = []
  let configurations = 0
  let dehors = 0
  await contexte.route('**/*', async (r) => {
    const requete = r.request()
    const url = new URL(requete.url())
    if (url.host.endsWith('.posthog.com')) {
      if (url.pathname === '/i/v0/e/') vues.push(...lireEnvois(requete))
      if (url.pathname === '/s/') replays.push(...lireEnvois(requete))
      if (url.pathname.startsWith('/array/')) {
        configurations++
        return r.fulfill({ json: {
          analytics: { endpoint: '/i/v0/e/' },
          supportedCompression: ['gzip', 'gzip-js'],
          sessionRecording: {
            endpoint: '/s/', recorderVersion: 'v2', scriptConfig: { script: 'posthog-recorder' },
            consoleLogRecordingEnabled: true,
            networkPayloadCapture: { recordHeaders: true, recordBody: true }
          },
          capturePerformance: { network_timing: true, web_vitals: true }
        } })
      }
      return r.fulfill({ json: { status: 1 } })
    }
    if (url.host !== 'www.pedtanca.fr') { dehors++; return r.abort() }
    return r.fulfill({ response: await r.fetch({ url: site + url.pathname }) })
  })
  await contexte.addInitScript(() => {
    const agent = navigator.userAgent.replace('HeadlessChrome', 'Chrome')
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })
    Object.defineProperty(Navigator.prototype, 'userAgent', { get: () => agent })
    Object.defineProperty(Navigator.prototype, 'userAgentData', { get: () => undefined })
    localStorage.setItem('pedtanca:analytics', 'granted')
  })
  const page = await contexte.newPage()
  const base = 'https://www.pedtanca.fr'
  const pause = () => page.waitForTimeout(300)
  await page.goto(base + '/reglement/?prive=parametre-confidentiel#fragment-confidentiel')
  await pause()
  const bandeau = page.locator('#accord')
  verifier(await bandeau.isVisible() && vues.length === 0 && configurations === 0, 'statistiques : l’ancien accord déclenche un envoi ou évite la nouvelle demande')
  verifier(await page.evaluate(() => !localStorage.getItem('pedtanca:analytics-id') && !document.cookie), 'statistiques : un identifiant existe avant l’accord')

  await bandeau.getByRole('button', { name: 'Accepter' }).click()
  await page.locator('#mot').fill('recherche-confidentielle')
  await page.locator('footer input[type=email]').fill('adresse-confidentielle@example.test')
  // Le SDK attend une interaction avant d'envoyer des segments.
  const limite = Date.now() + 18000
  for (let i = 0; replays.length === 0 && Date.now() < limite; i++) {
    await page.mouse.move(70 + (i % 5) * 30, 200)
    await pause()
  }
  verifier(vues.length === 1 && vues[0].event === '$pageview' && vues[0].properties.$current_url === base + '/reglement/', 'statistiques : la page vue attendue n’est pas partie')
  verifier(configurations > 0 && replays.length > 0, 'replay : aucun enregistrement après l’accord')
  const captures = JSON.stringify(replays)
  verifier(replays.every((r) => r.event === '$snapshot' && r.properties.$session_id === vues[0]?.properties.$session_id && r.properties.distinct_id === vues[0]?.distinct_id), 'replay : les événements ne partagent pas l’identité et la session des pages vues')
  verifier(captures.includes('Aucun résultat pour') || /\*{8}/.test(captures), 'replay : aucun contenu issu de la recherche enregistré')
  for (const prive of ['parametre-confidentiel', 'fragment-confidentiel', 'recherche-confidentielle', 'adresse-confidentielle', 'rrweb/console', 'rrweb/network']) {
    verifier(!captures.includes(prive) && !JSON.stringify(vues).includes(prive), `statistiques : donnée privée envoyée (${prive})`)
  }

  const avantPagesPrivees = configurations
  const privee = await contexte.newPage()
  await privee.goto(base + '/connexion/'); await pause()
  verifier(vues.length === 2 && configurations === avantPagesPrivees && !(await privee.locator('#accord').isVisible()), 'replay : la page de connexion démarre le replay ou oublie le choix')
  await privee.close()

  await page.locator('footer [data-statistiques]').click()
  await bandeau.getByRole('button', { name: 'Refuser' }).click()
  const dateRefus = await page.evaluate(() => Date.now())
  await page.mouse.click(180, 90)
  await page.goto(base + '/marca/'); await pause()
  verifier(replays.every((r) => r.properties.$snapshot_data.every((e) => e.timestamp <= dateRefus)), 'replay : une action postérieure au refus figure dans un enregistrement')
  verifier(vues.length === 2 && configurations === avantPagesPrivees && !(await bandeau.isVisible()), 'statistiques : un envoi part après le refus')
  verifier(await page.evaluate(() => !localStorage.getItem('pedtanca:analytics-id')), 'statistiques : l’identifiant survit au refus')
  verifier(dehors === 0, 'statistiques : la page contacte un autre site')
  await contexte.close()
}
const details = async (page) => page.locator('#accord').getByRole('button', { name: 'En savoir plus' }).click()
const tutoriels = async (page, nom) => {
  await page.locator('#mot').fill('imprimer')
  verifier(await page.getByRole('link', { name: /^Imprimer une feuille/ }).isVisible() && !(await page.getByRole('link', { name: 'Créer un concours', exact: true }).first().isVisible()), `${nom} : la recherche ne filtre pas`)
}
const pages = [
  '/', '/marca/', '/marca/melee-tournante/', '/marca/telecharger/', '/marca/faq/', '/reglement/', '/reglement/boule-nulle/',
  '/reglement/nombre-de-boules-et-de-joueurs/', '/reglement/lexique/', '/guides/', '/guides/combien-de-terrains/', '/guides/feuille-de-concours-4-parties/',
  '/tutoriels/', '/tutoriels/marca/sauvegarder-un-concours/', '/blog/', '/blog/comprendre-le-classement/', '/a-propos/', '/open-source/',
  '/contact/', '/signaler/', '/newsletter/', '/connexion/', '/inscription/', '/mot-de-passe-oublie/', '/nouveau-mot-de-passe/', '/confidentialite/', '/adresse-inconnue/'
]
const taches = [
  statistiques,
  () => controler('ordinateur', '/', 'accord demandé', null, null),
  () => controler('telephone', '/contact/', 'accord demandé', null, null),
  () => controler('telephone', '/', 'détails de l’accord', details, null),
  ...pages.flatMap((c) => [() => controler('ordinateur', c), () => controler('telephone', c)]),
  () => controler('ordinateur', '/', 'mégamenu Nos logiciels', ouvrir('Nos logiciels')),
  () => controler('ordinateur', '/', 'mégamenu Ressources', ouvrir('Ressources')),
  () => controler('ordinateur', '/', 'clavier', clavier),
  () => controler('telephone', '/', 'menu ouvert', mobile),
  () => controler('telephone', '/contact/', 'champs vides', erreurFormulaire),
  () => controler('ordinateur', '/inscription/', 'icône d’une extension', extension),
  () => controler('ordinateur', '/signaler/', 'une idée', idee),
  () => controler('ordinateur', '/reglement/', 'recherche', recherche),
  () => controler('telephone', '/tutoriels/', 'recherche', tutoriels)
]
// Six pages à la fois, pour aller vite sans saturer la machine
await Promise.all(Array.from({ length: 6 }, async () => { while (taches.length) await taches.shift()() }))
await navigateur.close()

console.log(`${fichiers.length} pages contrôlées, ${erreurs.length} erreur(s)`)
if (erreurs.length) { console.error([...new Set(erreurs)].join('\n')); process.exit(1) }
