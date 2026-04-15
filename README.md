# Dashboard Capital Sul

Dashboard web interativo para visualização dos dados da operação de campo Capital Sul (Telecom).
Substitui os dashboards do Power BI sem necessidade de licença.

## Como usar

1. Abra o link do dashboard no navegador
2. Arraste seu arquivo Excel (.xlsx) na área de upload ou clique para selecionar
3. Os dados são processados localmente no seu navegador (nenhum dado é enviado para servidor)
4. Use os filtros de período e coordenador para refinar a visualização
5. Navegue pelas abas: **Chegada no Slot**, **Analítico** e **Projeção Capital Sul**

## Estrutura esperada do Excel

O sistema detecta automaticamente os cabeçalhos. Os nomes de aba esperados são:

| Aba do dashboard | Nome esperado na planilha |
|---|---|
| Chegada no Slot | `Chegada no Slot` ou `Slot` |
| Analítico | `Analítico` ou `Analitico` |
| Projeção Capital Sul | `Projeção` ou `Capital Sul` |

> Se não encontrar, usa a primeira aba para todos os dashboards.

## Hospedar no GitHub Pages (3 passos)

**Pré-requisito:** ter [Node.js](https://nodejs.org) instalado.

### 1. Gerar o build de produção

```bash
npm install
npm run build
```

Isso cria a pasta `dist/` com os arquivos estáticos.

### 2. Criar repositório no GitHub e enviar os arquivos

```bash
git init
git add .
git commit -m "Dashboard Capital Sul"
git remote add origin https://github.com/SEU_USUARIO/capital-sul-dash.git
git push -u origin main
```

### 3. Ativar o GitHub Pages

1. No repositório GitHub, vá em **Settings → Pages**
2. Em *Source*, selecione **GitHub Actions**
3. Clique em **Configure** no workflow de *Static HTML*
4. Altere o diretório de publicação para `dist/`
5. Salve e aguarde alguns minutos

O link ficará disponível em: `https://SEU_USUARIO.github.io/capital-sul-dash/`

---

## Hospedar no Vercel (alternativa — ainda mais simples)

1. Acesse [vercel.com](https://vercel.com) e faça login com o GitHub
2. Clique em **Add New Project** e importe o repositório
3. Vercel detecta automaticamente o Vite — clique em **Deploy**

---

## Desenvolvimento local

```bash
npm install
npm run dev
```

Acesse `http://localhost:5173`

## Tecnologias

- [React](https://react.dev) + [Vite](https://vitejs.dev)
- [SheetJS](https://sheetjs.com) — leitura de Excel no navegador
- [Chart.js](https://chartjs.org) + [react-chartjs-2](https://react-chartjs-2.js.org)
- [jsPDF](https://github.com/parallax/jsPDF) + [html2canvas](https://html2canvas.hertzen.com) — exportação PDF
- [JSZip](https://stuk.github.io/jszip) + [FileSaver.js](https://github.com/eligrey/FileSaver.js) — exportação ZIP
