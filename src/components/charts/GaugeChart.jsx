import React, { useRef } from 'react'
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
} from 'chart.js'
import { Doughnut } from 'react-chartjs-2'
import { exportarGraficoPNG } from '../../utils/export'
import './Chart.css'

ChartJS.register(ArcElement, Tooltip, Legend)

/**
 * Gauge (velocímetro) usando meio-doughnut.
 * Props:
 *  - titulo: string
 *  - valor: number (0-100)
 *  - meta: number
 *  - nomeArquivo: string
 */
export default function GaugeChart({ titulo, valor = 0, meta = 100, nomeArquivo }) {
  const chartRef = useRef(null)

  // Define a cor baseada em relação à meta
  const cor = valor >= meta ? '#1D9E75' : valor >= meta * 0.8 ? '#BA7517' : '#D85A30'

  const data = {
    labels: ['Realizado', ''],
    datasets: [{
      data: [valor, Math.max(0, 100 - valor)],
      backgroundColor: [cor, '#e9ecef'],
      borderWidth: 0,
      circumference: 180,
      rotation: -90,
    }],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
  }

  return (
    <div className="chart-wrapper gauge-wrapper">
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
      <div className="gauge-body">
        <div style={{ height: 160, position: 'relative' }}>
          <Doughnut ref={chartRef} data={data} options={options} />
          <div className="gauge-label" style={{ color: cor }}>
            <span className="gauge-valor">{valor.toFixed(1)}</span>
            <span className="gauge-meta">Meta: {meta}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
