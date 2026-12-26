/** Appels à l'API PedTanca. L'adresse vient de PUBLIC_API_URL à la construction du site. */
export const API: string = import.meta.env.PUBLIC_API_URL ?? 'https://api.pedtanca.fr'

export interface Reponse { ok: boolean; statut: number; donnees: any }

/** Avec un corps : POST. Sans corps : GET. Ne lance jamais d'erreur ; un statut 0 veut dire que l'API n'a pas répondu. */
export async function appeler(chemin: string, corps?: object): Promise<Reponse> {
  try {
    const r = await fetch(API + chemin, {
      method: corps ? 'POST' : 'GET',
      headers: corps && { 'Content-Type': 'application/json' },
      body: corps && JSON.stringify(corps),
      // Le cookie de connexion ne part que vers les adresses de compte.
      credentials: /^\/(auth|compte)\//.test(chemin) ? 'include' : 'omit',
      signal: AbortSignal.timeout(15000)
    })
    return { ok: r.ok, statut: r.status, donnees: await r.json().catch(() => null) }
  } catch {
    return { ok: false, statut: 0, donnees: null }
  }
}

const erreurs: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'L’adresse ou le mot de passe ne correspond pas.',
  EMAIL_NOT_VERIFIED: 'Votre adresse n’est pas encore confirmée. Cliquez sur le lien reçu par mail.',
  INVALID_EMAIL: 'Vérifiez votre adresse, par exemple nom@exemple.fr.',
  PASSWORD_TOO_SHORT: 'Le mot de passe doit avoir au moins 12 caractères.',
  PASSWORD_TOO_LONG: 'Le mot de passe ne doit pas dépasser 128 caractères.',
  INVALID_PASSWORD: 'Le mot de passe actuel n’est pas le bon.',
  AGE_REQUIS: 'Le compte est réservé aux personnes de 15 ans et plus.',
  NOM_REQUIS: 'Indiquez votre prénom et votre nom.',
  NOM_INVALIDE: 'Le prénom ou le nom contient un caractère qui n’est pas accepté.',
  INVALID_TOKEN: 'Ce lien n’est plus valable. Demandez-en un nouveau.',
  TOKEN_EXPIRED: 'Ce lien n’est plus valable. Demandez-en un nouveau.',
  CHAMPS_INVALIDES: 'Une information n’est pas valable. Vérifiez votre saisie.'
}
export const messageErreur = ({ statut, donnees }: Reponse) =>
  erreurs[donnees?.code]
  ?? (statut === 429 ? 'Trop d’essais à la suite. Attendez quelques minutes, puis réessayez.'
    : statut === 401 ? 'Vous n’êtes plus connecté. Reconnectez-vous pour continuer.'
      : 'Le service ne répond pas. Votre saisie est toujours là : réessayez dans quelques minutes.')

/**
 * Simple repère pour afficher « Mon compte » dans le menu sans interroger l'API à chaque page.
 * Ce n'est pas la connexion elle-même, qui tient dans un cookie que le site ne peut pas lire.
 */
export function noterConnexion(connecte: boolean) {
  try {
    if (connecte) localStorage.setItem('pedtanca:compte', '1')
    else localStorage.removeItem('pedtanca:compte')
  } catch { /* stockage interdit : le menu garde « Se connecter » */ }
}
export const repereConnexion = () => { try { return localStorage.getItem('pedtanca:compte') === '1' } catch { return false } }

/** Personne connectée, `null` si personne ne l'est, `undefined` si l'API ne répond pas. */
export async function utilisateur() {
  const r = await appeler('/auth/get-session')
  if (!r.ok) return undefined
  const user = r.donnees?.user as { email: string; prenom?: string; nom?: string } | undefined
  noterConnexion(Boolean(user))
  return user ? { user, session: r.donnees.session as { id: string; token: string } } : null
}
