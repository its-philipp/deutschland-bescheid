import { useState } from 'preact/hooks';
import Betrag, { cent } from './Betrag';
import { euro } from '../lib/format';

const leer = () => ({ gezahlt: '', neu: '' });

export default function Erstattungsvergleich() {
  const [monate, setMonate] = useState([leer(), leer()]);
  const [forderung, setForderung] = useState('');
  const differenzen = monate.map(m => {
    const alt = cent(m.gezahlt);
    const neu = cent(m.neu);
    return alt === null || neu === null ? null : alt - neu;
  });
  const summe = differenzen.reduce<number>((s, d) => s + (d ?? 0), 0);
  const soll = cent(forderung);
  return (
    <section id="erstattungsvergleich" class="mt-8 border border-rule bg-paper p-5">
      <h2 class="font-display text-2xl">Passt die Rückforderung zur Monatsübersicht?</h2>
      <p class="my-3">Nehmen Sie die Berechnungsbögen für <strong>eine Person</strong> zur Hand.
        Übertragen Sie je Monat den ursprünglich gezahlten Betrag und den neuen Anspruch.
        Eine Überweisung für die ganze Familie lässt sich hier nicht vergleichen.
        Geben Sie Beträge wie 720,50 ein. Alle Eingaben bleiben im Browser.</p>
      {monate.map((monat, i) => (
        <fieldset key={i} class="mt-4 border-t border-rule py-2">
          <legend class="pr-3 font-semibold">Monat {i + 1}</legend>
          <div class="grid gap-3 sm:grid-cols-2">
            {(['gezahlt', 'neu'] as const).map(feld => (
              <Betrag key={feld} label={feld === 'gezahlt' ? 'Gezahlt' : 'Neu bewilligt'} value={monat[feld]}
                change={wert => setMonate(monate.map((m, j) => i === j ? { ...m, [feld]: wert } : m))} />
            ))}
          </div>
          <p class="mt-2 tabular-nums">{differenzen[i] === null ? 'Beide Beträge mit maximal zwei Nachkommastellen eintragen.' : 'Differenz ' + euro(differenzen[i] / 100)}</p>
        </fieldset>
      ))}
      <div class="my-4 flex flex-wrap gap-4">
        <button type="button" class="underline" onClick={() => setMonate([...monate, leer()])}>Monat hinzufügen</button>
        {monate.length > 1 && <button type="button" class="underline" onClick={() => setMonate(monate.slice(0, -1))}>Letzten Monat entfernen</button>}
      </div>
      <Betrag label="Forderung für diese Person und Monate" value={forderung} change={setForderung} />
      <p role="status" class="my-4 border-l-4 border-marker pl-4 font-medium tabular-nums">
        {differenzen.some(d => d !== null && d < 0)
          ? 'In mindestens einem Monat ist der neue Anspruch höher. Klären Sie diesen Monat gesondert, bevor Sie Beträge verrechnen.'
          : differenzen.includes(null) ? 'Für die Summe fehlen gültige Monatsbeträge.'
          : <>Summe der Differenzen {euro(summe / 100)}.{' '}
            {soll === null ? 'Tragen Sie zum Vergleich die Forderung ohne Tausenderpunkt ein.'
              : soll === summe ? 'Die Beträge stimmen rechnerisch überein.'
              : 'Die Forderung ist um ' + euro(Math.abs(soll - summe) / 100) + (soll > summe ? ' höher.' : ' niedriger.')}
          </>}
      </p>
      <p>Bei einer Abweichung vergleichen Sie die einzelnen Monatszeilen. Beispiel für eine Rückfrage
        an das Jobcenter: „Für Juni komme ich auf 110 Euro Differenz. Welcher Betrag wurde für Juni als bereits gezahlt angesetzt?“
        Eine Rückfrage wahrt keine Widerspruchsfrist.</p>
      <button type="button" class="mt-3 underline" onClick={() => { setMonate([leer(), leer()]); setForderung(''); }}>Eingaben löschen</button>
    </section>
  );
}
