/**
 * ADSENSE_ACCOUNT verifies ownership and supplies ads.txt. Keep delivery off
 * until consent and privacy settings are ready.
 *
 * **EWR-Auslieferung braucht eine zertifizierte CMP** (root CLAUDE.md);
 * Googles eigene liegt in der AdSense-Oberfläche unter „Datenschutz und
 * Mitteilungen". Ein selbstgebauter Cookie-Banner ist keine Lösung.
 */
// Ownership verification is independent of ad delivery and consent setup.
export const ADSENSE_ACCOUNT = 'ca-pub-1252540428933200';
export const adsEnabled = false;
export const ADSENSE_CLIENT = adsEnabled ? ADSENSE_ACCOUNT : '';



/**
 * Auto-Ads bleiben aus. Google setzt sie sonst zwischen das Datumsfeld und
 * das Fristende — also mitten in die einzige Stelle, an der diese Seite eine
 * Antwort gibt.
 */
export const AUTO_ADS = false;

/**
 * Jede Anzeige trägt eine sichtbare Kennzeichnung. Diese Seite erklärt
 * Behördenpost; eine unmarkierte Anzeige darin wäre leichter mit einem
 * amtlichen Hinweis zu verwechseln als anderswo (Trennungsgebot, § 6 DDG).
 */
export const AD_LABEL = 'Anzeige';

export function adsenseScriptUrl(): string {
  return `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
}

export function adsTxt(): string {
  return `google.com, ${ADSENSE_ACCOUNT.slice(3)}, DIRECT, f08c47fec0942fa0\n`;
}
