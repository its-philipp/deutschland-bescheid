export const laender = {
  BW: 'Baden-Württemberg', BY: 'Bayern', BE: 'Berlin', BB: 'Brandenburg',
  HB: 'Bremen', HH: 'Hamburg', HE: 'Hessen', MV: 'Mecklenburg-Vorpommern',
  NI: 'Niedersachsen', NW: 'Nordrhein-Westfalen', RP: 'Rheinland-Pfalz',
  SL: 'Saarland', SN: 'Sachsen', ST: 'Sachsen-Anhalt', SH: 'Schleswig-Holstein',
  TH: 'Thüringen',
};
export type Land = keyof typeof laender;

// Bundesbank-Kalender 2027. Nur landesweite Regeln, keine örtlichen Ausnahmen.
export function landesfeiertag(d: Date, land: Land, ostern: number): string | undefined {
  const tag = d.toISOString().slice(5, 10);
  const jahr = d.getUTCFullYear();
  if (tag === '01-06' && ['BW', 'BY', 'ST'].includes(land)) return 'Heilige Drei Könige';
  if (tag === '03-08' && ((land === 'BE' && jahr >= 2019) || (land === 'MV' && jahr >= 2023)))
    return 'Internationaler Frauentag';
  if (d.getTime() === ostern + 60 * 86400000 && ['BW','BY','HE','NW','RP','SL'].includes(land))
    return 'Fronleichnam';
  if (tag === '08-15' && land === 'SL') return 'Mariä Himmelfahrt';
  if (tag === '09-20' && land === 'TH' && jahr >= 2019) return 'Weltkindertag';
  if (tag === '10-31' && ['BB','HB','HH','MV','NI','SN','ST','SH','TH'].includes(land))
    return 'Reformationstag';
  if (tag === '11-01' && ['BW','BY','NW','RP','SL'].includes(land)) return 'Allerheiligen';
  // Mittwoch vor dem 23. November.
  if (land === 'SN' && tag >= '11-16' && tag <= '11-22' && d.getUTCDay() === 3)
    return 'Buß- und Bettag';
}
