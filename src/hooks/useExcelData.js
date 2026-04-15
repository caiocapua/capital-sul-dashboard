import { useState, useCallback } from 'react'
import * as XLSX from 'xlsx'

/**
 * Detecta se o arquivo é um CSV (extensão .csv ou conteúdo com separador ;)
 */
function isCSV(file) {
  return file.name.toLowerCase().endsWith('.csv')
}

/**
 * Lê um CSV com separador ";" e encoding ISO-8859-1 (Latin-1),
 * retornando array de objetos com os cabeçalhos como chaves.
 */
function lerCSV(texto) {
  const linhas = texto.split(/\r?\n/).filter((l) => l.trim())
  if (!linhas.length) return []

  const cabecalho = linhas[0].split(';').map((c) => c.trim().replace(/^"|"$/g, ''))
  const dados = []

  for (let i = 1; i < linhas.length; i++) {
    const cols = linhas[i].split(';').map((c) => c.trim().replace(/^"|"$/g, ''))
    if (cols.length < 2) continue
    const obj = {}
    cabecalho.forEach((campo, idx) => {
      obj[campo] = cols[idx] ?? null
    })
    dados.push(obj)
  }

  return dados
}

/**
 * Hook responsável por ler o arquivo Excel (.xlsx/.xls) ou CSV (;) e retornar
 * os dados mapeados por aba, além de metadados do arquivo.
 */
export function useExcelData() {
  const [dados, setDados] = useState(null)
  const [metaArquivo, setMetaArquivo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState(null)

  const lerArquivo = useCallback((file) => {
    if (!file) return
    setLoading(true)
    setErro(null)

    if (isCSV(file)) {
      // Lê como texto com encoding Latin-1 para preservar ç, ã, é
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const texto = e.target.result
          const linhas = lerCSV(texto)
          const nomeFake = 'Dados'
          setDados({ abas: { [nomeFake]: linhas }, sheetNames: [nomeFake] })
          setMetaArquivo({ nome: file.name, dataHora: new Date().toLocaleString('pt-BR') })
        } catch (err) {
          setErro('Erro ao ler o CSV. Verifique o arquivo.')
          console.error(err)
        } finally {
          setLoading(false)
        }
      }
      reader.onerror = () => { setErro('Não foi possível ler o arquivo.'); setLoading(false) }
      reader.readAsText(file, 'ISO-8859-1')
    } else {
      // Excel .xlsx / .xls via SheetJS
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const buffer = e.target.result
          const wb = XLSX.read(buffer, { type: 'array', cellDates: true, codepage: 1252 })
          const abas = {}
          wb.SheetNames.forEach((nome) => {
            const ws = wb.Sheets[nome]
            const json = XLSX.utils.sheet_to_json(ws, { defval: null, raw: false })
            abas[nome] = json
          })
          setDados({ abas, sheetNames: wb.SheetNames })
          setMetaArquivo({ nome: file.name, dataHora: new Date().toLocaleString('pt-BR') })
        } catch (err) {
          setErro('Erro ao ler o arquivo. Verifique se é um .xlsx, .xls ou .csv válido.')
          console.error(err)
        } finally {
          setLoading(false)
        }
      }
      reader.onerror = () => { setErro('Não foi possível ler o arquivo.'); setLoading(false) }
      reader.readAsArrayBuffer(file)
    }
  }, [])

  return { dados, metaArquivo, loading, erro, lerArquivo }
}
