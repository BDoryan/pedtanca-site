import type { PostHog } from 'posthog-js/dist/module.no-external'
import { deviceId, getConsent, POSTHOG_HOST, sessionId } from './statistiques'

let autorise = false
let instance: PostHog | undefined
let chargement: Promise<void> | undefined

const sansParametres = (url: string) => url.split(/[?#]/, 1)[0]!

async function charger(cle: string): Promise<void> {
  try {
    const [{ default: posthog }] = await Promise.all([
      import('posthog-js/dist/module.no-external'),
      import('posthog-js/dist/posthog-recorder')
    ])
    if (!autorise || getConsent() !== 'granted') return

    posthog.init(cle, {
      api_host: POSTHOG_HOST,
      bootstrap: { distinctID: deviceId(), sessionID: sessionId() },
      persistence: 'memory',
      person_profiles: 'never',
      disable_external_dependency_loading: true,
      autocapture: false,
      capture_pageview: false,
      request_batching: false,
      capture_pageleave: false,
      capture_dead_clicks: false,
      capture_exceptions: false,
      capture_heatmaps: false,
      rageclick: false,
      disable_surveys: true,
      advanced_disable_feature_flags: true,
      save_referrer: false,
      save_campaign_params: false,
      disable_capture_url_hashes: true,
      capture_performance: false,
      enable_recording_console_log: false,
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: '.ph-mask',
        blockSelector: 'form, iframe, canvas',
        recordHeaders: false,
        recordBody: false,
        recordCrossOriginIframes: false,
        captureCanvas: { recordCanvas: false },
        compress_events: false,
        captureJsonLd: false,
        maskAttributeFn: (nom, valeur) => /^(href|src|action)$/i.test(nom) ? sansParametres(valeur) : valeur,
        maskCapturedNetworkRequestFn: (requete) => ({ ...requete, name: sansParametres(requete.name) })
      },
      before_send: (evenement) => {
        // La dernière portion en mémoire est parfois proposée à l'envoi quand le replay s'arrête.
        if (!autorise || getConsent() !== 'granted' || evenement?.event !== '$snapshot') return null
        return { ...evenement, properties: { ...evenement.properties, platform: 'site' } }
      }
    })
    instance = posthog
  } catch {
    // Les pages vues continuent d'être envoyées si le SDK de replay ne se charge pas.
  } finally {
    chargement = undefined
  }
}

/** Charge le SDK après accord et relie le replay aux pages vues existantes. */
export function activerReplay(cle: string): string | undefined {
  if (autorise) return instance?.get_session_id()
  autorise = true

  if (instance) {
    // Un nouvel accord sur la même page repart avec un identifiant et une session neufs.
    instance.reset()
    instance.register({ distinct_id: deviceId() })
    instance.startSessionRecording()
    return instance.get_session_id()
  }

  chargement ??= charger(cle)
}

/** Interrompt l'enregistrement, y compris si le SDK est encore en cours de chargement. */
export function arreterReplay(): void {
  if (!autorise) return
  autorise = false
  instance?.stopSessionRecording()
}
