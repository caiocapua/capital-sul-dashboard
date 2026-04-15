import React, { useMemo } from 'react'
import MetricCard from '../MetricCard'
import BarChart from '../charts/BarChart'
import DataTable from '../DataTable'
import {
  percentual, agrupar, pct, chegouNoSlot,
  slotDaLinha, SLOTS, categoriaAtividade,
} from '../../utils/dataHelpers'
import './Tab.css'

/**
 * Aba 1 — Chegada no Slot
 *
 * Colunas usadas do arquivo real:
 *  Recurso, Janela de Serviço, Intervalo de Tempo, Status,
 *  Tipo de Atividade, Motivo de Não Completada, Motivo de Cancelamento
 *
 * Lógica:
 *  - "Chegou no slot" = Status "Concluída"
 *  - "Antes" / "Após" = derivado de Motivo de Cancelamento/Não Completada
 *    (se existe motivo → não chegou; Antes = cancelada antes do slot, Após = após)
 */
export default function TabSlot({ linhas = [] }) {
  const dados = useMemo(() => {
    if (!linhas.length) return null

    // % chegada geral
    const chegadaGeral = percentual(linhas, chegouNoSlot)

    // % chegada por slot canônico
    const porSlot = {}
    SLOTS.forEach(({ label }) => {
      const filtradas = linhas.filter((l) => slotDaLinha(l) === label)
      porSlot[label] = filtradas.length
        ? percentual(filtradas, chegouNoSlot)
        : null
    })

    // % Motivo Perda
    // "Antes" = tem Motivo de Cancelamento preenchido (cancelada antes de tentar)
    // "Após"  = tem Motivo de Não Completada preenchido (foi mas não concluiu)
    const comMotivoCancelamento = linhas.filter((l) => {
      const m = l['Motivo de Cancelamento']
      return m && String(m).trim() !== ''
    })
    const comMotivoNaoCompletada = linhas.filter((l) => {
      const m = l['Motivo de Não Completada']
      return m && String(m).trim() !== ''
    })
    const perdaAntes = (comMotivoCancelamento.length / linhas.length) * 100
    const perdaApos  = (comMotivoNaoCompletada.length / linhas.length) * 100

    // % chegada por Recurso (Coordenador/Grupo)
    const porRecurso = agrupar(linhas, 'Recurso')
    const labelsCoord = []
    const valoresCoord = []
    porRecurso.forEach((arr, recurso) => {
      labelsCoord.push(recurso)
      valoresCoord.push(percentual(arr, chegouNoSlot))
    })

    // Cards por categoria (derivada de Tipo de Atividade)
    const categorias = ['Instalação', 'Reparos', 'Desconexão', 'Serviços']
    const porCategoria = {}
    categorias.forEach((cat) => {
      const filtradas = linhas.filter((l) => categoriaAtividade(l['Tipo de Atividade']) === cat)
      porCategoria[cat] = filtradas.length
        ? percentual(filtradas, chegouNoSlot)
        : null
    })

    // Tabela Motivo de Perda
    // Agrupa por Recurso + Motivo (Cancelamento e Não Completada juntos)
    const tabelaMotivo = []
    const recursos = [...new Set(linhas.map((l) => l['Recurso']).filter(Boolean))].sort()
    recursos.forEach((recurso) => {
      const linhasRecurso = linhas.filter((l) => l['Recurso'] === recurso)
      const antes = linhasRecurso.filter((l) => {
        const m = l['Motivo de Cancelamento']
        return m && String(m).trim() !== ''
      }).length
      const apos = linhasRecurso.filter((l) => {
        const m = l['Motivo de Não Completada']
        return m && String(m).trim() !== ''
      }).length
      const total = antes + apos
      if (total > 0) {
        tabelaMotivo.push({
          'Recurso':   recurso,
          'Antes':     antes,
          'Após':      apos,
          'Total':     total,
          '% Antes':   pct((antes / linhasRecurso.length) * 100),
          '% Após':    pct((apos  / linhasRecurso.length) * 100),
        })
      }
    })

    return {
      chegadaGeral, porSlot, perdaAntes, perdaApos,
      labelsCoord, valoresCoord, porCategoria, tabelaMotivo,
    }
  }, [linhas])

  if (!linhas.length) {
    return (
      <div className="tab-vazio">
        Nenhum dado disponível. Carregue o arquivo e verifique se ele contém a coluna <code>Recurso</code>.
      </div>
    )
  }

  const corPct = (v) => v >= 70 ? 'verde' : v >= 50 ? 'amarelo' : 'vermelho'

  return (
    <div className="tab-content" id="tab-content">

      {/* Cards de chegada */}
      <section className="tab-section">
        <h2 className="section-titulo">Chegada no Slot</h2>
        <div className="cards-grid">
          <MetricCard
            titulo="% Chegada Geral"
            valor={dados ? pct(dados.chegadaGeral) : '—'}
            color={dados ? corPct(dados.chegadaGeral) : 'roxo'}
          />
          {SLOTS.map(({ label }) => (
            <MetricCard
              key={label}
              titulo={`Slot ${label}`}
              valor={dados?.porSlot[label] != null ? pct(dados.porSlot[label]) : 'Sem dados'}
              color={dados?.porSlot[label] != null ? corPct(dados.porSlot[label]) : 'roxo'}
            />
          ))}
        </div>
      </section>

      {/* Cards motivo de perda */}
      <section className="tab-section">
        <h2 className="section-titulo">Motivo de Perda</h2>
        <div className="cards-grid">
          <MetricCard
            titulo="% Cancelamentos (Antes)"
            valor={dados ? pct(dados.perdaAntes) : '—'}
            subtitulo="Motivo de Cancelamento"
            color="vermelho"
          />
          <MetricCard
            titulo="% Não Completadas (Após)"
            valor={dados ? pct(dados.perdaApos) : '—'}
            subtitulo="Motivo de Não Completada"
            color="amarelo"
          />
        </div>
      </section>

      {/* Gráfico por recurso */}
      {dados?.labelsCoord?.length > 0 && (
        <section className="tab-section">
          <BarChart
            titulo="% Chegada no Slot por Recurso"
            labels={dados.labelsCoord}
            datasets={[{
              label: '% Chegada',
              data: dados.valoresCoord,
              backgroundColor: dados.valoresCoord.map((v) =>
                v >= 70 ? '#1D9E75' : v >= 50 ? '#BA7517' : '#D85A30'
              ),
              borderRadius: 4,
            }]}
            nomeArquivo="chegada-por-recurso"
          />
        </section>
      )}

      {/* Cards por categoria */}
      <section className="tab-section">
        <h2 className="section-titulo">Por Tipo de Atividade</h2>
        <div className="cards-grid">
          {['Instalação', 'Reparos', 'Desconexão', 'Serviços'].map((cat) => (
            <MetricCard
              key={cat}
              titulo={cat}
              valor={dados?.porCategoria[cat] != null ? pct(dados.porCategoria[cat]) : 'Sem dados'}
              color={dados?.porCategoria[cat] != null ? corPct(dados.porCategoria[cat]) : 'roxo'}
            />
          ))}
        </div>
      </section>

      {/* Tabela de perda por recurso */}
      {dados?.tabelaMotivo?.length > 0 && (
        <section className="tab-section">
          <DataTable
            titulo="Motivo de Perda por Recurso"
            colunas={['Recurso', 'Antes', 'Após', 'Total', '% Antes', '% Após']}
            linhas={dados.tabelaMotivo}
            nomeArquivo="motivo-perda-por-recurso"
          />
        </section>
      )}
    </div>
  )
}
