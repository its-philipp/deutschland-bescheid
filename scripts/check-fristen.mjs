/**
 * Die Fristberechnung gegen ihre eigenen Regeln nachrechnen.
 *
 * Die Widerspruchsfrist ist das Produkt dieser Seite: Wer hier landet, will
 * wissen, bis wann er handeln muss. Ein um einen Tag falscher Rechner kostet
 * jemanden sein Widerspruchsrecht — und man sieht ihm nichts an.
 *
 * Der Prüfer implementiert die sieben Regeln aus `widerspruchsfrist.json`
 * **noch einmal**, aus der Beschreibung heraus, und rechnet damit die dort
 * hinterlegten Beispiele nach. Zusätzlich prüfen wir die echte Rechenfunktion gegen feste Erwartungen.
 *
 * Die Kette, jeweils mit ihrer Fundstelle im Datensatz:
 *   1. Bekanntgabe = Aufgabe zur Post + 4 Tage (§ 37 Abs. 2 Satz 1 SGB X)
 *   2. Der Fristlauf beginnt am Tag danach (§ 64 Abs. 1 SGG)
 *   3./4. Ein Monat, endend am zahlgleichen Tag des Folgemonats; fehlt dieser
 *      Tag, endet die Frist mit dem Monat (§ 64 Abs. 2 SGG)
 *   5. Sonnabend, Sonntag oder Feiertag schieben auf den nächsten Werktag
 *      (§ 64 Abs. 3 SGG)
 *
 * Zu den Feiertagen: berücksichtigt sind nur die **bundeseinheitlichen** Tage.
 * Das ist keine Nachlässigkeit, sondern dieselbe Grenze, die der Datensatz
 * selbst zieht — Feiertage sind überwiegend Landesrecht, und ein bundesweiter
 * Rechner darf sie nicht raten.
 *
 * Aufruf: npm run check:fristen
 */
import { berechneFrist } from '../src/lib/frist.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const daten = JSON.parse(readFileSync('src/data/sources/widerspruchsfrist.json', 'utf8'));
const iso = (d) => d.toISOString().slice(0, 10);
const WOCHENTAG = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

/** Bundeseinheitliche Feiertage. Ostersonntag 2026 ist der 5. April. */
const FEIERTAGE = new Set([
  '2026-01-01', '2026-04-03', '2026-04-06', '2026-05-01',
  '2026-05-14', '2026-05-25', '2026-10-03', '2026-12-25', '2026-12-26',
]);

function frist(aufgabeZurPost) {
  const post = new Date(`${aufgabeZurPost}T00:00:00Z`);

  const bekanntgabe = new Date(post);
  bekanntgabe.setUTCDate(bekanntgabe.getUTCDate() + 4);

  const beginn = new Date(bekanntgabe);
  beginn.setUTCDate(beginn.getUTCDate() + 1);

  const tag = bekanntgabe.getUTCDate();
  const ende = new Date(Date.UTC(bekanntgabe.getUTCFullYear(), bekanntgabe.getUTCMonth() + 1, 1));
  const letzterTagDesMonats = new Date(
    Date.UTC(ende.getUTCFullYear(), ende.getUTCMonth() + 1, 0),
  ).getUTCDate();
  ende.setUTCDate(Math.min(tag, letzterTagDesMonats));

  while (ende.getUTCDay() === 0 || ende.getUTCDay() === 6 || FEIERTAGE.has(iso(ende))) {
    ende.setUTCDate(ende.getUTCDate() + 1);
  }

  return {
    bekanntgabe_fiktion: iso(bekanntgabe),
    fristbeginn: iso(beginn),
    fristende: iso(ende),
    fristende_wochentag: WOCHENTAG[ende.getUTCDay()],
  };
}

const fehler = [];
let werte = 0;
for (const b of daten.rechenbeispiele) {
  const gerechnet = frist(b.aufgabe_zur_post);
  const live = berechneFrist({ aufgabeZurPost: b.aufgabe_zur_post });
  assert.deepEqual([live.bekanntgabe, live.fristbeginn, live.fristende, live.fristendeWochentag], Object.values(gerechnet));
  for (const [feld, wert] of Object.entries(gerechnet)) {
    if (b[feld] === undefined) continue;
    werte++;
    if (b[feld] !== wert) {
      fehler.push(`Aufgabe zur Post ${b.aufgabe_zur_post} · ${feld}: Datensatz ${b[feld]}, gerechnet ${wert}`);
    }
  }
}

console.log(`${daten.rechenbeispiele.length} Rechenbeispiele, ${werte} Werte nachgerechnet`);
if (fehler.length) {
  console.error(`\n${fehler.length} Abweichung(en):`);
  for (const f of fehler) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log('Bekanntgabe, Fristbeginn, Fristende und Wochentag stimmen mit den hinterlegten Beispielen überein.');

// Bundesbank, Feiertage in Deutschland 2027. Die Sollwerte sind unabhängig vom Algorithmus.
const prueffaelle = [
  ['2026-11-27', '2027-01-01', '2027-01-04'],
  ['2026-11-21', '2026-12-25', '2026-12-28'],
  ['2027-02-22', '2027-03-26', '2027-03-30'],
  ['2027-04-02', '2027-05-06', '2027-05-07'],
  ['2027-04-13', '2027-05-17', '2027-05-18'],
  ['2026-12-02', '2027-01-06', '2027-01-06'], // nur regional
  ['2026-12-28', '2027-02-01', '2027-02-01'], // Bekanntgabe bleibt Neujahr
  ['2028-03-10', '2028-04-14', '2028-04-18'],
];
for (const [aufgabeZurPost, roh, ende] of prueffaelle) {
  const e = berechneFrist({ aufgabeZurPost });
  assert.equal(e.fristendeVorVerschiebung, roh, aufgabeZurPost);
  assert.equal(e.fristende, ende, aufgabeZurPost);
  assert.equal(e.aufWerktagVerschoben, roh !== ende, aufgabeZurPost);
}
console.log(prueffaelle.length, 'zusätzliche Kalenderfälle bestanden.');

const regionaleFaelle = [
  ['2026-12-02', 'BY', '2027-01-07'],
  ['2026-12-02', 'HH', '2027-01-06'],
  ['2027-02-04', 'BE', '2027-03-09'],
  ['2027-04-23', 'NW', '2027-05-28'],
  ['2027-04-23', 'SN', '2027-05-27'],
  ['2027-08-16', 'TH', '2027-09-21'],
  ['2027-10-13', 'SN', '2027-11-18'],
  ['2027-09-27', 'BY', '2027-11-02'],
  ['2026-09-26', 'HH', '2026-10-30'],
  ['2028-07-11', 'SL', '2028-08-16'],
];
for (const [aufgabeZurPost, land, ende] of regionaleFaelle) {
  assert.equal(berechneFrist({ aufgabeZurPost, land }).fristende, ende, land);
}
console.log(regionaleFaelle.length, 'Landesfälle bestanden.');
assert.equal(berechneFrist({ aufgabeZurPost: '2024-10-27', land: 'HH', belehrungFehltOderFalsch: true }).fristende, '2025-11-03');

assert.equal(berechneFrist({ aufgabeZurPost: '2026-06-08' }).fristende, '2026-07-13');
assert.equal(berechneFrist({ bekanntgabe: '2026-06-16' }).fristende, '2026-07-16');
assert.equal(berechneFrist({ bekanntgabe: '2026-06-16', imAusland: true }).fristende, '2026-09-16');
