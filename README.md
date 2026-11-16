# ALTHÉA — Astro refatorado

Projeto da loja ALTHÉA em Astro, com conteúdo em português e nomes técnicos em inglês.

## Instalação

Requer Node.js compatível com Astro 5 (Node 18.20.8+, 20.3.0+ ou 22+; recomendado Node 20/22 LTS).

```bash
npm install
npm run dev
```

Abra `http://localhost:4321`.

Para publicar:

```bash
npm run build
npm run preview
```

A versão gerada fica em `dist/`.

## Organização

- `src/pages/index.astro`: composição da página.
- `src/layouts/BaseLayout.astro`: HTML base, metadados e carregamento de scripts.
- `src/components/*.astro`: partes reutilizáveis da interface.
- `src/styles/main.css`: entrada única de CSS, com imports na ordem original.
- `src/styles/tokens.css`: variáveis e fontes.
- `src/styles/*.css`: estilos por seção e regras responsivas.
- `public/js/produtos.js`: catálogo e configurações.
- `public/js/app.js`: busca, favoritos, carrinho e WhatsApp.
- `public/img` e `public/video`: copie aqui suas mídias originais.

## Observações

- Não foi incluído banco de dados, React nem Tailwind.
- O JavaScript do catálogo continua em `public/js` porque gera elementos dinamicamente e depende de variáveis globais do catálogo. Os estilos são globais por esse motivo.
- O Astro empacota os CSS importados no build; dividir os arquivos-fonte não implica várias folhas CSS em produção.
- Foi removida uma regra duplicada do gradiente da imagem do hero. A regra posterior, que já prevalecia, foi mantida.
- Nenhum conteúdo visível, produto, preço ou chave de `localStorage` foi alterado.
- As imagens e vídeos originais não estavam disponíveis; copie suas pastas para `public/`.
