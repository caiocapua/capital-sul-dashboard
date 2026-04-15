import React, { useState, useMemo } from 'react'
import { useExcelData } from './hooks/useExcelData'
import { useFiltros } from './hooks/useFiltros'
import Upload from './components/Upload'
import Filters from './components/Filters'
import TabSlot from './components/tabs/TabSlot'
import TabAnalitico from './components/tabs/TabAnalitico'
import TabProjecao from './components/tabs/TabProjecao'
import { exportarAbaPDF, exportarTudo } from './utils/export'
import './styles/App.css'

// O arquivo real é um CSV/Excel com UMA única aba contendo todas as colunas.
// Os três dashboards usam o mesmo conjunto de dados filtrado de formas diferentes.
// Se o arquivo tiver múltiplas abas, o mapeamento abaixo tenta encontrá-las;
// caso contrário, usa a primeira aba para todos os dashboards.
const MAPA_ABAS = {
  slot:      ['Chegada no Slot', 'Slot', 'Dados', 'Sheet1', 'Plan1'],
  analitico: ['Analítico', 'Analitico', 'Dados', 'Sheet1', 'Plan1'],
  projecao:  ['Projeção', 'Projecao', 'Capital Sul', 'Dados', 'Sheet1', 'Plan1'],
}

const TABS = [
  { id: 'slot',     label: 'Chegada no Slot' },
  { id: 'analitico',label: 'Analítico' },
  { id: 'projecao', label: 'Projeção Capital Sul' },
]

export default function App() {
  const { dados, metaArquivo, loading, erro, lerArquivo } = useExcelData()
  const filtros = useFiltros(dados)
  const [abaAtiva, setAbaAtiva] = useState('slot')

  // Detecta qual aba do Excel corresponde a cada tab do dashboard
  const linhasPorTab = useMemo(() => {
    if (!dados?.abas) return {}
    const resultado = {}
    Object.entries(MAPA_ABAS).forEach(([tabId, candidatos]) => {
      const nomeAba = candidatos.find((c) => dados.sheetNames.includes(c))
      if (nomeAba) {
        resultado[tabId] = filtros.filtrarLinhas(dados.abas[nomeAba])
      }
    })
    // Fallback: se não encontrou mapeamento, usa a primeira aba para tudo
    if (Object.keys(resultado).length === 0 && dados.sheetNames.length > 0) {
      const primeiras = dados.abas[dados.sheetNames[0]]
      TABS.forEach(({ id }) => { resultado[id] = filtros.filtrarLinhas(primeiras) })
    }
    return resultado
  }, [dados, filtros.filtrarLinhas, filtros.dataInicio, filtros.dataFim, filtros.coordenadores])

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-brand">
          <span className="header-logo">📊</span>
          <div>
            <h1 className="header-titulo">Capital Sul</h1>
            <span className="header-sub">Dashboard de Campo</span>
          </div>
        </div>
        {dados && (
          <div className="header-acoes">
            <button
              className="btn-acao"
              onClick={() => exportarAbaPDF('tab-content', `${abaAtiva}`)}
              title="Exportar aba como PDF"
            >
              📄 PDF
            </button>
            <button
              className="btn-acao btn-acao--destaque"
              onClick={() => exportarTudo(abaAtiva)}
              title="Exportar tudo como ZIP"
            >
              📦 Exportar tudo
            </button>
          </div>
        )}
      </header>

      {/* Upload */}
      <Upload onFile={lerArquivo} metaArquivo={metaArquivo} />

      {/* Loading / erro */}
      {loading && (
        <div className="app-loading">
          <div className="spinner" />
          Lendo arquivo Excel...
        </div>
      )}
      {erro && <div className="app-erro">⚠️ {erro}</div>}

      {/* Sem dados */}
      {!dados && !loading && (
        <div className="app-boas-vindas">
          <div className="boas-vindas-icon">📂</div>
          <h2>Bem-vindo ao Dashboard Capital Sul</h2>
          <p>Carregue um arquivo Excel (.xlsx ou .xls) para visualizar os dashboards.</p>
          <ul>
            <li>Arraste o arquivo na área acima ou clique para selecionar</li>
            <li>Os dados ficam apenas no seu navegador (100% privado)</li>
            <li>Qualquer pessoa com o link pode fazer upload</li>
          </ul>
        </div>
      )}

      {/* Dashboard */}
      {dados && !loading && (
        <>
          {/* Abas de navegação */}
          <nav className="tabs-nav">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                className={`tab-btn ${abaAtiva === tab.id ? 'ativo' : ''}`}
                onClick={() => setAbaAtiva(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Filtros globais */}
          <Filters {...filtros} />

          {/* Conteúdo da aba */}
          <main className="app-main">
            {abaAtiva === 'slot'      && <TabSlot      linhas={linhasPorTab.slot      ?? []} />}
            {abaAtiva === 'analitico' && <TabAnalitico linhas={linhasPorTab.analitico ?? []} />}
            {abaAtiva === 'projecao'  && <TabProjecao  linhas={linhasPorTab.projecao  ?? []} />}
          </main>
        </>
      )}
    </div>
  )
}
