import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'

/** Exporta uma tabela (colunas + linhas) para CSV */
export function exportarCSV(colunas, linhas, nomeArquivo = 'tabela') {
  const cabecalho = colunas.join(';')
  const corpo = linhas.map((l) => colunas.map((c) => l[c] ?? '').join(';'))
  const csv = [cabecalho, ...corpo].join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  saveAs(blob, `${nomeArquivo}.csv`)
}

/** Exporta um gráfico Chart.js como PNG */
export async function exportarGraficoPNG(chartRef, nomeArquivo = 'grafico') {
  if (!chartRef?.current) return
  const url = chartRef.current.toBase64Image('image/png', 1)
  const a = document.createElement('a')
  a.href = url
  a.download = `${nomeArquivo}.png`
  a.click()
}

/** Exporta um elemento HTML como PNG usando html2canvas */
export async function exportarElementoPNG(elementoId, nomeArquivo = 'secao') {
  const el = document.getElementById(elementoId)
  if (!el) return
  const canvas = await html2canvas(el, { scale: 2, useCORS: true })
  canvas.toBlob((blob) => saveAs(blob, `${nomeArquivo}.png`))
}

/** Exporta a aba ativa como PDF */
export async function exportarAbaPDF(elementoId, nomeArquivo = 'dashboard') {
  const el = document.getElementById(elementoId)
  if (!el) return
  const canvas = await html2canvas(el, { scale: 2, useCORS: true })
  const imgData = canvas.toDataURL('image/png')
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const largura = pdf.internal.pageSize.getWidth()
  const altura = (canvas.height / canvas.width) * largura
  pdf.addImage(imgData, 'PNG', 0, 0, largura, altura)
  pdf.save(`${nomeArquivo}.pdf`)
}

/** Exporta tudo como ZIP: PNGs de gráficos + CSVs de tabelas + PDF da aba */
export async function exportarTudo(abaNome) {
  const zip = new JSZip()

  // Captura todos os canvas (gráficos Chart.js) e elementos marcados
  const canvases = document.querySelectorAll('canvas')
  canvases.forEach((canvas, i) => {
    const dataUrl = canvas.toDataURL('image/png').split(',')[1]
    zip.file(`grafico_${i + 1}.png`, dataUrl, { base64: true })
  })

  // Captura o conteúdo da aba como PDF
  const el = document.getElementById('tab-content')
  if (el) {
    const canvas = await html2canvas(el, { scale: 2, useCORS: true })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
    const largura = pdf.internal.pageSize.getWidth()
    const altura = (canvas.height / canvas.width) * largura
    pdf.addImage(imgData, 'PNG', 0, 0, largura, altura)
    zip.file(`${abaNome}.pdf`, pdf.output('blob'))
  }

  const blob = await zip.generateAsync({ type: 'blob' })
  saveAs(blob, `dashboard_${abaNome}.zip`)
}
