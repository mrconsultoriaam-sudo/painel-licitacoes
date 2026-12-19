# Painel de licitações do Amazonas

Site estático (instalável como app) que lista as licitações do Amazonas com recebimento de propostas aberto, a partir da API pública do PNCP.

- `index.html`, `style.css`, `app.js`: o site.
- `data/licitacoes.json`: os dados (`rows`), atualizados às segundas, quartas e sextas.
- `scripts/fetch.py`: baixa os dados do PNCP (`python3 scripts/fetch.py AM data/licitacoes.json`).
- `manifest.webmanifest` e `sw.js`: permitem instalar como app no celular e no computador.

Os alertas ficam salvos no navegador de cada pessoa (localStorage).
