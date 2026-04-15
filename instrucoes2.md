## ESTRUTURA REAL DO ARQUIVO

O arquivo é um CSV/Excel com separador ponto-e-vírgula (;) e encoding Latin-1/ISO-8859-1 (tem caracteres especiais como ç, ã, é).

### Colunas principais que existem no arquivo:

- **Recurso** → equivale ao "Coordenador" (ex: "GRUPO 01", "GRUPO 02")
- **Janela de Serviço** → horário do slot (ex: "08:30 - 10:30", "10:30 - 12:30", "Dia Completo")
- **Início Previsto** → data/hora de início previsto
- **Término da Atividade** → data/hora de conclusão
- **Tipo de Atividade** → categoria do serviço (ex: "Defeito Banda Larga", "Instalação Banda", "Desconexão Banda Larga")
- **Número da Ordem de Serviço** → PON/OS
- **Intervalo de Tempo** → slot resumido (ex: "08:30-10:30")
- **Status** → status da atividade (ex: "Cancelada", "Concluída", "Em Andamento")
- **Data Agendada para Execução** → data no formato dd/mm/aa (ex: "13/04/26")
- **SLA Começo** → início da janela SLA
- **SLA Fim** → fim da janela SLA
- **Zona de Trabalho** → zona/bucket do técnico
- **Habilidades de Trabalho** → tipo de habilidade (ex: "Reparo FTTA(1/100)", "Instalação Telecom FTTH(1/100)")
- **Motivo de Não Completada** → motivo quando não foi concluída
- **Motivo de Cancelamento** → motivo do cancelamento

### Exemplo de linha real:
```
GRUPO 01;08:30 - 10:30;;;Defeito Banda Larga;169659625:V0001YDUK1;08:30-10:30;Cancelada;...;13/04/26;...
```

---

## CORREÇÕES NECESSÁRIAS

### 1. Leitura do arquivo
- O separador é ponto-e-vírgula (;), não vírgula
- O encoding pode ser Latin-1/ISO-8859-1 — usar FileReader com readAsText e encoding 'ISO-8859-1', ou SheetJS com codepage 1252
- Se for .xlsx real, o SheetJS lê normalmente, mas a coluna separadora no CSV é ;

### 2. Mapeamento de colunas (de como está no código → para como deve ser)

| Dashboard espera | Coluna real no arquivo |
|---|---|
| Coordenador | "Recurso" |
| Slot / Janela | "Janela de Serviço" ou "Intervalo de Tempo" |
| Data | "Data Agendada para Execução" (formato: dd/mm/aa, ex: 13/04/26) |
| Status | "Status" |
| Categoria / Tipo | "Tipo de Atividade" |
| PON | "Número da Ordem de Serviço" |
| Motivo perda | "Motivo de Não Completada" ou "Motivo de Cancelamento" |

### 3. Lógica de chegada no slot
- Uma atividade "chegou no slot" quando o Status NÃO é "Cancelada" e a atividade foi executada dentro da janela de horário
- Ou adaptar conforme regra de negócio: Status = "Concluída" dentro do slot = chegou no slot
- Classificar como "Antes" ou "Após" com base no horário real de início vs. horário da janela

### 4. Slots de horário
Os slots existentes no arquivo são:
- "08:30 - 10:30"
- "10:30 - 12:30"
- "14:00 - 16:00"
- "16:00 - 18:00"
- "Dia Completo"

### 5. Categorias de serviço
Derivar da coluna "Tipo de Atividade":
- Contém "Instalação" → categoria "Instalação"
- Contém "Defeito" ou "Reparo" → categoria "Reparos"
- Contém "Desconexão" → categoria "Desconexão"
- Outros → "Serviços"