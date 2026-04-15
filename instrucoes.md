Quero que você construa uma aplicação web completa de dashboard interativo. Vou te explicar tudo em detalhes.

---

## CONTEXTO

Temos dashboards no Power BI de uma operação de campo (telecom) chamada "Capital Sul". O objetivo é migrar esses dashboards para uma página web hospedável, com link compartilhável, sem custo de licença, sem depender de Google Drive ou serviços que possam ser bloqueados em redes corporativas.

Os dados vêm de um arquivo Excel (.xlsx) que será carregado pelo próprio usuário na página.

---

## ARQUITETURA

- Frontend only: HTML + CSS + JavaScript puro (sem framework obrigatório)
- Leitura do Excel no navegador usando a biblioteca SheetJS (xlsx.js)
- Hospedagem: GitHub Pages ou Vercel (gratuito)
- Sem backend, sem banco de dados, sem login
- Os dados ficam apenas na memória do navegador durante a sessão (privacidade total)
- Deve funcionar em redes corporativas comuns

---

## FUNCIONALIDADES OBRIGATÓRIAS

### 1. Upload de Excel
- Área de drag & drop + botão de seleção de arquivo
- Aceitar .xlsx e .xls
- Ao carregar, ler automaticamente as abas do Excel e mapear para os dashboards
- Mostrar nome do arquivo carregado e data/hora da última atualização
- Qualquer usuário com o link pode fazer upload (não só o dono)

### 2. Filtros globais (afetam todos os dashboards)
- Filtro de período: data início e data fim (baseado nas datas contidas no Excel)
- Filtro por coordenador (multi-select)
- Botão "Limpar filtros"

### 3. Três abas de dashboard

**Aba 1 — Chegada no Slot**
- Cards de métricas: % Chegada no Slot geral, e por horário (08:30, 10:30, 14:00, 16:00)
- Cards: Medida Motivo Perda Antes (%) e Após (%)
- Gráfico de barras horizontais: % chegada por coordenador
- Cards por categoria: Instalação, Reparos, ME, Serviços
- Tabela: Motivo de Perda do Slot com colunas Coordenador, Antes, Após, Total, % Antes, % Após

**Aba 2 — Analítico**
- Tabela dinâmica: MO Produtiva Diária — linhas = coordenadores, colunas = datas
- Tabela dinâmica: Moeda Alta Diária — mesma estrutura
- Ambas com scroll horizontal para muitas datas
- Linha de total (TEL CAPITAL) destacada em negrito

**Aba 3 — Projeção Capital Sul**
- Gauge/velocímetro: Produtividade Média
- Gráfico de barras horizontais: Produtividade por Coordenação (cor vermelha para abaixo da meta)
- Cards: total "Abaixo de 1,6", "% Fora", "MO Produtiva"
- Tabela: Moeda Alta Diária por Gestor com drill-down (expandir coordenador para ver supervisores/técnicos)
- Tabela: Base Export com colunas Coordenador, Supervisor, Recurso, DT_ag_Execucao, PON

### 4. Exportação (por seção e global)
- Cada gráfico: botão para exportar como PNG (usando html2canvas ou canvas nativo)
- Cada tabela: botão para exportar como CSV
- Dashboard completo da aba ativa: exportar como PDF (usando jsPDF ou print CSS)
- Botão "Exportar tudo": gera zip com todos os PNGs + CSVs + PDF (usando JSZip)

---

## IDENTIDADE VISUAL

- Cor principal: roxo (#6c3fc5) — usar no header, abas ativas, títulos de tabela
- Verde para valores positivos/bons (#1D9E75)
- Vermelho/laranja para valores negativos/alertas (#D85A30)
- Amarelo/âmbar para valores intermediários (#BA7517)
- Fundo branco/cinza claro, cards com bordas sutis
- Fonte: sistema (sans-serif)
- Responsivo: funcionar bem em desktop e tablet

---

## BIBLIOTECAS SUGERIDAS (via CDN)

- SheetJS para leitura do Excel: https://cdn.sheetjs.com/xlsx-latest/package/dist/xlsx.full.min.js
- Chart.js para gráficos: https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js
- jsPDF para exportar PDF: https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js
- html2canvas para captura de tela: https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js
- JSZip para exportar tudo em zip: https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js

---

## ESTRUTURA DE ARQUIVOS ESPERADA

```
/
├── index.html        (arquivo principal — pode ser tudo num só)
├── README.md         (instruções de como usar e hospedar no GitHub Pages)
```

Se preferir separar:
```
├── index.html
├── css/style.css
├── js/app.js
├── js/charts.js
├── js/export.js
```

---

## OBSERVAÇÕES IMPORTANTES

- O Excel pode ter estrutura variada. Fazer o mapeamento de forma flexível, lendo os cabeçalhos das colunas dinamicamente
- Incluir estado de loading enquanto lê o Excel
- Incluir mensagem amigável quando nenhum arquivo foi carregado ainda
- O README deve explicar como hospedar no GitHub Pages em 3 passos simples
- Código comentado em português

---

## REFERÊNCIA VISUAL

Os dashboards originais estão no Power BI com header roxo, gráficos de barras verdes, tabelas com cabeçalho roxo, e cards de métricas em destaque. Replicar essa identidade visual na web.
