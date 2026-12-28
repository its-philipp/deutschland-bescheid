import { useState } from 'preact/hooks';
import Betrag, { cent } from './Betrag';
import { euro } from '../lib/format';

export default function AlgZahlung() {
  const [satz, setSatz] = useState('');
  const [von, setVon] = useState('');
  const [bis, setBis] = useState('');
  const [eingang, setEingang] = useState('');
  const tag = cent(satz);
  const konto = cent(eingang);
  const start = new Date(von);
  const ende = new Date(bis);
  const voll = start.getUTCDate() === 1 &&
    new Date(ende.getTime() + 86400000).getUTCDate() === 1;
  const tage = voll ? 30 : ende.getUTCDate() - start.getUTCDate() + 1;
  const summe = (tag ?? 0) * tage;
  const fehler = !von || !bis ? 'Wählen Sie den ersten und letzten Zahlungstag einschließlich.'
    : von > bis ? 'Der letzte Tag liegt vor dem ersten.'
    : von.slice(0, 7) !== bis.slice(0, 7) ? 'Bitte teilen Sie den Zeitraum am Monatsende und rechnen Sie jeden Monat einzeln.'
    : !tag ? 'Bitte geben Sie einen positiven Tagesbetrag ein, etwa 42,50.'
    : null;

  return (
    <div class="mt-5 border border-rule bg-paper p-4">
      <h3 class="font-display text-xl">Eigene Zahlung vergleichen</h3>
      <p class="my-3">Wählen Sie einen zusammenhängenden Zeitraum in einem Kalendermonat mit gleichbleibendem Tagessatz.
        Bei einer Unterbrechung rechnen Sie jeden Abschnitt einzeln. Alle Eingaben bleiben im Browser.</p>
      <div class="grid gap-3 sm:grid-cols-2">
        <label>Erster bezahlter Tag
          <input type="date" class="block w-full min-w-0 border bg-paper p-2" value={von} onInput={e => setVon(e.currentTarget.value)} />
        </label>
        <label>Letzter bezahlter Tag
          <input type="date" class="block w-full min-w-0 border bg-paper p-2" value={bis} onInput={e => setBis(e.currentTarget.value)} />
        </label>
        <Betrag label="Täglicher Leistungsbetrag" value={satz} change={setSatz} />
        <Betrag label="Gutschrift für diesen Zeitraum (optional)" value={eingang} change={setEingang} />
      </div>
      <div class="mt-4 border-l-4 border-marker pl-3 tabular-nums" role="status">
        {fehler ?? <>
          <p>{voll ? 'Voller Kalendermonat' : 'Teilmonat'} · {tage} {tage === 1 ? 'Tag' : 'Tage'} × {euro(tag! / 100)} = <strong>{euro(summe / 100)}</strong></p>
          {eingang && <p>{konto === null ? 'Gutschrift bitte ohne Tausenderpunkt eingeben.'
            : konto === summe ? 'Die Gutschrift stimmt mit der Rechnung überein.'
            : 'Die Gutschrift liegt ' + euro(Math.abs(konto - summe) / 100) + (konto < summe ? ' darunter.' : ' darüber.')}</p>}
        </>}
      </div>
    </div>
  );
}
