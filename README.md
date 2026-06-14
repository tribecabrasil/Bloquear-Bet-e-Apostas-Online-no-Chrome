# 🛡️ Bloquear Bet e Apostas Online no Chrome

<p align="center">
  <a href="./LICENSE"><img alt="Licença MIT" src="https://img.shields.io/github/license/tribecabrasil/Bloquear-Bet-e-Apostas-Online-no-Chrome?color=4f5bd5&label=licen%C3%A7a"></a>
  <img alt="Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-4f5bd5?logo=googlechrome&logoColor=white">
  <img alt="JavaScript puro" src="https://img.shields.io/badge/JavaScript-puro-f7df1e?logo=javascript&logoColor=black">
  <img alt="Zero dependências" src="https://img.shields.io/badge/build-zero%20depend%C3%AAncias-success">
  <img alt="Versão" src="https://img.shields.io/badge/vers%C3%A3o-1.2.1-blue">
  <a href="#-sobre-o-projeto"><img alt="PRs bem-vindos" src="https://img.shields.io/badge/PRs-bem--vindos-brightgreen"></a>
  <img alt="Feito com amor" src="https://img.shields.io/badge/feito%20com-%F0%9F%92%99-blueviolet">
</p>

> **Uma web sem o empurrão constante para apostar.**
> Extensão **open source** que bloqueia sites de apostas e cassino antes que eles
> abram — para quem decidiu não acessar esses sites e quer navegar em paz.
> Carinhosamente, **BetBlock**.

<p align="center">
  <img src="docs/screenshots/01-bloqueio-dominio.png" alt="Tela de “site bloqueado” da BetBlock" width="460" />
</p>

A propaganda de aposta está em todo lugar: num clique sem querer, num resultado de
busca, num anúncio que aparece do nada. Para quem está tentando **parar**, **evitar
uma recaída** ou simplesmente **não quer mais ver isso**, esse bombardeio é o pior
inimigo. A BetBlock devolve o controle: o site some antes de carregar e, no lugar,
aparece uma tela calma que te lembra da escolha que você fez.

Não é vigilância nem julgamento — é uma ferramenta de **autoproteção e liberdade**.
Tudo roda **localmente** no seu navegador; nenhuma URL que você visita sai para
servidor nenhum.

> **Stack:** JavaScript puro (ES modules), HTML e CSS. **Sem build, sem
> dependências, sem framework.** É só carregar a pasta no Chrome.

---

## 💡 Para quem é

- Quem **parou ou está parando de apostar** e quer remover o gatilho do caminho.
- Quem quer **prevenir o vício** — em si mesmo, num filho, num parente.
- Quem cansou de **anúncios e "casas de apostas"** invadindo buscas e redes.
- Quem quer **navegar com liberdade**, sem a tentação a um clique de distância.

> Se as apostas estão te prejudicando, você não está sozinho. Procure ajuda:
> **Jogadores Anônimos** (jogadoresanonimos.org.br) ou **CVV** (ligue **188**).

---

## 💙 Sobre o projeto

A **Bloquear Bet e Apostas Online no Chrome** (carinhosamente, **BetBlock**) é
**software livre e de código aberto**, sob a licença [MIT](./LICENSE) — você pode
usar, estudar, modificar e compartilhar à vontade.

Foi desenvolvida por **Flavio Paulino** em homenagem ao seu **sobrinho de 22 anos**,
que enfrenta o vício em jogos de azar. Que esta ferramenta ajude ele — e qualquer
pessoa — a tirar a tentação do caminho e recuperar a liberdade de navegar. 💙

> Contribuições são bem-vindas: abra uma *issue* ou um *pull request*.

---

## Índice

