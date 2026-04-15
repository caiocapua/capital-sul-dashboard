import React, { useState, useRef, useEffect } from 'react'
import './Filters.css'

/**
 * Dropdown multi-select de coordenadores com busca em tempo real.
 * Extração de componente separado para manter o Filters.jsx limpo.
 */
function CoordDropdown({ listaCoordenadores, coordenadores, setCoordenadores }) {
  const [aberto, setAberto] = useState(false)
  const [busca, setBusca] = useState('')
  const wrapperRef = useRef(null)
  const inputRef = useRef(null)

  // Fecha ao clicar fora
  useEffect(() => {
    function handleClickFora(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setAberto(false)
        setBusca('')
      }
    }
    document.addEventListener('mousedown', handleClickFora)
    return () => document.removeEventListener('mousedown', handleClickFora)
  }, [])

  // Foca o input ao abrir
  useEffect(() => {
    if (aberto) inputRef.current?.focus()
  }, [aberto])

  // Normaliza string para busca (remove acentos, lowercase)
  function normalizar(str) {
    return String(str).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  }

  const listafiltrada = listaCoordenadores.filter((c) =>
    normalizar(c).includes(normalizar(busca))
  )

  function toggle(coord) {
    setCoordenadores((prev) =>
      prev.includes(coord) ? prev.filter((c) => c !== coord) : [...prev, coord]
    )
  }

  function removerTag(coord, e) {
    e.stopPropagation()
    setCoordenadores((prev) => prev.filter((c) => c !== coord))
  }

  function limparTodos(e) {
    e.stopPropagation()
    setCoordenadores([])
  }

  const qtd = coordenadores.length

  return (
    <div className="coord-dropdown-wrapper" ref={wrapperRef}>
      {/* Input / trigger */}
      <div
        className={`coord-trigger ${aberto ? 'aberto' : ''}`}
        onClick={() => setAberto((v) => !v)}
      >
        {aberto ? (
          <input
            ref={inputRef}
            className="coord-busca"
            placeholder="🔍 Buscar coordenador..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className="coord-placeholder">
            {qtd === 0
              ? 'Todos os coordenadores'
              : `${qtd} selecionado${qtd > 1 ? 's' : ''}`}
          </span>
        )}
        <span className="coord-arrow">{aberto ? '▲' : '▼'}</span>
      </div>

      {/* Lista dropdown */}
      {aberto && (
        <div className="coord-lista">
          {listafiltrada.length === 0 ? (
            <div className="coord-vazio">Nenhum resultado</div>
          ) : (
            listafiltrada.map((coord) => {
              const selecionado = coordenadores.includes(coord)
              return (
                <div
                  key={coord}
                  className={`coord-item ${selecionado ? 'selecionado' : ''}`}
                  onClick={() => toggle(coord)}
                >
                  <span className="coord-check">{selecionado ? '✓' : ''}</span>
                  {coord}
                </div>
              )
            })
          )}
        </div>
      )}

      {/* Tags dos selecionados */}
      {coordenadores.length > 0 && (
        <div className="coord-tags">
          {coordenadores.map((coord) => (
            <span key={coord} className="coord-tag">
              {coord}
              <button
                className="coord-tag-remove"
                onClick={(e) => removerTag(coord, e)}
                title={`Remover ${coord}`}
              >
                ×
              </button>
            </span>
          ))}
          <button className="coord-limpar-todos" onClick={limparTodos}>
            Limpar todos
          </button>
        </div>
      )}
    </div>
  )
}

/**
 * Barra de filtros globais: período (data início/fim) e coordenadores (dropdown multi-select).
 */
export default function Filters({
  dataInicio, setDataInicio,
  dataFim, setDataFim,
  coordenadores, setCoordenadores,
  listaCoordenadores,
  limparFiltros,
}) {
  const temFiltro = dataInicio || dataFim || coordenadores.length > 0

  return (
    <div className="filters-bar">
      <div className="filters-grupo">
        <label>Data início</label>
        <input
          type="date"
          value={dataInicio}
          onChange={(e) => setDataInicio(e.target.value)}
        />
      </div>

      <div className="filters-grupo">
        <label>Data fim</label>
        <input
          type="date"
          value={dataFim}
          onChange={(e) => setDataFim(e.target.value)}
        />
      </div>

      {listaCoordenadores.length > 0 && (
        <div className="filters-grupo filters-coord">
          <label>Coordenador</label>
          <CoordDropdown
            listaCoordenadores={listaCoordenadores}
            coordenadores={coordenadores}
            setCoordenadores={setCoordenadores}
          />
        </div>
      )}

      {temFiltro && (
        <button className="btn-limpar" onClick={limparFiltros}>
          ✕ Limpar filtros
        </button>
      )}
    </div>
  )
}
