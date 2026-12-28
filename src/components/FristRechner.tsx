import { laender, type Land } from '../lib/landesfeiertage';
import { useState } from 'preact/hooks';
import { berechneFrist, tageBis } from '../lib/frist';
import { isoLang } from '../lib/format';

/**
 * Der Widerspruchsfrist-Rechner (queue task 5.3).
 *
 * Die Rechenregel liegt in `lib/frist.ts` und wird von
 * `npm run check:fristen` gegen fünf dokumentierte Grenzfälle geprüft. Diese
 * Komponente rechnet nichts selbst — sie fragt ein Datum ab und zeigt an, was
 * dabei herauskommt.
 *
 * **Drei Dinge muss die Anzeige sagen, sonst führt sie in die Irre:**
 *
 * 1. Die Vier-Tage-Regel des § 37 Abs. 2 SGB X ist eine **Fiktion**. Ist der
 *    Bescheid nachweislich später angekommen, zählt der tatsächliche Zugang —
 *    und im Zweifel muss die Behörde den Zugang beweisen, nicht der Bürger.
 * 2. Bundesweite Feiertage werden berücksichtigt, regionale gesondert erläutert.
 * 3. Ist die Frist abgelaufen, ist der Fall **nicht** erledigt: Bei fehlender
 *    oder falscher Rechtsbehelfsbelehrung gilt ein Jahr (§ 66 Abs. 2 SGG),
 *    und daneben gibt es die Wiedereinsetzung (§ 67 SGG). Ein Rechner, der
 *    nur „zu spät" sagt, schickt jemanden nach Hause, der noch Rechte hat.
 *
 * Kein Datum wird gesendet oder gespeichert: Die Seite ist statisch, es gibt
 * keinen Endpunkt, der etwas entgegennähme.
 */

const heuteIso = () => new Date().toISOString().slice(0, 10);

