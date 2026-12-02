# 🎸 Identificador de Acordes

**Português (Brasil)** | [English](docs/README.en.md)


Aplicação web para identificar acordes de violão/guitarra clicando no braço do instrumento. Funciona offline, sem dependências e sem build.

**[Abrir o app](https://batatinhafcbatatinha-pixel.github.io/guitarChords/)**

## Funcionalidades

- Braço desenhado em SVG (posição real das casas), responsivo e com rolagem no celular
- Identificação de acordes por teoria musical: tríades, tétrades, sus, add9, 6, 9, 11, 13, dim, aug, power chords
- Inversões / baixo invertido (`C/E`, `D/F#`) e acordes sem a quinta
- Sugestões alternativas (ex.: `Am7` ↔ `C6/A`), notas e intervalos de cada nota
- Corda solta (○) ou abafada (×) clicando na pestana
- Som de violão sintetizado (Karplus-Strong) — toque cada corda ou o acorde inteiro
- Afinações: padrão, Drop D, meio tom abaixo, DADGAD, Open G
- Notação com sustenidos ou bemóis
- Acordes prontos para começar rápido
- Link compartilhável (o acorde fica salvo na URL)
- Tema claro/escuro (segue o sistema) e interface em português e inglês

## Como usar

1. Clique nas casas para posicionar os dedos (clique de novo para tirar)
2. Clique à esquerda da pestana para alternar corda solta / abafada
3. O acorde aparece no topo; a tônica fica destacada em laranja

## Publicação

O site é publicado automaticamente no GitHub Pages pelo GitHub Actions a cada push na `main` (os testes rodam antes do deploy). Veja `.github/workflows/pages.yml`.

Testes: `npm test`.

## Estrutura

```
index.html
css/style.css
js/chords.js   # teoria musical (sem DOM, testável no Node)
js/i18n.js     # traduções
js/app.js      # braço em SVG, áudio e controles
tests/         # testes com node:test
```
