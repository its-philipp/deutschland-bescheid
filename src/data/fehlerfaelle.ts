import { euro } from '../lib/format';
import { muster } from './beispielwerte';

// Eigenständige Übungsfälle. Die Vergleichsunterlagen und Beträge sind fiktiv.
const { algTagessatz, unterkunft, rueckforderung, miete } = muster;
const [mai, juni] = rueckforderung;
const heizung = 90;
const stellplatz = 35;
const doppelt = juni.gezahlt - juni.neu;

export const faelle = {
  arbeitslosengeld: {
    titel: 'Der erste Zahlungstag fehlt',
    bescheid: 'Leistungsbeginn 10. Februar 2026. Abgerechnet wurden 18 Tage.',
    beleg: 'Die Zahlungsübersicht endet am 28. Februar. Im Beispiel gibt es keine Unterbrechung.',
    aufloesung: 'Vom 10. bis einschließlich 28. Februar sind es 19 Tage. Wer nur 28 minus 10 rechnet, lässt den ersten Tag weg. Bei ' + euro(algTagessatz) + ' pro Tag wären ' + euro(19 * algTagessatz) + ' zu erwarten. Die Übersicht erklärt nur ' + euro(18 * algTagessatz) + '.',
    frage: 'Welcher Kalendertag fehlt in der Abrechnung vom 10. bis 28. Februar und welchen Grund haben Sie dafür vermerkt?',
    norm: '§ 154 SGB III', quelle: 'sgb_3/__154',
  },
  wohngeld: {
    titel: 'Ist der Stellplatz zweimal abgezogen worden?',
    bescheid: 'Miete vor Begrenzung auf den Höchstbetrag ' + euro(miete - stellplatz) + '.',
    beleg: 'Die Mietbescheinigung nennt ' + euro(miete) + ' einschließlich kalter Nebenkosten. Hinzu kommen separat ' + euro(heizung) + ' für die Heizung und ' + euro(stellplatz) + ' für den Stellplatz.',
    aufloesung: 'Aus der Überweisung von ' + euro(miete + heizung + stellplatz) + ' bleiben nach Abzug beider Zusatzposten ' + euro(miete) + '. Die Abweichung entspricht genau dem Stellplatz. Prüfen Sie, ob der Sachbearbeitung bereits die Miete ohne Stellplatz als Ausgangswert vorlag. Eine spätere Begrenzung durch den Höchstbetrag ist ein eigener Rechenschritt.',
    frage: 'Mit welchem Ausgangsbetrag haben Sie gerechnet und in welcher Zeile wurde der Stellplatz abgezogen?',
    norm: '§ 9 Abs. 2 WoGG', quelle: 'wogg/__9',
  },
  rente: {
    titel: 'Der März fehlt im Versicherungsverlauf',
    bescheid: 'Die Anlage nennt eine Beschäftigung bis 28. Februar und die nächste ab 1. April 2025.',
    beleg: 'In der Jahresmeldung zur Sozialversicherung steht derselbe Arbeitgeber für den Zeitraum 1. Januar bis 31. März 2025.',
    aufloesung: 'Prüfen Sie zuerst alle Zeilen für März, auch auf der Folgeseite. Beiträge können in einem gesonderten Abschnitt stehen. Bleibt die Lücke, vergleichen Sie Versicherungsnummer, Meldezeitraum und eine mögliche Stornomeldung. Aus einer fehlenden Zeile allein lässt sich der Unterschied bei der Rente noch nicht berechnen.',
    frage: 'Unter welcher Position wurde die Beschäftigung im März 2025 berücksichtigt? Die Jahresmeldung führt den Monat auf.',
    norm: '§ 149 SGB VI', quelle: 'sgb_6/__149',
  },
  elterngeld: {
    titel: 'Wurde der Teilzeitbeginn dem richtigen Lebensmonat zugeordnet?',
    bescheid: 'Im dritten Lebensmonat ist bereits eine Teilzeittätigkeit vermerkt. Das Kind wurde am 14. Juni 2026 geboren.',
    beleg: 'Der Arbeitgeber bescheinigt die Wiederaufnahme der Arbeit am 15. September. Auf der Abrechnung steht nur „September“.',
    aufloesung: 'Der dritte Lebensmonat endet am 13. September. Die Tätigkeit beginnt im vierten Lebensmonat, der vom 14. September bis 13. Oktober läuft. Legen Sie die Arbeitgeberbescheinigung neben die Monatsübersicht. Für die Höhe der Einkommensanrechnung sind weitere Angaben erforderlich, etwa die Art der Zahlung.',
    frage: 'Auf welches Datum stützt sich der eingetragene Arbeitsbeginn im dritten Lebensmonat? Laut Bescheinigung begann die Teilzeit am 15. September.',
    norm: '§ 4 BEEG', quelle: 'beeg/__4',
  },
  bafoeg: {
    titel: 'Eigene Adresse und trotzdem „bei den Eltern“?',
    bescheid: 'In der Bedarfsberechnung steht „bei den Eltern wohnend“. Die Studentin wohnt in einer anderen Stadt.',
    beleg: 'Die Studentin hat einen eigenen Mietvertrag und zahlt jeden Monat Miete. Die Wohnung gehört ihrem Vater.',
    aufloesung: 'Das erklärt die Einstufung. Beim BAföG gilt auch Wohnraum im Eigentum der Eltern als Wohnen bei den Eltern. Eine Meldebescheinigung klärt die Eigentumsfrage nicht. Gehört die Wohnung dagegen einem fremden Vermieter, prüfen Sie, ob der richtige Vertrag und der Einzugstermin beim Amt vorliegen.',
    frage: 'Welche Wohnsituation haben Sie ab dem Einzugsmonat zugrunde gelegt und welche Unterlage fehlt für die Prüfung?',
    norm: '§ 13 Abs. 3a BAföG', quelle: 'baf_g/__13',
  },
  grundsicherung: {
    titel: 'Auf dem Konto fehlt genau die Miete',
    bescheid: 'In der Zahlungsübersicht steht neben dem eigenen Konto eine zweite Zahlung über ' + euro(unterkunft) + ' an die Hausverwaltung.',
    beleg: 'Auf dem Konto der leistungsberechtigten Person gehen ' + euro(unterkunft) + ' weniger als der bewilligte Gesamtbetrag ein. Sie hat eine Direktzahlung beantragt.',
    aufloesung: 'Addieren Sie die beiden Zahlungen für denselben Monat. Ergibt sich der bewilligte Betrag, ist die Differenz rechnerisch erklärt. Vergleichen Sie auch Empfänger und Mietkonto. Erst der dortige Zahlungseingang zeigt, ob die Hausverwaltung den Betrag richtig verbucht hat.',
    frage: 'Für welchen Mietmonat und unter welchem Verwendungszweck wurde die Direktzahlung an die Hausverwaltung überwiesen?',
    norm: '§ 22 Abs. 7 SGB II', quelle: 'sgb_2/__22',
  },
  erstattung: {
    titel: 'Zwei Monate, aber zweimal der Juni-Betrag',
    bescheid: 'Die Forderungsübersicht nennt für Mai und Juni jeweils ' + euro(doppelt) + ', insgesamt ' + euro(2 * doppelt) + '.',
    beleg: 'Gezahlt wurden für dieselbe Person jeweils ' + euro(mai.gezahlt) + '. Nach neuer Berechnung stehen für Mai ' + euro(mai.neu) + ' und für Juni ' + euro(juni.neu) + ' in der Anlage.',
    aufloesung: 'Für Mai ergibt sich ' + euro(mai.gezahlt - mai.neu) + ', für Juni ' + euro(doppelt) + '. Die Forderung liegt um ' + euro(doppelt - (mai.gezahlt - mai.neu)) + ' über der Summe dieser Differenzen. Genau im Mai passen die Zeilen nicht zusammen. Vergleichen Sie außerdem, ob beide Übersichten dieselben Leistungsarten enthalten.',
    frage: 'Wie setzt sich der Erstattungsbetrag für Mai zusammen? Die Differenz im Berechnungsbogen ist kleiner als in der Forderungsübersicht.',
    norm: '§ 50 SGB X', quelle: 'sgb_10/__50',
  },
};
