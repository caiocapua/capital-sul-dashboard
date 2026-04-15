import React, { useRef } from 'react'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'
import { exportarGraficoPNG } from '../../utils/export'
import './Chart.css'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

/**
 * Gráfico de barras reutilizável (horizontal ou vertical).
 * Props:
 *  - titulo: string
 *  - labels: string[]
 *  - datasets: ChartJS dataset[]
 *  - horizontal: boolean
 *  - meta: number (linha de referência, opcional)
 *  - nomeArquivo: string
 */
export default function BarChart({ titulo, labels, datasets, horizontal = true, meta, nomeArquivo }) {
  const chartRef = useRef(null)

  const options = {
    indexAxis: horizontal ? 'y' : 'x',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: datasets?.length > 1 },
      tooltip: {
        backgroundColor: '#1a1e2a',
        borderColor: '#252a38',
        borderWidth: 1,
        titleColor: '#00c8ff',
        bodyColor: '#e2e8f0',
        titleFont: { family: "'IBM Plex Mono', monospace", size: 11 },
        bodyFont:  { family: "'IBM Plex Mono', monospace", size: 12 },
        padding: 10,
        callbacks: {
          label: (ctx) => ` ${ctx.parsed[horizontal ? 'x' : 'y'].toFixed(1)}%`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: {
          color: '#4a526a',
          font: { family: "'IBM Plex Mono', monospace", size: 11 },
        },
        border: { color: '#252a38' },
        ...(horizontal ? { max: 100, min: 0 } : {}),
      },
      y: {
        grid: { display: !horizontal, color: 'rgba(255,255,255,0.04)' },
        ticks: {
          color: '#8892a4',
          font: { family: "'IBM Plex Mono', monospace", size: 11 },
        },
        border: { color: '#252a38' },
      },
    },
    // Linha de meta
    ...(meta != null ? {
      plugins: {
        annotation: {
          annotations: {
            meta: {
              type: 'line',
              value: meta,
              borderColor: '#D85A30',
              borderWidth: 2,
              borderDash: [6, 4],
              label: { content: `Meta ${meta}%`, enabled: true, position: 'end' },
            },
          },
        },
      },
    } : {}),
  }

  if (!labels || !datasets) return null

  return (
    <div className="chart-wrapper">
      <div className="chart-header">
        <h3 className="chart-titulo">{titulo}</h3>
        <button
          className="btn-export"
          onClick={() => exportarGraficoPNG(chartRef, nomeArquivo || titulo)}
          title="Exportar como PNG"
        >
          ⬇ PNG
        </button>
      </div>
      <div className="chart-body" style={{ height: Math.max(200, labels.length * 36) }}>
        <Bar ref={chartRef} data={{ labels, datasets }} options={options} />
      </div>
    </div>
  )
}