export default function FristRechner() {
  const [land, setLand] = useState<Land | ''>('');
  const [datum, setDatum] = useState('');
  const [modus, setModus] = useState('post');
  const [belehrung, setBelehrung] = useState(false);

  const gueltig = /^\d{4}-\d{2}-\d{2}$/.test(datum);
  const ergebnis = gueltig
    ? berechneFrist({
        ...(modus === 'post'
          ? { aufgabeZurPost: datum }
          : { bekanntgabe: datum, imAusland: modus === 'ausland' }),
        land: land || undefined,
        belehrungFehltOderFalsch: belehrung,
      })
    : null;
  const verbleibend = ergebnis ? tageBis(ergebnis.fristende) : 0;

  return (
    <div class="border border-rule bg-paper p-5 sm:p-7">
      <p class="mb-4 text-[15px]">
        Für Widersprüche nach § 84 SGG, etwa gegen einen Rentenbescheid.
        Steht in der Rechtsbehelfsbelehrung „Klage“, gilt dieser Rechner nicht.
        Für <a href="/wohngeldbescheid/" class="underline">Wohngeld</a> und{' '}
        <a href="/bafoeg-bescheid-widerspruch/" class="underline">BAföG</a> prüfen Sie den Rechtsweg gesondert.
      </p>
      <p class="mb-4 border-l-4 border-marker pl-3 text-[15px]">
        <strong>Schon einmal mit der Option „Ausland“ gerechnet?</strong>{' '}
        Bitte prüfen Sie das Ergebnis erneut. Die frühere Version hat auch bei Auslandsbriefen
        vier Posttage angesetzt. <a class="underline" href="/ueber-uns/#korrektur">Was sich geändert hat</a>
      </p>
      <label class="block font-semibold" for="modus">Welches Datum kennen Sie?</label>
      <select id="modus" class="mt-2 mb-4 w-full border bg-paper p-3"
        value={modus} onChange={e => { setModus(e.currentTarget.value); setDatum(''); }}>
        <option value="post">Versandtag eines einfachen Inlandsbriefs</option>
        <option value="inland">Bekanntgabe im Inland</option>
        <option value="ausland">Bekanntgabe im Ausland (§ 84 SGG)</option>
      </select>
      <label class="block font-semibold text-ink" for="aufgabe">
        {modus === 'post' ? 'Wann wurde der Bescheid zur Post gegeben?' : 'Wann wurde der Bescheid bekannt gegeben?'}
      </label>
      <p class="mt-1 text-[15px] text-ink-mute">
        {modus === 'post'
          ? 'Das Briefdatum kann vom Versandtag abweichen. Kam der Brief später als vier Tage nach Versand an, wählen Sie „Bekanntgabe im Inland“ und tragen Sie den späteren Zugang ein.'
          : 'Verwenden Sie nur den feststehenden Tag der Bekanntgabe. Es werden keine Posttage addiert. Klären Sie ein unsicheres Datum umgehend mit der Behörde.'}
      </p>
      <input
        id="aufgabe"
        type="date"
        value={datum}
        max={heuteIso()}
        onInput={(e) => setDatum((e.currentTarget as HTMLInputElement).value)}
        class="mt-3 w-full max-w-xs border-[1.5px] border-ink bg-paper px-3 py-2.5 text-ink"
      />

      <label class="mt-5 block font-semibold" for="land">Bundesland für das Fristende</label>
      <select id="land" class="mt-2 w-full max-w-sm border bg-paper p-3" value={land}
        onChange={e => setLand(e.currentTarget.value as Land | '')}>
        <option value="">Nur bundesweite Feiertage</option>
        {Object.entries(laender).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
      </select>
      <p class="mt-2 text-sm text-ink-mute">Prüfen Sie, welches Land für den Eingang maßgeblich ist.
        Örtliche Feiertage wie das Augsburger Friedensfest oder Fronleichnam in Teilen Sachsens
        und Thüringens prüfen Sie separat. <a class="underline" href="https://www.bundesbank.de/de/aufgaben/unbarer-zahlungsverkehr/target/feiertagskalender-2027-749314">Kalender 2027 der Bundesbank</a></p>

      <fieldset class="mt-5">
        <legend class="text-[15px] font-semibold text-ink">Rechtsbehelfsbelehrung</legend>
        <label class="mt-2 flex items-start gap-2 text-[15px] text-ink">
          <input
            type="checkbox"
            checked={belehrung}
            onChange={(e) => setBelehrung((e.currentTarget as HTMLInputElement).checked)}
            class="mt-1"
          />
          <span>
            Der Bescheid enthält <strong>keine Rechtsbehelfsbelehrung</strong> oder sie ist
            falsch
            <span class="block text-[14px] text-ink-mute">
              Also der Abschnitt, der erklärt, wie und wo Sie Widerspruch einlegen können.
            </span>
          </span>
        </label>
      </fieldset>

      <div class="mt-6 border-t border-rule pt-5" role="status" aria-live="polite">
        {!ergebnis ? (
          <p class="text-[15px] text-ink-mute">
            Sobald Sie das Datum eintragen, rechnen wir die Frist aus — Schritt für Schritt und
            mit der Vorschrift zu jedem Schritt.
          </p>
        ) : (
          <>
            <p class="text-[15px] text-ink-mute">
              Voraussichtlicher letzter Tag für den Eingang Ihres Widerspruchs
            </p>
            <p class="mt-1 font-display text-[clamp(1.75rem,6vw,2.75rem)] leading-tight font-semibold text-ink">
              {isoLang(ergebnis.fristende)}
            </p>
            <p class="mt-1 text-[15px] text-ink-soft">
              {ergebnis.fristendeWochentag}
              {verbleibend >= 0
                ? ` — das sind noch ${verbleibend} Tage`
                : ` — das war vor ${Math.abs(verbleibend)} Tagen`}
            </p>

            <ol class="mt-5 flex flex-col divide-y divide-rule border-y border-rule text-[15px]">
              <li class="flex flex-wrap justify-between gap-x-4 py-2">
                <span class="text-ink">Bekanntgabe {modus === 'post' ? '(4 Tage nach Aufgabe zur Post)' : '(Ihre Angabe)'}</span>
                <span class="text-ink-mute">
                  {isoLang(ergebnis.bekanntgabe)}{modus === 'post' && ' · § 37 Abs. 2 SGB X'}
                </span>
              </li>
              <li class="flex flex-wrap justify-between gap-x-4 py-2">
                <span class="text-ink">Fristbeginn am Folgetag</span>
                <span class="text-ink-mute">
                  {isoLang(ergebnis.fristbeginn)} · § 64 Abs. 1 SGG
                </span>
              </li>
              <li class="flex flex-wrap justify-between gap-x-4 py-2">
                <span class="text-ink">Fristlänge: {ergebnis.fristlaenge}</span>
                <span class="text-ink-mute">
                  {ergebnis.fristlaenge === 'ein Jahr' ? '§ 66 Abs. 2 SGG' : '§ 84 Abs. 1 SGG'}
                </span>
              </li>
              {ergebnis.aufWerktagVerschoben && (
                <li class="flex flex-wrap justify-between gap-x-4 py-2">
                  <span class="text-ink">{isoLang(ergebnis.fristendeVorVerschiebung)} entfällt wegen Wochenende oder Feiertag{ergebnis.feiertage.length > 0 && " (" + ergebnis.feiertage.join(", ") + ")"}</span>
                  <span class="text-ink-mute">§ 64 Abs. 3 SGG</span>
                </li>
              )}
            </ol>

            <div class="mt-5 border-l-4 border-marker bg-marker-tint px-4 py-3 text-[15px] text-ink">
              <p>
                {modus === 'post' && <>Die vier Tage
                sind eine gesetzliche Annahme — kam der Bescheid nachweislich später, gilt der
                tatsächliche Zugang, und im Zweifel muss die Behörde den Zugang beweisen
                (§ 37 Abs. 2 Satz 3 SGB X). </>}Der Rechner berücksichtigt Wochenenden und
                bundesweite Feiertage{land ? " sowie landesweite Feiertage in " + laender[land] : ". Wählen Sie bei Bedarf ein Bundesland"}. Örtliche Sonderregeln können das Ende verschieben.
              </p>
            </div>

            {verbleibend < 0 && !belehrung && (
              <div class="mt-4 border-l-4 border-hinweis bg-hinweis-tint px-4 py-3 text-[15px] text-ink">
                <p>
                  <strong>Abgelaufen heißt nicht aussichtslos.</strong> Fehlt im Bescheid die
                  Rechtsbehelfsbelehrung oder ist sie falsch, beträgt die Frist in der Regel ein Jahr
                  (§ 66 Abs. 2 SGG) — setzen Sie oben das Häkchen und rechnen Sie neu. Und wer
                  ohne eigenes Verschulden verhindert war, kann Wiedereinsetzung in den vorigen
                  Stand beantragen (§ 67 SGG).
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
