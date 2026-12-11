import type { ArabicFontId } from '@/constants/arabic-fonts'
import { buildCollectionPdfHtml } from '@/lib/pdf/collection-pdf-html'
import {
  PDF_PAGE,
  PDF_UNIT_ANDROID,
  PDF_UNIT_BROWSER,
  PDF_UNIT_IOS,
  pdfFileName,
  type PdfExportOptions,
} from '@/lib/pdf/pdf-config'
import { loadPdfFonts } from '@/lib/pdf/pdf-fonts'
import type { TFunction } from '@/locales'
import type { Dua } from '@/redux/reducers/duasSlice'
import { Directory, File } from 'expo-file-system'
import * as FileSystem from 'expo-file-system/legacy'
import * as Print from 'expo-print'
import { Platform } from 'react-native'

/** Why an export could not be done, so the screen can say something fitting. */
export type PdfExportErrorCode = 'failed'

export class PdfExportError extends Error {
  constructor(
    public readonly code: PdfExportErrorCode,
    cause?: unknown,
  ) {
    super(`PDF export failed: ${code}${cause instanceof Error ? ` (${cause.message})` : ''}`)
    this.name = 'PdfExportError'
  }
}

export interface CreateCollectionPdfParams {
  collectionName: string
  duas: Dua[]
  options: PdfExportOptions
  translationLanguage: string
  arabicFont: ArabicFontId
  t: TFunction
}

/**
 * Makes the PDF of a collection on the device (no server) and returns the file's uri. The file is named after
 * the collection.
 *
 * Steps: read the fonts, build the HTML, let the system print it to a PDF file, give the file its name.
 */
export async function createCollectionPdf(params: CreateCollectionPdfParams): Promise<string> {
  const { collectionName, duas, options, translationLanguage, arabicFont, t } = params

  // in a browser there is no file to make: use printCollectionPdfInBrowser
  if (Platform.OS === 'web') throw new PdfExportError('failed')

  try {
    const fonts = await loadPdfFonts(arabicFont)
    const html = buildCollectionPdfHtml({
      collectionName,
      duas,
      options,
      translationLanguage,
      fonts,
      unit: Platform.OS === 'ios' ? PDF_UNIT_IOS : PDF_UNIT_ANDROID,
      t,
    })

    const printed = await Print.printToFileAsync({
      html,
      width: PDF_PAGE.width,
      height: PDF_PAGE.height,
      // Android only: the system font size must not change the layout the pages were planned for
      textZoom: 100,
    })

    // printToFileAsync picks a random name: the PDF is named after the collection instead
    const target = `${FileSystem.cacheDirectory}${pdfFileName(collectionName)}.pdf`
    await FileSystem.deleteAsync(target, { idempotent: true })
    await FileSystem.moveAsync({ from: printed.uri, to: target })
    return target
  } catch (error) {
    throw new PdfExportError('failed', error)
  }
}

/**
 * Saves the PDF on the device, in a folder the user picks (the system folder picker: Downloads, Files, iCloud Drive...).
 * Android uses its Storage Access Framework (the one that can write into Downloads); iOS copies the file into the
 * picked folder. Returns false when the user did not pick a folder.
 */
export async function savePdfToDevice(fileUri: string, fileName: string): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      const { StorageAccessFramework } = FileSystem
      const permission = await StorageAccessFramework.requestDirectoryPermissionsAsync()
      if (!permission.granted) return false

      const base64 = await FileSystem.readAsStringAsync(fileUri, { encoding: FileSystem.EncodingType.Base64 })
      // a file with the same name is not replaced: the system names the new one "name (1).pdf"
      const target = await StorageAccessFramework.createFileAsync(permission.directoryUri, fileName, 'application/pdf')
      await FileSystem.writeAsStringAsync(target, base64, { encoding: FileSystem.EncodingType.Base64 })
      return true
    }

    const folder = await Directory.pickDirectoryAsync().catch(() => null) // null: the picker was closed without choosing
    if (!folder) return false
    const target = new File(folder.uri, `${fileName}.pdf`)
    if (target.exists) target.delete() // exporting the same collection twice replaces the first file
    new File(fileUri).copy(target)
    return true
  } catch (error) {
    throw new PdfExportError('failed', error)
  }
}

/**
 * Prints an HTML document from a hidden frame, so the browser's print dialog (Save as PDF, or a printer) shows the
 * PDF pages and not the app. The page title is the suggested file name.
 */
function printHtmlInBrowser(html: string, fileName: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe')
    // off screen but at the size of an A4 page (a frame of 0 x 0 can print as an empty page)
    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0'
    const previousTitle = document.title
    let finished = false

    const finish = (error?: unknown) => {
      if (finished) return
      finished = true
      document.title = previousTitle
      frame.remove()
      if (error) reject(error)
      else resolve()
    }

    frame.onload = async () => {
      try {
        const win = frame.contentWindow
        if (!win) throw new Error('No print frame')
        // the fonts are in the document as data, but need a moment to be ready
        await win.document.fonts?.ready
        win.addEventListener('afterprint', () => finish())
        document.title = fileName
        win.focus()
        win.print() // blocks until the dialog is closed
        // some browsers do not report afterprint: do not keep the frame forever
        setTimeout(() => finish(), 2000)
      } catch (error) {
        finish(error)
      }
    }
    frame.srcdoc = html
    document.body.appendChild(frame)
  })
}

/** Web: opens the browser's print dialog with the PDF pages, where "Save as PDF" saves the file. */
export async function printCollectionPdfInBrowser(params: CreateCollectionPdfParams): Promise<void> {
  const { collectionName, duas, options, translationLanguage, arabicFont, t } = params
  try {
    const fonts = await loadPdfFonts(arabicFont)
    const html = buildCollectionPdfHtml({
      collectionName,
      duas,
      options,
      translationLanguage,
      fonts,
      unit: PDF_UNIT_BROWSER,
      cssPageSize: true,
      t,
    })
    await printHtmlInBrowser(html, pdfFileName(collectionName))
  } catch (error) {
    throw new PdfExportError('failed', error)
  }
}
