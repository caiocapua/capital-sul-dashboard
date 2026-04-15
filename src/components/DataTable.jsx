import React from 'react'
import './DataTable.css'
import { exportarCSV } from '../utils/export'

/**
 * Tabela genérica com scroll horizontal e botão de exportação CSV.
 * Props:
 *  - titulo: string
 *  - colunas: string[]  (lista de chaves/cabeçalhos)
 *  - linhas: object[]
 *  - totalRow: object (linha de total destacada, opcional)
 *  - nomeArquivo: string (para exportar CSV)
 */
export default function DataTable({ titulo, colunas, linhas = [], totalRow, nomeArquivo }) {
  if (!colunas || colunas.length === 0) return null

  return (
    <div className="datatable-wrapper">
      <div className="datatable-header">
        <h3 className="datatable-titulo">{titulo}</h3>
        <button
          className="btn-export"
          onClick={() => exportarCSV(colunas, linhas, nomeArquivo || titulo)}
          title="Exportar como CSV"
        >
          ⬇ CSV
        </button>
      </div>

      <div className="datatable-scroll">
        <table>
          <thead>
            <tr>
              {colunas.map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {linhas.map((linha, i) => (
              <tr key={i}>
                {colunas.map((col) => (
                  <td key={col}>{linha[col] ?? '—'}</td>
                ))}
              </tr>
            ))}
            {totalRow && (
              <tr className="total-row">
                {colunas.map((col) => (
                  <td key={col}>{totalRow[col] ?? '—'}</td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
