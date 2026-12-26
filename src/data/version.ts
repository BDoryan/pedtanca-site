import { site } from './site'

interface Fichier { name: string; browser_download_url: string; size: number }
interface Version { tag_name: string; published_at: string; assets: Fichier[] }

/** Dernière version publiée de Concors, lue sur GitHub à la construction du site. Sans réseau, les boutons mènent à la page des versions. */
async function lire(): Promise<Version | null> {
  try {
    const reponse = await fetch('https://api.github.com/repos/BDoryan/pedtanca-concors/releases/latest', {
      signal: AbortSignal.timeout(8000),
      // Dans la pipeline, GitHub limite vite les lectures anonymes.
      headers: process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}
    })
    if (!reponse.ok) throw new Error(String(reponse.status))
    return await reponse.json()
  } catch (erreur) {
    console.warn('Version de Concors non lue sur GitHub :', erreur)
    return null
  }
}
const version = await lire()

const fichier = (fin: string) => {
  const trouve = version?.assets.find((a) => a.name.endsWith(fin))
  return { href: trouve?.browser_download_url ?? site.versions + '/latest', taille: trouve ? `${Math.round(trouve.size / 1e6)} Mo` : '' }
}
export const numero = version?.tag_name.replace(/^v/, '') ?? null
export const publieeLe = version ? new Date(version.published_at) : null
export const fichiers = {
  windows: fichier('win-x64.exe'), macApple: fichier('mac-arm64.dmg'), macIntel: fichier('mac-x64.dmg'), appimage: fichier('.AppImage'), deb: fichier('.deb')
}
