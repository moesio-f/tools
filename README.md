# Ferramentas

Utilidades que rodam no navegador. Sem cadastro, cookies ou analytics: seus textos e arquivos ficam no seu dispositivo.

**Acesse:** https://moesio-f.github.io/tools/

## Ferramentas

| Área | Ferramentas |
| --- | --- |
| Documentos | Editor de PDF, Comprimir PDF, Imagens para PDF |
| Texto | QR code, Base64 |
| Rede | Requisição HTTP |
| Desenvolvimento | Cron |

## Como funciona

```mermaid
flowchart LR
  N[Navegador] --> F[Ferramentas locais]
  F --> D[PDF, QR, Base64, Cron]
  F -->|opcional| C[Companion local]
  C --> A[API de destino]
```

A maioria das ferramentas roda 100% no navegador. A Requisição HTTP acessa o destino direto; quando o CORS bloqueia, o companion local opcional encaminha o pedido pelo seu computador.

```mermaid
sequenceDiagram
  participant P as Página
  participant C as Companion local
  participant A as API de destino
  P->>C: pedido HTTP
  C->>A: encaminha
  A-->>C: resposta
  C-->>P: resposta com CORS liberado
```

## Companion local

Para usar:

```sh
npx -y --allow-git=all github:moesio-f/tools
```

Mantenha o terminal aberto enquanto usa a opção "Usar programa local (companion)" na página; `Ctrl+C` encerra.

Opções: `--port`, `--debug` e `--log-full`; veja `--help`. A partir do código-fonte: `npm run companion`, sem instalar dependências.

O companion só aceita pedidos de `https://moesio-f.github.io` e de origens locais de desenvolvimento.

## Desenvolvimento

Requer Node 24.

```sh
npm ci
npm run dev    # desenvolvimento
npm test       # testes
npm run check  # tipos
npm run build  # gera dist/
```

Push na `main` publica no GitHub Pages via `.github/workflows/deploy.yml`. Especificações em [`openspec/`](openspec).

## Licença

MIT. Veja [LICENSE](LICENSE).