- [Sobre o projeto](#-sobre-o-projeto)
- [Recursos](#-recursos)
- [Instalação](#-instalação)
- [Como usar](#-como-usar)
- [O que já vem bloqueado](#-o-que-já-vem-bloqueado)
- [Como funciona (arquitetura)](#-como-funciona-arquitetura)
- [Estrutura de arquivos](#-estrutura-de-arquivos)
- [Permissões e privacidade](#-permissões-e-privacidade)
- [Limitações honestas](#-limitações-honestas)
- [Desenvolvimento](#-desenvolvimento)
- [Roadmap e contexto para agentes](#-roadmap-e-contexto-para-agentes-de-ia)

---

## ✨ Recursos

- **🚫 Bloqueia a navegação** para sites de apostas: ao tentar abrir, você cai numa
  tela serena de *"site bloqueado"* — o site nem chega a carregar (sem cookies, sem
  rastreadores).
- **🧱 Bloqueia anúncios e iframes** de aposta embutidos em outras páginas
  (subrecursos barrados na rede, sem virar página inteira).
- **🔎 Bloqueio por título (avançado)** — pega sites de aposta que **ainda não estão
  na sua lista** lendo o `<title>` da página (ex.: *"casa de apostas"*, *"apostas
  esportivas"*, *"como apostar"*). O match é **tolerante a plural/singular**: `casa
  de apostas` também pega *"Casas de Apostas"*, e `apostas` pega *"apostar"*.
- **✅ Lista 100% editável**, sem limite de quantos sites, palavras ou frases você
  adiciona — e nada é reaplicado depois (suas remoções permanecem).
- **🟢 Pronta pra usar** — já bloqueia assim que instala, sem configuração obrigatória.
- **📊 Contador + histórico** — veja quantos bloqueios no total e hoje; **clique no
  número** para abrir a lista dos sites bloqueados (com horário e botão de limpar).
- **💪 Reforço positivo** — a tela de bloqueio mostra quantas aberturas de sites de
  apostas você **já evitou**. Cada bloqueio é uma pequena vitória.
- **🎨 Tema claro / escuro / sistema**, interface minimalista, sem distrações.
- **🔓 Desbloqueio com atrito (de propósito)** — para acessar mesmo assim, é preciso
  vencer uma pequena fricção (digitar uma frase ou um código), o que mata o clique
  por impulso. Útil também quando uma **notícia legítima** cai no filtro: dá pra
  liberar rápido (só a página ou o site todo, por agora ou para sempre).
- **🔒 Privacidade de verdade** — tudo é processado **localmente** pelo Chrome.
  Nenhuma URL visitada é enviada a servidores; sem permissão de histórico nem de
  leitura de abas.

---

## 📦 Instalação

> **Requisitos:** Google Chrome 114+ (ou qualquer navegador Chromium recente —
> Edge, Brave, Opera). A extensão usa a API de *side panel*.

1. Abra `chrome://extensions`.
2. Ative o **Modo do desenvolvedor** (canto superior direito).
3. Clique em **Carregar sem compactação** e selecione a pasta do projeto
   (a que contém o `manifest.json`).
4. Pronto — o ícone 🛡️ aparece na barra. **Clique nele** para abrir a barra
   lateral. *(Dica: fixe o ícone no menu de quebra-cabeça 🧩 para tê-lo sempre à mão.)*

> **Atualizou o código?** Volte em `chrome://extensions` e clique no **↻ (recarregar)**
> no card da BetBlock para aplicar as mudanças.

---

## 🚀 Como usar

### Configurar (barra lateral)

<p align="center">
  <img src="docs/screenshots/02-painel.png" alt="Barra lateral: proteção ativa, contadores e campo de adicionar" width="720" />
</p>

Clique no ícone 🛡️ para abrir o painel. Lá você:

- **Adiciona um bloqueio** no campo de texto + *Adicionar*. O que digitar define o tipo:

  | Você digita | Vira | O que bloqueia |
  |-------------|------|----------------|
  | `casino.com` | **site** | o domínio **e todos os subdomínios** (`www.`, `m.`, …) |
  | `.bet` | **TLD** | **qualquer** site terminado em `.bet` |
  | `aposta` | **palavra** | qualquer domínio que **contenha** a palavra (agressivo) |
  | `casa de apostas` *(com espaço)* | **título** | páginas cujo **`<title>`** contém a frase (plural/singular tolerante) |
  | `https://www.site.com/x` | (URL) | só o domínio é aproveitado (`site.com`) |

- **Liga/desliga** cada item no interruptor à direita; **remove** no `✕`.
- **Pausa tudo** no interruptor **"Proteção ativa"** (pede confirmação — fricção
  proposital).
- **Troca o tema** nos botões 🖥️ ☀️ 🌙 no topo.
- **Vê o histórico**: clique no número de **"bloqueios no total"** (lista completa) ou
  **"hoje"** (só do dia). Aparece a lista de sites + horário, com botão **Limpar**.

### Quando um site é bloqueado

Você cai numa tela calma de *"site bloqueado"*, que mostra o site, o motivo e quantas
aberturas você já evitou. A partir dela:

- **← Voltar com segurança** ou **Gerenciar bloqueios** (abre o painel).
- **Se foi bloqueado por domínio/TLD/palavra** e você precisa mesmo entrar:
  *"Preciso acessar mesmo assim"* → digite a **frase de confirmação** (não vale
  colar) → liberação temporária (alguns minutos, some ao reiniciar o navegador).
- **Se foi bloqueado pelo título** (rede de captura), você decide:
  - **Sim — bloquear este site**: adiciona o domínio à lista (na próxima já é barrado
    antes de carregar).
  - **Não — liberar acesso** (ex.: era uma notícia): abre um **modal** com um
    **código de 4 dígitos** para digitar + escolher **o que liberar** (só esta página
    ou o site todo) e **por quanto tempo** (por agora ou para sempre).

<p align="center">
  <img src="docs/screenshots/06-bloqueio-titulo-acoes.png" alt="Tela de bloqueio por título com opções de bloquear ou liberar" width="380" />
  <img src="docs/screenshots/07-liberar-acesso.png" alt="Modal “Liberar acesso” com código de 4 dígitos, escopo e duração" width="380" />
</p>

---

## 🎯 O que já vem bloqueado

| Grupo | Conteúdo |
|------|----------|
| **Principais** | TLD `.bet` + domínio `.bet.br` (mercado regulado BR — uma entrada cobre todos os `*.bet.br`) |
| **Lista recomendada** | bet365, betano, blaze, estrelabet, pixbet, betnacional, sportingbet, betfair, betway, kto, novibet, 1xbet, parimatch, superbet, betsson, stake |
| **Bloqueio por título** | `casa de apostas`, `site de apostas`, `apostas esportivas`, `apostas online`, `cassino online`, `bônus de aposta`, `crash & double`, `rodadas grátis`, `jogo do tigrinho`, `como apostar`, … |
| **Palavras-chave** | `aposta`, `cassino`, `casino`, `gambling` — vêm **desligadas** (ligue se quiser; são agressivas) |

Tudo é editável: remova ou desligue o que não fizer sentido pra você. **Nada é
reaplicado** depois — suas remoções permanecem.

> **Por que tudo isso além do `.bet`?** Bloquear só o TLD `.bet` cobre uma fração
> mínima do mercado real (a maioria dos operadores usa `.com` e, no Brasil, `.bet.br`).
> A lista recomendada + o bloqueio por título evitam uma falsa sensação de segurança.

<p align="center">
  <img src="docs/screenshots/03-bloqueios-principais.png" alt="Bloqueios principais: TLD .bet e domínio .bet.br" width="720" />
  <br /><br />
  <img src="docs/screenshots/05-bloqueio-por-titulo.png" alt="Bloqueio por título: lista de frases" width="720" />
  <br /><br />
  <img src="docs/screenshots/04-palavras-chave.png" alt="Palavras-chave (avançado)" width="720" />
</p>

---

## 🧠 Como funciona (arquitetura)

### Fluxo de bloqueio

```
Navegação para um site bloqueado
        │
        ▼
declarativeNetRequest (regras locais, sem rede)
        │
        ├── main_frame  → action: redirect → src/blocked/blocked.html#u=<URL original>
        │                                     (tela calma de "site bloqueado")
        │
        └── subrecursos → action: block      (anúncios/iframes/scripts de aposta somem)

Título da página (sites fora da lista)
        │
        ▼
content script (src/content/title-guard.js) lê o <title>
        │
        └── casou? → redirect → blocked.html#v=title&t=<frase>&u=<URL>
```

### Regras (DNR)

`src/background.js` (service worker, ES module) lê as configurações de
`chrome.storage.local` e mantém as **regras dinâmicas** do `declarativeNetRequest`
em sincronia (`src/lib/rules.js`). Para **cada item habilitado** (exceto título) são
criadas **duas regras**:

1. **`redirect`** no `main_frame` → manda a navegação para `blocked.html`,
   passando a URL original via grupo de captura (`regexSubstitution: …#u=\1`).
2. **`block`** nos subrecursos (`sub_frame`, `script`, `image`, …) → mata
   anúncios/popups antes de carregarem.

Os `resourceTypes` são **disjuntos** de propósito (redirect só em `main_frame`,
block no resto) — assim as duas regras nunca competem na resolução de prioridade do
DNR (onde, com prioridade igual, `allow > block > redirect`).

O **matching depende do tipo** (`conditionFor` em `src/lib/rules.js`). Domínios usam
`requestDomains` — o matcher **nativo** do DNR, que casa o domínio e **todos os
subdomínios** sem regex (assim `bet.br` pega `bet365.bet.br`). TLD e palavra-chave,
que `requestDomains` não expressa, usam um `regexFilter` ancorado ao **host** para
evitar falsos-positivos clássicos:

| Tipo | Matching | Bloqueia | NÃO bloqueia |
|------|----------|----------|--------------|
| `domain` (`casino.com`) | `requestDomains:["casino.com"]` (nativo) | `casino.com`, `www.casino.com`, `x.casino.com` | `notcasino.com`, `casino.com.evil.com` |
| `tld` (`bet`) | `^(https?://[^/]*\.bet(?:[:/].*)?)$` | `casino.bet`, `x.casino.bet` | `betterhelp.com`, `casino.bet.evil.com`, `/file.bet` |
| `keyword` (`aposta`) | `^(https?://[^/]*aposta[^/]*(?:[:/].*)?)$` | `apostas.com` | `example.com/aposta` (só no path) |

### Bloqueio por título (content script)

O `declarativeNetRequest` **não enxerga o `<title>`** (ele só existe depois que o
HTML é parseado). Então o content script `src/content/title-guard.js` roda em todo
site (`document_start`), lê `document.title` + `og:title`, normaliza (sem acento, sem
caixa), tokeniza, descarta stopwords (`de`, `da`, …) e casa cada palavra por **stem
com prefixo** numa sequência **contígua** — daí a tolerância a plural/singular.

- **É uma rede de captura**, não um bloqueio pré-rede: roda **depois** que o site
  começa a carregar. Para não piscar conteúdo, o `<html>` fica oculto até o título
  ser conhecido, com **timeout de segurança** (página legítima nunca fica presa
  escondida).
- Na tela de bloqueio por título você escolhe **Bloquear este site** (vira bloqueio
  por domínio → barrado antes de carregar na próxima) ou **Liberar acesso** → modal
  com **código de 4 dígitos** + escopo (só a página / o site todo) e duração (por
  agora / para sempre). As liberações ficam em `settings.titleAllow`.

### Bypass temporário (bloqueio por domínio)

`addBypass()` adiciona uma regra **de sessão** (`updateSessionRules`, some ao
reiniciar) com `action: allowAllRequests`, `resourceTypes: [main_frame, sub_frame]` e
**prioridade maior** que block/redirect — liberando todo o frame do site. Um
`chrome.alarms` (`bypass:<id>`) remove a regra no tempo configurado.

### Modelo de dados (`chrome.storage.local`)

```jsonc
// settings — fonte única de verdade
{
  "enabled": true,
  "theme": "system",            // "system" | "light" | "dark"
  "bypassMinutes": 10,
  "entries": [
    {
      "id": "tld-bet",          // estável (seeds) ou crypto.randomUUID() (usuário)
      "type": "tld",            // "tld" | "domain" | "keyword" | "title"
      "value": "bet",           // sem esquema/path, minúsculo (frase, p/ "title")
      "enabled": true,
      "builtin": true,          // semeado por nós (só display)
      "group": "tld"            // "tld" | "recommended" | "keyword" | "user" | "title"
    }
  ],
  "titleAllow": [               // exceções do bloqueio por título
    { "scope": "domain", "value": "g1.globo.com", "until": null }
  ],
  "migratedTitle": 2            // versão de migração (não re-semeia o que você apagou)
}

// stats — contadores
{ "total": 0, "today": 0, "day": "2026-06-13" }

// blocklog — histórico (mais recente primeiro, máx. 100)
[ { "host": "betano.bet.br", "time": 1781391656547 } ]
```

### Protocolo de mensagens (`src/lib/messages.js`)

| Mensagem | De → Para | Efeito |
|----------|-----------|--------|
| `bypass`        | blocked.js → SW | cria regra de sessão + alarme e re-navega a aba |
| `recordBlock`   | blocked.js → SW | incrementa `stats` + grava o host em `blocklog`; responde `{stats}` (só em navegação real, não em F5) |

### Tema (anti-flash, compatível com CSP)

A CSP padrão do MV3 proíbe `<script>` inline. Então o tema é aplicado por um
**script externo clássico** (`src/lib/theme-init.js`) carregado no `<head>` **antes
do CSS**: lê `localStorage["blockbet.theme"]` e seta `data-theme` antes do primeiro
paint. `src/lib/theme.js` (`applyTheme`) reconcilia com a fonte de verdade
(`settings.theme`) e espelha de volta no `localStorage`.

---

## 📁 Estrutura de arquivos

```
.
├── manifest.json            # MV3: permissões, host_permissions, content_scripts, side_panel, action, WAR
├── package.json             # só para tooling/testes (Chrome ignora). "type": "module"
├── README.md                # este arquivo
├── BACKLOG.md               # status, pendências e ideias
├── .cursor/rules/           # contexto persistente para agentes de IA
├── icons/                   # PNGs 16/32/48/128 (gerados por tools/make_icons.py)
├── tools/
│   ├── make_icons.py        # gera os ícones (Pillow)
│   └── test_patterns.js     # testes da lógica de regex (node, sem deps)
└── src/
    ├── background.js         # service worker: seed, migração, sync de regras, badge, bypass, alarme
    ├── lib/
    │   ├── messages.js       # constantes de mensagens SW <-> páginas
    │   ├── defaults.js       # seed de entries (+ TITLE_SEED) + DEFAULT_SETTINGS
    │   ├── patterns.js       # parseInput; regexForEntry; matchesEntry; bypassRegex
    │   ├── rules.js          # buildRules/syncRules/addBypass/clearBypass (só no SW)
    │   ├── storage.js        # get/setSettings, getStats, bumpBlocked, getLog/clearLog
    │   ├── theme.js          # applyTheme (módulo, usado pelas páginas)
    │   └── theme-init.js     # anti-flash (clássico, lido no <head>)
    ├── content/
    │   └── title-guard.js    # content script: bloqueio por título (self-contained, não-módulo)
    ├── sidepanel/            # UI de configuração (barra lateral)
    │   ├── sidepanel.html
    │   ├── sidepanel.css
    │   └── sidepanel.js
    └── blocked/             # tela de "site bloqueado" + modal de desbloqueio
        ├── blocked.html
        ├── blocked.css
        └── blocked.js
```

**Convenções:** UI em **pt-BR**, código/comentários em **inglês**, ~150 LOC por
arquivo, ES modules em tudo (o `service_worker` é `"type": "module"`). O content
script é a exceção: **clássico e self-contained** (content scripts do manifest não
são módulos).

---

## 🔒 Permissões e privacidade

| Permissão | Para quê |
|-----------|----------|
| `declarativeNetRequest` | criar/atualizar as regras de bloqueio (aplicadas **localmente** pelo Chrome) |
| `host_permissions: <all_urls>` | **obrigatória** para a ação `redirect` do DNR — sem ela o Chrome não redireciona o `main_frame` e o site abre |
| `content_scripts: <all_urls>` | rodar o **bloqueio por título** — o script lê só o `<title>`/`og:title` da página, **localmente** |
| `storage` | salvar suas configurações, estatísticas e histórico |
| `sidePanel` | a barra lateral de configuração |
| `alarms` | expirar o bypass temporário |

**Não** pede `tabs`, histórico, nem nada que envie o que você navega. O
`host_permissions` é exigido pelo Chrome **só para redirecionar** — as regras
continuam aplicadas **localmente** e nenhuma URL sai do navegador. O histórico de
bloqueios fica **só na sua máquina** (`chrome.storage.local`) e você pode limpá-lo a
qualquer momento. A URL bloqueada trafega apenas no **fragmento** (`#…`) da própria
página da extensão e é exibida só via `textContent` (sem `innerHTML` → sem XSS).

---

## ⚠️ Limitações honestas

- **Desinstalar a extensão remove a proteção.** É uma ferramenta de autoproteção,
  não um bloqueio inviolável (mesma limitação de Freedom/Gamban). Se a recaída for um
  risco real, combine com outras barreiras (DNS, controle parental, etc.).
- **O bloqueio por título roda após o início do carregamento** (o `<title>` só existe
  depois) — pode haver um instante até o redirect, e é mais agressivo (pega sites de
  review/afiliados). O desbloqueio rápido cobre os falsos-positivos.
- **O desbloqueio existe de propósito** (com atrito). Se quiser endurecer ou remover,
  edite `src/blocked/blocked.*`.
- O **contador "total"** é uma métrica aproximada; o badge do ícone mostra a contagem
  real por aba (DNR).

---

## 🛠️ Desenvolvimento

```bash
# Testes da lógica de padrões (não precisa do Chrome):
node tools/test_patterns.js                                   # ou: npm test

# Validar sintaxe de todos os módulos:
for f in $(find src tools -name '*.js'); do node --check "$f"; done

# Validar o manifest:
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8'))"

# Regenerar os ícones (requer Pillow):
pip install pillow && python3 tools/make_icons.py            # ou: npm run icons
```

**Recarregar após editar:** em `chrome://extensions`, clique no ↻ do card da
BetBlock. Mudanças no manifest/service worker exigem recarregar a extensão inteira.

**Depurar:** o link "service worker" no card abre o DevTools do SW. A barra lateral e
a tela de bloqueio têm DevTools normal (clique direito → Inspecionar). O bloqueio por
título loga no console **da própria página** visitada (é um content script).

---

## 🗺️ Roadmap e contexto para agentes de IA

- **Pendências, ideias e dívida técnica:** veja [`BACKLOG.md`](./BACKLOG.md).
- **Contexto completo de arquitetura, contratos e armadilhas do MV3 para quem for
  editar (humano ou agente de IA):** veja
  [`.cursor/rules/blockbet.mdc`](./.cursor/rules/blockbet.mdc) — é carregado
  automaticamente pelo Cursor; outros agentes devem lê-lo primeiro.

---

*Software livre (licença [MIT](./LICENSE)), desenvolvido por **Flavio Paulino** —
sem afiliação com nenhuma casa de apostas. Feito com 💙 para ajudar pessoas a navegar
com mais liberdade. Se as apostas estão te prejudicando, procure ajuda: **Jogadores
Anônimos** (jogadoresanonimos.org.br) ou **CVV** (ligue **188**).*
