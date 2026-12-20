# Ferramentas

Utilidades para decodificar Base64, gerar QR code e converter PDF direto no navegador, sem instalar nada.

**Acesse:** https://moesio-f.github.io/tools/

## Por que mais uma caixa de ferramentas

As alternativas online pedem conta, mostram anúncios ou enviam o que você cola para servidores desconhecidos. Aqui cada ferramenta roda no navegador:

- Sem cadastro, sem cookies e sem analytics.
- O que você digita ou anexa não sai do navegador: o app não tem servidor.
- Nenhuma ferramenta faz chamada de rede com os seus dados. Se alguma precisar, a exceção fica documentada na página dela.

## Ferramentas

- **Base64**: codificar e decodificar texto, com opção URL-safe.
- **QR code**: gerar códigos para texto e URLs com ícone no centro e baixar em PNG.
- **PDF**: juntar vários arquivos, reorganizar, girar, duplicar, excluir e extrair páginas, além de exportar com compressão sem perda, equilibrada ou menor tamanho. Tudo localmente no navegador: os arquivos não são enviados para nenhum servidor.
- **Comprimir PDF**: reduzir o tamanho de um PDF com três presets (sem perda, equilibrado e menor tamanho), sem nunca devolver um arquivo maior que o original.
- **Imagens para PDF**: transformar fotos da câmera ou de arquivos em um PDF com uma página A4 por imagem, com reordenação e remoção pelo toque.

## O que vem na fila

- **PDF para imagens**: converter páginas de PDF em imagens.

Cada ferramenta entra aqui quando vai ao ar.

## Desenvolvimento

- Toda mudança começa como proposta em [`openspec/`](openspec) e só depois vira código. Especificações, código, testes e commits são em inglês; a interface e este README são em português do Brasil.
- Stack: Svelte 5 + Vite + TypeScript; testes com Vitest; checagem de tipos com `svelte-check`.
- Cada ferramenta é uma página em `src/pages/`, listada na home. A lógica fica em funções puras em `src/lib/`, com testes.

## Rodando localmente

Requer Node 24.

```sh
npm ci
npm run dev     # servidor de desenvolvimento
npm test        # testes unitários
npm run check   # checagem de tipos
npm run build   # gera dist/
```

Cada push na `main` roda a checagem e publica no GitHub Pages pelo workflow em `.github/workflows/deploy.yml`.

## Licença

MIT. Veja o arquivo [LICENSE](LICENSE).
