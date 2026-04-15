import React from 'react'
import './MetricCard.css'

/**
 * Card de métrica simples.
 * color: 'verde' | 'vermelho' | 'amarelo' | 'roxo' (padrão)
 */
export default function MetricCard({ titulo, valor, subtitulo, color = 'roxo' }) {
  return (
    <div className={`metric-card metric-card--${color}`}>
      <div className="metric-card__titulo">{titulo}</div>
      <div className="metric-card__valor">{valor ?? '—'}</div>
      {subtitulo && <div className="metric-card__sub">{subtitulo}</div>}
    </div>
  )
}
