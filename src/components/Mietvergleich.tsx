import { useState } from 'preact/hooks';
import Betrag, { cent } from './Betrag';
import { euro, isoToGerman } from '../lib/format';
import { HOECHSTBETRAEGE as tabelle, HEIZKOSTEN, KLIMAKOMPONENTE } from '../data/wohngeld';

const gruppen = tabelle.zeilen.filter(z => /^\d+$/.test(z.haushaltsmitglieder));

export default function Mietvergleich() {
  const [personen, setPersonen] = useState('1');
  const [stufe, setStufe] = useState('IV');
  const [miete, setMiete] = useState('');
  const gruppe = gruppen.find(z => z.haushaltsmitglieder === personen)!;
  const grenze = gruppe.betraege[tabelle.mietenstufen.indexOf(stufe)];
  const klima = KLIMAKOMPONENTE.zeilen.find(z => z.haushaltsmitglieder === personen)!.betrag!;
  const heizung = HEIZKOSTEN.zeilen.find(z => z.haushaltsmitglieder === personen)!.gesamt!;
  const deckel = Math.round((grenze + klima) * 100);
  const betrag = cent(miete);
  const basis = Math.min(betrag ?? 0, deckel);
  return (
    <section id="mietvergleich" class="mt-8 border border-rule bg-paper p-5">
      <h2 class="font-display text-2xl">Welche Miete zählt für mein Wohngeld?</h2>
      <p class="mt-3"><strong>Nur für {isoToGerman(tabelle.gilt_ab)} bis {isoToGerman(tabelle.gilt_bis)}.</strong>{' '}
        Für Mietwohnungen mit ein bis fünf Personen, bei denen alle Haushaltsmitglieder berücksichtigt werden.
        Nicht für Heime, Mischhaushalte oder Zeiträume ab 2027.</p>
      <p class="my-3">Suchen Sie im Berechnungsbogen die Miete vor der Begrenzung.
        In der Regel zählen Kaltmiete und kalte Betriebskosten. Lassen Sie Heizkosten,
        Warmwasser und den Stellplatz weg. Nutzen Sie die Mietenstufe Ihrer Gemeinde.
        Die Eingaben bleiben im Browser.</p>
      <div class="grid gap-3 sm:grid-cols-2">
        <label>Haushaltsmitglieder
          <select class="mt-1 block w-full border bg-paper p-2" value={personen} onChange={e => setPersonen(e.currentTarget.value)}>
            {gruppen.map(g => <option key={g.haushaltsmitglieder} value={g.haushaltsmitglieder}>{g.haushaltsmitglieder}</option>)}
          </select>
        </label>
        <label>Mietenstufe
          <select class="mt-1 block w-full border bg-paper p-2" value={stufe} onChange={e => setStufe(e.currentTarget.value)}>
            {tabelle.mietenstufen.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <Betrag label="Monatliche Miete vor Begrenzung" value={miete} change={setMiete} />
      </div>
      <div role="status" class="mt-4 border-l-4 border-marker pl-4 tabular-nums">
        <p>Höchstbetrag {euro(grenze)} + Klimakomponente {euro(klima)} = {euro(deckel / 100)}</p>
        {betrag === null ? <p>{miete ? 'Bitte einen Betrag ohne Tausenderpunkt eingeben, etwa 600,50.' : 'Tragen Sie die Miete ein, um Ihren Rechenweg zu sehen.'}</p> :
          <>
            <p>{betrag > deckel ? euro((betrag - deckel) / 100) + ' liegen über der Grenze.' : 'Die gesamte eingegebene Miete liegt innerhalb der Grenze.'}</p>
            <p>Berücksichtigte Miete {euro(basis / 100)} + Heizkostenentlastung {euro(heizung)}
              {' '}= <strong>{euro(basis / 100 + heizung)} vor Rundung</strong></p>
          </>}
      </div>
      <p class="mt-3">Vergleichen Sie diesen Zwischenwert mit der Mietposition im Rechenbogen.
        Für die Auszahlung fehlt unter anderem das Einkommen. Bei einer Abweichung prüfen Sie zuerst,
        ob die Behörde einen Mietbestandteil abgezogen hat oder eine andere Mietenstufe verwendet.
        {' '}<a class="underline" href="https://www.gesetze-im-internet.de/wogg/__11.html">§ 11 WoGG</a></p>
    </section>
  );
}
