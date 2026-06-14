# 📋 BetBlock — Backlog & Status

> Estado em **2026-06-13**. Versão **1.0.0** — funcional e validada, ainda **não
> publicada** na Chrome Web Store. Carregada via "load unpacked".

---

## ✅ Concluído (v1.0.0)

- [x] Bloqueio via `declarativeNetRequest` (regras dinâmicas locais).
- [x] TLD `.bet` + `.bet.br` + lista recomendada de 16 operadores + 4 keywords
      (desligadas) — tudo semeado e **editável**.
- [x] 2 regras por entry: `redirect` (main_frame → tela de bloqueio) + `block`
      (subrecursos → anúncios/iframes).
- [x] Tela de bloqueio calma, com motivo do bloqueio e link de ajuda.
- [x] **Bypass com atrito**: desafio de digitação (sem colar) → regra de sessão
      `allowAllRequests` + alarme de expiração.
- [x] Barra lateral: master toggle, stats, adicionar/remover/ativar itens
      agrupados, tema claro/escuro/sistema.
- [x] Anti-flash de tema compatível com CSP (script clássico no `<head>`).
- [x] Badge com contagem nativa do DNR (`displayActionCountAsBadgeText`).
- [x] Permissões mínimas (`declarativeNetRequest, storage, sidePanel, alarms`).
- [x] Ícones gerados (`tools/make_icons.py`, Pillow).
- [x] 32 testes de padrões passando (`tools/test_patterns.js`), incl. anti-phishing.
- [x] Revisão adversarial multi-agente: 6 achados confirmados, **todos corrigidos**
      (ver [Notas da revisão](#-notas-da-revisão-v100)).

---

## 🔜 Pendente / próximos passos (priorizado)

### P1 — antes de "usar pra valer" no dia a dia
- [ ] **Testar manualmente no Chrome** (load unpacked) o caminho feliz:
      `.bet` redireciona, anúncio some, bypass funciona, tema persiste, badge conta.
      Roteiro em [Como validar](#-como-validar-antes-de-um-release).
- [ ] **Expandir a lista recomendada** com mais operadores ativos no Brasil
      (a regulação `.bet.br` já cobre muita coisa, mas há domínios `.com`/`.io`
      fora dela). Editar `recommendedDomains` em `src/lib/defaults.js`.

### P2 — robustez/UX
- [ ] **Importar / exportar** a lista (JSON) — backup e compartilhamento.
      Ler/escrever `settings.entries`; botões na barra lateral.
- [ ] **Busca/filtro** na lista quando ela ficar grande.
- [ ] **Contagem de stats mais fiel** ou removê-la em favor só do badge (hoje é
      aproximada; ver dívida técnica).
- [ ] **Onboarding** de 1 tela no primeiro uso (o que faz / como adicionar).

### P3 — publicação
- [ ] Preparar o **pacote `.zip`** e a listagem na Chrome Web Store
      (descrição, screenshots, política de privacidade — "tudo local").
      Ver [Publicação](#-publicação-na-chrome-web-store).
- [ ] Decidir `name`/`description` definitivos e talvez `default_locale` (i18n)
      se for publicar para além do pt-BR.

---

## 💡 Ideias (nice-to-have, não comprometidas)

- [ ] **Modo "período travado"** (estilo Gamban/StayFocusd *Nuclear*): o usuário
      escolhe um período (ex. 24h/7d) em que **não dá pra desativar** a proteção
      nem remover itens — anti-recaída. Guardar `lockedUntil` em settings e gatear
      o master toggle / remoções.
- [ ] **Cooling-off** ao desativar: a desativação só vale após N horas (atrito
      temporal em vez de confirmação imediata).
- [ ] **Blocklist curada e atualizável** (estilo BetBlocker, ~90k domínios) como
      um ruleset estático opcional, separado da lista do usuário.
- [ ] **Filtro visual** (grayscale) em vez de bloqueio total, por item.
- [ ] **Agendamento** (bloquear só em certos horários) — estilo LeechBlock.
- [ ] **Sincronizar** settings via `chrome.storage.sync` (hoje é `local`).
- [ ] **Estatística por dia/semana** com mini-gráfico na barra lateral.
- [ ] Suporte a **Firefox** (MV3 + sidebar API têm diferenças; DNR é parecido).

---

## 🐛 Limitações conhecidas / dívida técnica

- **Stats aproximadas.** `recordBlock` conta uma vez por navegação real
  (`performance navigation type === "navigate"`), o que evita inflar em F5/voltar,
  mas não deduplica navegações genuínas repetidas ao mesmo host. O badge do ícone
  (`displayActionCountAsBadgeText`) é a contagem real por aba — são **duas fontes
  diferentes** por design. Decidir se unifica ou remove o "total".
- **Sync entre janelas.** A barra lateral re-renderiza ao mudar `settings`
  (via `storage.onChanged`), o que mantém múltiplas janelas em sincronia, mas
  significa re-render completo a cada escrita (com preservação de foco já
  implementada). OK na escala atual (~20 itens); se a lista crescer muito,
  trocar `replaceChildren` por diff in-place.
- **`sidePanel.open()` a partir da tela de bloqueio** é frágil entre versões do
  Chrome (precisa de gesto + `windowId`); já há fallback que orienta clicar no
  ícone. Caminho feliz funciona; o erro é tratado via `.catch()`.
- **Desinstalar remove tudo.** Inerente a extensões; não há como travar.
- **`keyword` é agressivo** (casa substring no host): `casino` pegaria
  `casino-fan-club.com`. Por isso vêm desligadas e marcadas "(avançado)".

---

## 🧪 Como validar antes de um release

```bash
node tools/test_patterns.js                       # 32 checks devem passar
for f in $(find src tools -name '*.js'); do node --check "$f"; done   # sintaxe
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8'))" # manifest
```

**No Chrome (manual):**
1. `chrome://extensions` → Modo desenvolvedor → Carregar sem compactação.
2. Abrir `https://exemplo.bet` (ou qualquer `*.bet`) → deve cair na tela de
   bloqueio com o host correto e o motivo "Domínio .bet".
3. Abrir um operador da lista (ex. `bet365.com`) → bloqueado.
4. Adicionar `teste.com` na barra lateral → abrir → bloqueado; remover → libera.
5. Bypass: digitar a frase exata → site abre; confirmar que expira no tempo.
6. Trocar tema → recarregar a barra lateral → tema persiste, sem flash.
7. Badge mostra número de bloqueios na aba.

---

## 📦 Publicação na Chrome Web Store

1. Zipar a pasta (sem `node_modules`, sem `.git`):
   `zip -r betblock.zip . -x '*.git*' 'node_modules/*'`
2. Conta de desenvolvedor (taxa única US$5) no Chrome Web Store Developer Dashboard.
3. Upload do zip + ícone 128, screenshots da barra lateral e da tela de bloqueio.
4. Justificar permissões (todas mínimas e locais) e a política de privacidade
   ("nenhum dado coletado / processamento local").
5. Revisão do Google (DNR + sidePanel são bem aceitos; sem código remoto).

---

## 🧭 Histórico de decisões (para quem continuar)

- **DNR em vez de webRequest bloqueante** — webRequest bloqueante não existe mais
  em MV3; DNR é local, performático e o que uBlock Origin Lite usa.
- **Redirect (main_frame) + block (subrecursos), `resourceTypes` disjuntos** —
  evita o conflito de prioridade do DNR (`allow > block > redirect` com mesma
  prioridade). Bypass usa prioridade maior.
- **regex com grupo de captura `^(...)$`** — para o `redirect` recuperar a URL
  inteira via `regexSubstitution \1` (à prova de falhas vs. `\0`).
- **`web_accessible_resources` com `<all_urls>`** — obrigatório para o redirect
  apontar para `blocked.html` (senão falha **silenciosamente**).
- **Semear lista + `.bet.br`, não só `.bet`** — `.bet` sozinho dá falsa
  segurança; `.bet.br` cobre todo o mercado regulado BR numa entrada.
- **Bypass com desafio de digitação** — pesquisa de StayFocusd/LeechBlock/Gamban
  mostra que atrito é a feature de eficácia; toggle de 1 clique foi a falha nº1
  do BlockSite.
- **Sem build/framework** — extensão carregável direto; menos superfície, mais
  fácil de auditar e de o Google aprovar.
- **Permissões mínimas e tudo local** — diferencial de privacidade vs. BlockSite
  (criticado por coletar histórico).

---

## 📝 Notas da revisão (v1.0.0)

Revisão adversarial (5 dimensões, verificação por achado). 14 achados, 6
confirmados, todos **corrigidos** — nenhum quebrava o bloqueio core:

1. ✅ Stats infladas em reload → conta só em `navigation type === "navigate"`.
2. ✅ `chrome.tabs.update` sem `try/catch` em `handleBypass` → envolto, sempre responde.
3. ✅ `sidePanel.open()` (rejeição assíncrona) → `.catch()` encadeado.
4. ✅ Foco do teclado perdido no re-render → captura/restaura foco em `renderLists`.
5. ✅ `aria-label` do toggle com verbo fixo → rótulo neutro "Bloquear X".
6. ✅ Guard de URL vazia na tela de bloqueio.

Falsos-positivos descartados (8): regex case-sensitivity, limites de regras,
suposto open-redirect, etc. — todos refutados ao olhar o código.
