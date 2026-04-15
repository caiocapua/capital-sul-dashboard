import React, { useMemo } from 'react'
import DataTable from '../DataTable'
import { pivot, num, formatarDiaMes, chegouNoSlot } from '../../utils/dataHelpers'
import './Tab.css'

/**
 * Aba 2 — Analítico
 *
 * Tabelas dinâmicas (pivot) com:
 *  - Linhas = Recurso (grupo)
 *  - Colunas = Data Agendada para Execução (dd/mm)
 *  - Célula = contagem de atividades concluídas (MO Produtiva) ou total de OS (Moeda Alta)
 *
 * Linha de total "TEL CAPITAL" em negrito.
 */
export default function TabAnalitico({ linhas = [] }) {
  const { pivotConcluidas, pivotTotal } = useMemo(() => {
    if (!linhas.length) return {}

    // Adiciona coluna de data formatada (dd/mm) para usar no pivot
    const linhasComData = linhas.map((l) => ({
      ...l,
      _data: formatarDiaMes(l['Data Agendada para Execução']),
    }))

    // Pivot — MO Produtiva (concluídas por recurso/dia)
    const pConc = pivot(
      linhasComData,
      'Recurso',
      '_data',
      (cells) => cells.filter(chegouNoSlot).length || ''
    )

    // Linha de total TEL CAPITAL (soma de cada coluna)
    if (pConc.tabela.length > 0) {
      const totalRow = { Recurso: 'TEL CAPITAL' }
      pConc.colunas.slice(1).forEach((col) => {
        const soma = pConc.tabela.reduce((acc, row) => acc + num(row[col]), 0)
        totalRow[col] = soma || ''
      })
      pConc.totalRow = totalRow
    }

    // Pivot — Moeda Alta / Total de OS por recurso/dia
    const pTotal = pivot(
      linhasComData,
      'Recurso',
      '_data',
      (cells) => cells.length || ''
    )

    if (pTotal.tabela.length > 0) {
      const totalRow = { Recurso: 'TEL CAPITAL' }
      pTotal.colunas.slice(1).forEach((col) => {
        const soma = pTotal.tabela.reduce((acc, row) => acc + num(row[col]), 0)
        totalRow[col] = soma || ''
      })
      pTotal.totalRow = totalRow
    }

    return { pivotConcluidas: pConc, pivotTotal: pTotal }
  }, [linhas])

  if (!linhas.length) {
    return (
      <div className="tab-vazio">
        Nenhum dado disponível para esta aba.
      </div>
    )
  }

  return (
    <div className="tab-content" id="tab-content">

      {pivotConcluidas?.tabela?.length > 0 && (
        <section className="tab-section">
          <DataTable
            titulo="MO Produtiva Diária (Atividades Concluídas)"
            colunas={pivotConcluidas.colunas.map((c) => c === 'Recurso' ? 'Recurso' : c)}
            linhas={pivotConcluidas.tabela}
            totalRow={pivotConcluidas.totalRow}
            nomeArquivo="mo-produtiva-diaria"
          />
        </section>
      )}

      {pivotTotal?.tabela?.length > 0 && (
        <section className="tab-section">
          <DataTable
            titulo="Total de OS Diária por Recurso (Moeda Alta)"
            colunas={pivotTotal.colunas.map((c) => c === 'Recurso' ? 'Recurso' : c)}
            linhas={pivotTotal.tabela}
            totalRow={pivotTotal.totalRow}
            nomeArquivo="total-os-diaria"
          />
        </section>
      )}
    </div>
  )
}
