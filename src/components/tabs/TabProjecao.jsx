import React, { useMemo, useState } from 'react'
import MetricCard from '../MetricCard'
import BarChart from '../charts/BarChart'
import GaugeChart from '../charts/GaugeChart'
import DataTable from '../DataTable'
import { agrupar, percentual, pct, chegouNoSlot, categoriaAtividade } from '../../utils/dataHelpers'
import './Tab.css'
import './TabProjecao.css'

/**
 * Aba 3 — Projeção Capital Sul
 *
 * Produtividade = % de atividades concluídas por recurso
 * Meta padrão = 70% (ajustável via constante abaixo)
 *
 * Tabela Moeda Alta com drill-down: Recurso → Zona de Trabalho
 * Tabela Base Export: Recurso, Zona, Número da OS, Data, Status, Tipo
 */

const META_PCT = 70 // meta de chegada no slot em %

export default function TabProjecao({ linhas = [] }) {
  const [expandidos, setExpandidos] = useState({})

  const dados = useMemo(() => {
    if (!linhas.length) return null

    // Produtividade por Recurso = % concluídas
    const porRecurso = agrupar(linhas, 'Recurso')
    const labelsCoord = []
    const valoresProd = []
    porRecurso.forEach((arr, recurso) => {
      labelsCoord.push(recurso)
      valoresProd.push(percentual(arr, chegouNoSlot))
    })

    // Produtividade média geral
    const prodMedia = labelsCoord.length
      ? valoresProd.reduce((a, b) => a + b, 0) / valoresProd.length
      : 0

    // Cards
    const abaixoDaMeta = valoresProd.filter((v) => v < META_PCT).length
    const pctFora = labelsCoord.length ? (abaixoDaMeta / labelsCoord.length) * 100 : 0
    const totalOS = linhas.length

    // Drill-down: Recurso → Zona de Trabalho
    const drillData = []
    porRecurso.forEach((arr, recurso) => {
      const totalRecurso = arr.length
      const concluidasRecurso = arr.filter(chegouNoSlot).length
      const item = { recurso, totalRecurso, concluidasRecurso, zonas: [] }

      const porZona = agrupar(arr, 'Zona de Trabalho')
      porZona.forEach((zArr, zona) => {
        item.zonas.push({
          zona,
          total: zArr.length,
          concluidas: zArr.filter(chegouNoSlot).length,
        })
      })
      drillData.push(item)
    })

    // Tabela Base Export
    const colsBase = ['Recurso', 'Zona de Trabalho', 'Número da Ordem de Serviço',
                      'Data Agendada para Execução', 'Tipo de Atividade', 'Status',
                      'Janela de Serviço', 'Motivo de Cancelamento', 'Motivo de Não Completada']
    const tabelaBase = linhas.map((l) => {
      const row = {}
      colsBase.forEach((c) => { row[c] = l[c] ?? '—' })
      return row
    })

    return {
      prodMedia, labelsCoord, valoresProd,
      abaixoDaMeta, pctFora, totalOS,
      drillData, tabelaBase, colsBase,
    }
  }, [linhas])

  if (!linhas.length) {
    return <div className="tab-vazio">Nenhum dado disponível para esta aba.</div>
  }

  function toggleExpandido(recurso) {
    setExpandidos((prev) => ({ ...prev, [recurso]: !prev[recurso] }))
  }

  return (
    <div className="tab-content" id="tab-content">

      {/* Gauge + Cards */}
      <section className="tab-section projecao-top">
        <div className="projecao-gauge">
          <GaugeChart
            titulo="% Produtividade Média (Chegada no Slot)"
            valor={dados?.prodMedia ?? 0}
            meta={META_PCT}
            nomeArquivo="gauge-produtividade"
          />
        </div>
        <div className="cards-grid flex-1">
          <MetricCard
            titulo={`Recursos abaixo de ${META_PCT}%`}
            valor={dados?.abaixoDaMeta ?? '—'}
            color="vermelho"
          />
          <MetricCard
            titulo="% Fora da Meta"
            valor={dados ? pct(dados.pctFora) : '—'}
            color={dados?.pctFora > 50 ? 'vermelho' : dados?.pctFora > 25 ? 'amarelo' : 'verde'}
          />
          <MetricCard
            titulo="Total de OS"
            valor={dados?.totalOS ?? '—'}
            color="roxo"
          />
        </div>
      </section>

      {/* Gráfico barras por recurso */}
      {dados?.labelsCoord?.length > 0 && (
        <section className="tab-section">
          <BarChart
            titulo="% Chegada no Slot por Recurso"
            labels={dados.labelsCoord}
            datasets={[{
              label: '% Concluídas',
              data: dados.valoresProd,
              backgroundColor: dados.valoresProd.map((v) =>
                v >= META_PCT ? '#1D9E75' : '#D85A30'
              ),
              borderRadius: 4,
            }]}
            nomeArquivo="produtividade-por-recurso"
          />
        </section>
      )}

      {/* Drill-down por Recurso → Zona */}
      {dados?.drillData?.length > 0 && (
        <section className="tab-section">
          <div className="datatable-wrapper">
            <div className="datatable-header">
              <h3 className="datatable-titulo">OS por Recurso e Zona (drill-down)</h3>
            </div>
            <div className="datatable-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Recurso / Zona</th>
                    <th>Total OS</th>
                    <th>Concluídas</th>
                    <th>% Chegada</th>
                  </tr>
                </thead>
                <tbody>
                  {dados.drillData.map(({ recurso, totalRecurso, concluidasRecurso, zonas }) => {
                    const pctRecurso = totalRecurso ? (concluidasRecurso / totalRecurso) * 100 : 0
                    return (
                      <React.Fragment key={recurso}>
                        <tr
                          className="drill-coord"
                          onClick={() => toggleExpandido(recurso)}
                          title="Clique para expandir"
                        >
                          <td>
                            <span className="drill-toggle">{expandidos[recurso] ? '▼' : '▶'}</span>
                            {recurso}
                          </td>
                          <td><strong>{totalRecurso}</strong></td>
                          <td><strong>{concluidasRecurso}</strong></td>
                          <td>
                            <strong style={{ color: pctRecurso >= META_PCT ? 'var(--verde)' : 'var(--vermelho)' }}>
                              {pct(pctRecurso)}
                            </strong>
                          </td>
                        </tr>
                        {expandidos[recurso] && zonas.map(({ zona, total, concluidas }) => {
                          const pctZona = total ? (concluidas / total) * 100 : 0
                          return (
                            <tr key={zona} className="drill-sup">
                              <td>&nbsp;&nbsp;&nbsp;↳ {zona || 'Sem zona'}</td>
                              <td>{total}</td>
                              <td>{concluidas}</td>
                              <td style={{ color: pctZona >= META_PCT ? 'var(--verde)' : 'var(--vermelho)' }}>
                                {pct(pctZona)}
                              </td>
                            </tr>
                          )
                        })}
                      </React.Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Tabela Base Export */}
      {dados?.tabelaBase?.length > 0 && (
        <section className="tab-section">
          <DataTable
            titulo="Base Export"
            colunas={dados.colsBase}
            linhas={dados.tabelaBase}
            nomeArquivo="base-export"
          />
        </section>
      )}
    </div>
  )
}
