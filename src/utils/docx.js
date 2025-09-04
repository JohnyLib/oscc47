import PizZip from 'pizzip'
import Docxtemplater from 'docxtemplater'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'

async function fetchArrayBuffer(url) {
  const res = await fetch(url)
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Failed to load template ${url} (status ${res.status}). Body: ${text.slice(0, 120)}...`)
  }
  const contentType = res.headers.get('content-type') || ''
  // Accept common docx or generic binary; only reject if it's clearly HTML (dev server fallback)
  if (contentType.includes('text/html')) {
    const text = await res.text().catch(() => '')
    throw new Error(`Unexpected content-type for ${url}: ${contentType}. Body: ${text.slice(0, 120)}...`)
  }
  return await res.arrayBuffer()
}

export async function renderDocxFromTemplate(templateUrl, data) {
  const content = await fetchArrayBuffer(templateUrl)
  const zip = new PizZip(content)
  const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true })
  doc.setData(data)
  try {
    doc.render()
  } catch (e) {
    throw new Error(`Docx render error: ${e.message}`)
  }
  const out = doc.getZip().generate({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' })
  return out
}

export async function renderMultipleAndZip(filesSpec, zipName) {
  const zip = new JSZip()
  for (const { url, data, name } of filesSpec) {
    const blob = await renderDocxFromTemplate(url, data)
    zip.file(name, blob)
  }
  const zipped = await zip.generateAsync({ type: 'blob' })
  saveAs(zipped, zipName)
}
