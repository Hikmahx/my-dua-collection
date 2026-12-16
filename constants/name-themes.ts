/**
 * The themes the 99 Names of Allah can be filtered by (the badges on the Names list), each with the
 * Names that belong to it. A Name is its number as a string, the `id` in `data/names_of_allah.json`
 * (see DATA.md for a number-to-name table). A Name can be in several themes, and some are in none: a
 * theme only lists the Names that clearly fit it, so a few have only 2 or 3.
 *
 * The order here is the order of the badges. The label of each theme is `names.theme.<id>` in the locales.
 * Reviewed by a knowledgeable person before release, like the rest of the Names data.
 */
export const NAME_THEMES = {
  istighfar: ['14', '34', '80', '82'], // Al-Ghaffar, Al-Ghafur, At-Tawwaab, Al-'Afuww
  gratitude: ['35', '56'], // Ash-Shakur, Al-Hameed
  mercy: ['1', '2', '79', '83'], // Ar-Rahman, Ar-Raheem, Al-Barr, Ar-Ra'uf
  rizq: ['16', '17', '18', '21', '39', '42', '45', '89'], // Al-Wahhaab, Ar-Razzaq, Al-Fattah, Al-Basit, Al-Muqit, Al-Kareem, Al-Waasi', Al-Mughni
  protection: ['5', '6', '7', '38', '52', '55', '68'], // As-Salam, Al-Mu'min, Al-Muhaymin, Al-Hafeez, Al-Wakeel, Al-Waliyy, As-Samad
  guidance: ['93', '94', '98'], // An-Nur, Al-Haadi, Ar-Rashid
  jannah: ['5', '49', '59', '60', '87', '97'], // As-Salam, Al-Ba'ith, Al-Mu'id, Al-Muhyi, Al-Jaami', Al-Warith
  love: ['35', '47'], // Ash-Shakur, Al-Wadud
  closeness: ['26', '44', '55'], // As-Samee', Al-Mujeeb, Al-Waliyy
  patience: ['32', '99'], // Al-Haleem, As-Sabur
  wisdom: ['19', '30', '31', '46'], // Al-'Aleem, Al-Lateef, Al-Khabeer, Al-Hakeem
  justice: ['28', '29', '40', '57', '81', '86'], // Al-Hakam, Al-'Adl, Al-Haseeb, Al-Muhsi, Al-Muntaqim, Al-Muqsit
  power: ['3', '8', '9', '10', '15', '53', '54', '69', '70', '84'], // Al-Malik, Al-'Azeez, Al-Jabbar, Al-Mutakabbir, Al-Qahhaar, Al-Qawiyy, Al-Mateen, Al-Qadir, Al-Muqtadir, Malik-ul-Mulk
  elevation: ['23', '24', '36', '78'], // Ar-Rafi', Al-Mu'izz, Al-'Aliyy, Al-Muta'aali
  creativity: ['11', '12', '13', '58', '95'], // Al-Khaliq, Al-Bari', Al-Musawwir, Al-Mubdi', Al-Badi'
} as const satisfies Record<string, readonly string[]>

export type NameThemeId = keyof typeof NAME_THEMES

/** The theme ids, in the order of the badges. */
export const NAME_THEME_IDS = Object.keys(NAME_THEMES) as NameThemeId[]

/** Whether a value (a route param, say) is the id of a theme. */
export const isNameThemeId = (value: unknown): value is NameThemeId => typeof value === 'string' && value in NAME_THEMES

/** The other way round: the themes of each Name, built once from NAME_THEMES. */
const themesByName = new Map<string, NameThemeId[]>()
for (const themeId of NAME_THEME_IDS) {
  for (const nameId of NAME_THEMES[themeId]) themesByName.set(nameId, [...(themesByName.get(nameId) ?? []), themeId])
}

/** The themes a Name belongs to (empty for a Name in none), given its number as a string. */
export const getNameThemes = (nameId: string): NameThemeId[] => themesByName.get(nameId) ?? []
