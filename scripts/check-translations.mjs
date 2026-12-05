// Lists what each language is missing: UI texts (locales/<code>.ts vs en.ts) and data ids (locales/content/<code>/<file>.json
// vs data/<file>.json). Overlay ids that are not in the data any more are reported too. Run: npm run check:translations
// Nothing is listed here: the files to check are the ones in the language folders, matched by name to the data files.
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const uiKeys = (path) => new Set([...readFileSync(path, 'utf8').matchAll(/^ {2}'([^']+)':/gm)].map((m) => m[1]))
const folders = (path) => readdirSync(path, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
const files = (path) => readdirSync(path).filter((name) => name.endsWith('.json'))

const languages = folders('locales/content')
const translatedFiles = new Set(languages.flatMap((language) => files(`locales/content/${language}`)))
const enKeys = uiKeys('locales/en.ts')
let problems = 0
const report = (language, what, ids) => {
  if (ids.length === 0) return
  problems += ids.length
  console.log(`[${language}] ${what} (${ids.length}): ${ids.slice(0, 12).join(', ')}${ids.length > 12 ? ', ...' : ''}`)
}

for (const language of languages) {
  const ui = `locales/${language}.ts`
  if (existsSync(ui)) {
    const keys = uiKeys(ui)
    report(language, 'UI texts missing', [...enKeys].filter((key) => !keys.has(key)))
    report(language, 'UI texts that are not in en.ts', [...keys].filter((key) => !enKeys.has(key)))
  } else {
    console.log(`[${language}] no ${ui}`)
  }

  for (const file of translatedFiles) {
    const path = `locales/content/${language}/${file}`
    if (!existsSync(path)) {
      console.log(`[${language}] ${file}: not translated yet`)
      continue
    }
    const translated = Object.keys(read(path))
    // a file with no data file of the same name (the topics, which are in the code) has no ids to compare with
    if (!existsSync(`data/${file}`)) continue
    const ids = read(`data/${file}`).map((item) => String(item.id))
    // the pre-made duas only translate a title and an info, and many (the dhikr) are transliterations: nothing to require
    if (file !== 'dua.json') report(language, `${file} missing`, ids.filter((id) => !translated.includes(id)))
    report(language, `${file} has ids that are not in the data`, translated.filter((id) => !ids.includes(id)))
  }
}
console.log(problems === 0 ? 'Nothing missing.' : `${problems} to fix.`)
process.exit(problems === 0 ? 0 : 1)
