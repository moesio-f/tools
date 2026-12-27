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
