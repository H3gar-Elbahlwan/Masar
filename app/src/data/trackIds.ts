// The quiz and the M2 pages use short track ids; the master uses its own. Six differ (pairs checked by name and slug).
export const M2_TO_MASTER: Readonly<Record<string, string>> = { sw: 'swdev', nsec: 'sec', pen: 'pentest', ux: 'uiux', ve: 'video', mkt: 'dm' }

export const toMasterTrackId = (id: string): string => M2_TO_MASTER[id] ?? id
