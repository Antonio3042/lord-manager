# LORD MANAGER — projeto para deploy

Painel demonstrativo de gestão financeira individual, feito com HTML, CSS e JavaScript puro.

## Arquivos
- `index.html`: estrutura da aplicação
- `style.css`: layout responsivo
- `app.js`: lançamentos, gráficos, categorias, orçamentos e exportação CSV
- `vercel.json`: configuração para deploy estático na Vercel

## Deploy na Vercel
1. Extraia o ZIP.
2. Envie a pasta para um repositório GitHub.
3. Entre em https://vercel.com/new e importe o repositório.
4. Framework Preset: **Other**.
5. Build Command: deixe vazio.
6. Output Directory: `.` (raiz do projeto).
7. Clique em Deploy.

Também pode publicar no Netlify: arraste a pasta extraída para https://app.netlify.com/drop.

## Importante
Esta é uma versão front-end demonstrativa. Os lançamentos são armazenados no `localStorage` do navegador e não sincronizam entre dispositivos. Não há autenticação real, banco de dados, integração bancária ou pagamentos. Para produção, implemente API/backend, autenticação, banco de dados, validação no servidor e políticas de segurança. Não coloque chaves secretas no JavaScript do navegador.
