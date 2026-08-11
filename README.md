# Pugli Systems + Cogni — Sites Institucionais

Dois sites estáticos, já linkados entre si:

- **Pugli Systems** (`index.html`) — site institucional da empresa/ecossistema.
- **Cogni** (`cogni.html`) — landing page do primeiro produto, com identidade
  visual própria (verde + preto, estética urbana), separada da Pugli Systems.

Construídos em HTML, CSS e JavaScript puros (sem necessidade de build,
bundler ou backend).

## Estrutura do projeto

```
pugli-systems/
├── index.html                     # Site institucional da Pugli Systems
├── cogni.html                     # Landing page da Cogni
├── assets/
│   ├── css/
│   │   ├── style.css              # Estilo do site da Pugli Systems (branco + azul)
│   │   └── cogni.css              # Estilo do site da Cogni (preto + verde, urbano)
│   ├── js/
│   │   ├── main.js                # Fundo animado, header, menu e scroll — Pugli Systems
│   │   └── cogni.js               # Fundo animado, header, menu, scroll e slider — Cogni
│   └── img/
│       ├── logo-icon.svg / .png           # Símbolo da Pugli Systems
│       ├── logo-full-light.svg / .png     # Logo completo da Pugli Systems (fundo claro)
│       ├── logo-full-dark.svg / .png      # Logo completo da Pugli Systems (fundo escuro)
│       ├── cogni-icon.svg / .png          # Símbolo da Cogni
│       └── cogni-logo-full.svg / .png     # Logo completo da Cogni
├── package.json                   # Apenas para rodar um servidor local (opcional)
└── .gitignore
```

Não há backend: os dois sites são 100% estáticos. Publique a pasta inteira
em qualquer serviço de arquivos estáticos (GitHub Pages, Netlify, Vercel,
Cloudflare Pages, S3, etc.) e os links entre `index.html` e `cogni.html`
funcionam automaticamente, pois são caminhos relativos.

## Como os dois sites se conectam

- Na Pugli Systems, os botões "Conheça a Cogni" (header, hero, seção
  dedicada e CTA final) levam para `cogni.html`.
- Na Cogni, o cabeçalho mostra "uma solução Pugli Systems", e o rodapé traz
  o link "Uma solução Pugli Systems →" apontando de volta para `index.html`.

## Como visualizar localmente

```bash
npx serve .
# ou
npm install && npm run dev
```

Abra o endereço indicado no terminal e navegue normalmente entre os dois
sites pelos links internos.

## Dependências externas (via CDN)

- **Google Fonts** — Space Grotesk, Inter e (na Cogni) Permanent Marker.
- **GSAP + ScrollTrigger** (`cdnjs.cloudflare.com`) — animações de rolagem.

Importante: os dois sites funcionam mesmo se esses scripts não carregarem
(bloqueio de rede, ad-blocker etc.). Todo o conteúdo é visível por padrão no
HTML/CSS; o JavaScript apenas *adiciona* animações quando confirma que as
bibliotecas carregaram com sucesso (padrão `anim-ready`, no início de cada
arquivo `.js`).

## Identidade visual

**Pugli Systems** — branco + azul (`#146EF5`), Space Grotesk + Inter.

**Cogni** — preto (`#050505`) + verde elétrico (`#39FF88`), com textura sutil
de concreto/ruído e toques manuscritos (Permanent Marker) em detalhes
pontuais. Identidade deliberadamente distinta da Pugli Systems, para que a
Cogni tenha marca própria como primeiro produto do ecossistema.

## Acessibilidade e performance

- Respeita `prefers-reduced-motion` nos dois sites.
- Contraste de texto revisado para leitura confortável em fundo claro e
  escuro.
- HTML semântico, com hierarquia de `h1`/`h2`/`h3` e `aria-label`s nos
  elementos interativos.
- Todas as informações exibidas nas interfaces fictícias (painel da Cogni,
  indicadores, timeline) são claramente dados de demonstração — não há
  números, clientes ou métricas reais inventadas.

