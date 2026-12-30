# Ferramentas

Utilidades que rodam 100% no navegador. Sem cadastro, sem cookies, sem analytics: seus textos e arquivos nunca saem do dispositivo.

**Acesse:** https://moesio-f.github.io/tools/

| Desktop | Celular |
| --- | --- |
| ![Tela inicial no desktop](docs/screenshots/home-desktop.jpg) | ![Tela inicial no celular](docs/screenshots/home-mobile.jpg) |

![Gerador de QR code](docs/screenshots/qr-desktop.jpg)

## Ferramentas

**Documentos**

- **Editor de PDF**: juntar, organizar, girar, duplicar, extrair páginas e exportar com compressão.
- **Comprimir PDF**: reduzir o tamanho com presets sem perda, equilibrado ou menor tamanho.
- **Imagens para PDF**: fotos da câmera ou de arquivos em um PDF A4, com reordenação pelo toque.

**Texto**

- **QR code**: gerar QR para texto ou URL, com ícone no centro, e baixar em PNG.
- **Base64**: codificar e decodificar texto, com opção URL-safe.

**Rede**

- **Requisição HTTP**: enviar pedidos HTTP direto do navegador e ler a resposta (JSON, HTML, imagem ou texto), sem armazenamento, com companion local opcional para casos de CORS.

**Desenvolvimento**

- **Cron**: descrever expressões cron em português e ver os próximos disparos, com link compartilhável.

O companion local é um programa pequeno que roda no seu computador e encaminha os pedidos, contornando o bloqueio de leitura do navegador (CORS) sem passar por terceiros. Para usá-lo, rode `npx -y --allow-git=all github:moesio-f/tools` (requer apenas Node; nada é instalado globalmente e nenhum repositório precisa ser clonado), mantenha o terminal aberto enquanto usa a ferramenta com a opção ativada na página, e feche com Ctrl+C para encerrar. Alternativa a partir de uma cópia deste repositório: `npm run companion`, sem instalar dependências. O programa só aceita pedidos da página publicada desta ferramenta e de ambientes locais de desenvolvimento.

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

MIT. Veja o arquivo [LICENSE](LICENSE).
