/**
 * Funções utilitárias para processar os dados do arquivo real da Capital Sul.
 *
 * Colunas reais:
 *  Recurso, Janela de Serviço, Intervalo de Tempo, Início Previsto,
 *  Término da Atividade, Tipo de Atividade, Número da Ordem de Serviço,
 *  Status, Data Agendada para Execução (dd/mm/aa), SLA Começo, SLA Fim,
 *  Zona de Trabalho, Habilidades de Trabalho,
 *  Motivo de Não Completada, Motivo de Cancelamento
 */

/** Converte valor para número (retorna 0 se inválido) */
export function num(val) {
  if (val === null || val === undefined || val === '') return 0
  const n = parseFloat(String(val).replace(',', '.'))
  return isNaN(n) ? 0 : n
}

/** Formata percentual: "85.3%" */
export function pct(val) {
  return `${num(val).toFixed(1)}%`
}

/**
 * Parseia datas no formato dd/mm/aa ou dd/mm/aaaa, além de ISO.
 * Retorna objeto Date ou null.
 */
export function parsearData(raw) {
  if (!raw) return null
  const s = String(raw).trim()

  // dd/mm/aa ou dd/mm/aaaa
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/)
  if (m) {
    let ano = parseInt(m[3])
    if (ano < 100) ano += 2000
    const d = new Date(ano, parseInt(m[2]) - 1, parseInt(m[1]))
    return isNaN(d) ? null : d
  }

  // ISO ou outros
  const d = new Date(s)
  return isNaN(d) ? null : d
}

/** Formata uma data para dd/mm */
export function formatarDiaMes(raw) {
  const d = parsearData(raw)
  if (!d) return String(raw)
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

/**
 * Determina a categoria de uma atividade a partir de "Tipo de Atividade"
 */
export function categoriaAtividade(tipoAtividade) {
  if (!tipoAtividade) return 'Serviços'
  const t = String(tipoAtividade).toLowerCase()
  if (t.includes('instalação') || t.includes('instalacao')) return 'Instalação'
  if (t.includes('defeito') || t.includes('reparo'))         return 'Reparos'
  if (t.includes('desconex'))                                return 'Desconexão'
  return 'Serviços'
}

/**
 * Verifica se uma linha "chegou no slot":
 * Status = "Concluída" (case-insensitive, ignora acentos)
 */
export function chegouNoSlot(linha) {
  const status = String(linha['Status'] ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  return status === 'concluida' || status === 'concluída'
}

/**
 * Normaliza o nome do slot para comparação.
 * "08:30 - 10:30" e "08:30-10:30" ambos → "08:30-10:30"
 */
export function normalizarSlot(janela) {
  if (!janela) return ''
  return String(janela).replace(/\s/g, '')
}

/** Slots canônicos do arquivo */
export const SLOTS = [
  { label: '08:30-10:30', match: ['08:30-10:30', '08:30 - 10:30'] },
  { label: '10:30-12:30', match: ['10:30-12:30', '10:30 - 12:30'] },
  { label: '14:00-16:00', match: ['14:00-16:00', '14:00 - 16:00'] },
  { label: '16:00-18:00', match: ['16:00-18:00', '16:00 - 18:00'] },
  { label: 'Dia Completo', match: ['DiaCompleto', 'Dia Completo'] },
]

/** Retorna qual slot canônico corresponde a uma linha */
export function slotDaLinha(linha) {
  const janela = normalizarSlot(linha['Janela de Serviço'] ?? linha['Intervalo de Tempo'] ?? '')
  const slot = SLOTS.find((s) => s.match.some((m) => normalizarSlot(m) === janela))
  return slot?.label ?? janela
}

/**
 * Agrupa linhas por uma chave e retorna Map<chave, linhas[]>
 */
export function agrupar(linhas, chave) {
  const map = new Map()
  linhas.forEach((linha) => {
    const k = linha[chave] ?? 'Sem valor'
    if (!map.has(k)) map.set(k, [])
    map.get(k).push(linha)
  })
  return map
}

/**
 * Pivot table: linhas = valores únicos de campoLinha, colunas = valores únicos de campoColuna
 * célula = redutor(linhas filtradas para aquela combinação)
 */
export function pivot(linhas, campoLinha, campoColuna, redutor) {
  const linhasUnicas = [...new Set(linhas.map((l) => l[campoLinha] ?? ''))].filter(Boolean).sort()
  const colunasUnicas = [...new Set(linhas.map((l) => l[campoColuna] ?? ''))].filter(Boolean).sort()

  const tabela = linhasUnicas.map((lin) => {
    const obj = { [campoLinha]: lin }
    let total = 0
    colunasUnicas.forEach((col) => {
      const cells = linhas.filter((l) => l[campoLinha] === lin && l[campoColuna] === col)
      const val = redutor(cells)
      obj[col] = val
      total += num(val)
    })
    obj['Total'] = total || ''
    return obj
  })

  return { tabela, colunas: [campoLinha, ...colunasUnicas, 'Total'] }
}

/** Calcula média de um campo numérico */
export function media(linhas, campo) {
  const vals = linhas.map((l) => num(l[campo])).filter((n) => n > 0)
  if (!vals.length) return 0
  return vals.reduce((a, b) => a + b, 0) / vals.length
}

/** Percentual de linhas que satisfazem uma condição */
export function percentual(linhas, condicao) {
  if (!linhas.length) return 0
  return (linhas.filter(condicao).length / linhas.length) * 100
}
