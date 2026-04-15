import { useState, useMemo, useCallback } from 'react'
import { parsearData } from '../utils/dataHelpers'

/**
 * Hook para gerenciar os filtros globais (período e grupos/coordenadores).
 */
export function useFiltros(dados) {
  const [dataInicio, setDataInicio] = useState('')
  const [dataFim, setDataFim] = useState('')
  const [coordenadores, setCoordenadores] = useState([]) // [] = todos

  // Extrai lista única de grupos (coluna "Recurso") de todas as abas
  const listaCoordenadores = useMemo(() => {
    if (!dados?.abas) return []
    const set = new Set()
    Object.values(dados.abas).forEach((linhas) => {
      linhas.forEach((linha) => {
        const v = linha['Recurso'] ?? linha['Coordenador']
        if (v) set.add(String(v).trim())
      })
    })
    return Array.from(set).sort()
  }, [dados])

  // Aplica os filtros em um array de linhas
  const filtrarLinhas = useCallback((linhas) => {
    if (!linhas) return []
    return linhas.filter((linha) => {
      // Filtro de coordenador/grupo
      if (coordenadores.length > 0) {
        const v = linha['Recurso'] ?? linha['Coordenador']
        if (v && !coordenadores.includes(String(v).trim())) return false
      }

      // Filtro de data — coluna "Data Agendada para Execução" (dd/mm/aa)
      if (dataInicio || dataFim) {
        const raw = linha['Data Agendada para Execução'] ?? linha['Data'] ?? linha['data']
        if (raw) {
          const d = parsearData(raw)
          if (d) {
            if (dataInicio && d < new Date(dataInicio)) return false
            if (dataFim   && d > new Date(dataFim + 'T23:59:59')) return false
          }
        }
      }

      return true
    })
  }, [coordenadores, dataInicio, dataFim])

  function limparFiltros() {
    setDataInicio('')
    setDataFim('')
    setCoordenadores([])
  }

  return {
    dataInicio, setDataInicio,
    dataFim, setDataFim,
    coordenadores, setCoordenadores,
    listaCoordenadores,
    filtrarLinhas,
    limparFiltros,
  }
}
