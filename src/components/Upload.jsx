import React, { useRef, useState } from 'react'
import './Upload.css'

/**
 * Componente de upload com drag & drop e botão de seleção.
 * Chama onFile(file) ao receber um arquivo válido.
 */
export default function Upload({ onFile, metaArquivo }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) validarEEnviar(file)
  }

  function handleChange(e) {
    const file = e.target.files[0]
    if (file) validarEEnviar(file)
    // Reseta o input para permitir reenvio do mesmo arquivo
    e.target.value = ''
  }

  function validarEEnviar(file) {
    const ext = file.name.split('.').pop().toLowerCase()
    if (!['xlsx', 'xls', 'csv'].includes(ext)) {
      alert('Por favor, selecione um arquivo .xlsx, .xls ou .csv')
      return
    }
    onFile(file)
  }

  return (
    <div className="upload-wrapper">
      <div
        className={`upload-area ${dragging ? 'dragging' : ''} ${metaArquivo ? 'carregado' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          style={{ display: 'none' }}
          onChange={handleChange}
        />

        {metaArquivo ? (
          <div className="upload-info">
            <span className="upload-icon">✅</span>
            <strong>{metaArquivo.nome}</strong>
            <span className="upload-meta">Carregado em {metaArquivo.dataHora}</span>
            <span className="upload-hint">Clique para trocar o arquivo</span>
          </div>
        ) : (
          <div className="upload-info">
            <span className="upload-icon">📂</span>
            <strong>Arraste o arquivo Excel aqui</strong>
            <span className="upload-meta">ou clique para selecionar</span>
            <span className="upload-hint">Formatos aceitos: .xlsx, .xls, .csv (separador ;)</span>
          </div>
        )}
      </div>
    </div>
  )
}
