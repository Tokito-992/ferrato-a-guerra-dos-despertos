# FERRATO — A Guerra Dos Despertos

Beat 'em up 2D single-player para navegador, feito com **HTML5 Canvas**, **CSS3** e **TypeScript**. Seis Despertos, seis arcos de seis capítulos (36 fases), chefes com múltiplas fases, cutscenes e progressão salva localmente. Toda a arte e todo o áudio são gerados em tempo de execução — não há sprites, trilhas ou fontes de jogo baixadas.

**Jogue online:** https://tokito-992.github.io/ferrato-a-guerra-dos-despertos/

## Jogar

```bash
npm install
npm run build
npm run serve
# abra http://localhost:4173
```

> O jogo usa módulos ES. Abrir `index.html` direto por `file://` não funciona; sirva a pasta por HTTP.

No GitHub Pages, publique a raiz do repositório (mantendo `index.html`, `styles/` e `dist/`). O `npm run build` versiona automaticamente os módulos e o CSS com `?v=<hash>` para que atualizações não fiquem presas no cache do navegador. O jogo continua funcionando 100% offline com save local; quando o jogador entra em uma conta, o save também é sincronizado com o Supabase (veja **Conta e save na nuvem**).

### Fontes locais e modo portal

As três famílias tipográficas (Cinzel, Rajdhani e Share Tech Mono) são servidas de `styles/fonts/*.woff2` via `@font-face` em `styles/main.css`. O jogo **não faz nenhuma requisição externa**: roda em modo avião e dentro de iframes de portal.

Em modo portal o jogo esconde a conta na nuvem e o co-op online, mantendo o save local e o co-op local:

- `?portal=1` força o modo portal; `?portal=0` força o modo completo.
- Rodar dentro de um iframe (como fazem CrazyGames, Poki, itch.io) ativa o modo automaticamente.
- `window.FERRATO_PORTAL = true` antes do script também ativa.

A detecção fica em `src/core/portal.ts` e é consultada por `isCloudConfigured()`, então nenhum código de Supabase é executado nesse modo.

## Controles

| Tecla | Ação |
| --- | --- |
| `A` / `D` ou `←` / `→` | Mover / trocar de arco nos menus |
| `W` / `↑` | Subir / interagir em menus |
| `S` / `↓` | Descer em menus / trocar de capítulo |
| `ESPAÇO` | Pular |
| `J` | Ataque leve (cadeia de combo) |
| `K` | Ataque pesado / contra-ataque |
| `L` ou `Shift` | Dash com invulnerabilidade curta |
| `E` | Habilidade especial (com recarga) |
| `ENTER` | Confirmar / avançar diálogo |
| `ESC` / `P` | Pausar |
| `BACKSPACE` / `Q` | Voltar |
| `M` | Ligar/desligar áudio |

Menus também aceitam mouse (clique e hover).

### Remapear teclado e mouse

Em **CONFIGURAÇÕES → CONTROLES DE TECLADO E MOUSE** dá para trocar cada ação:

- **P1 TECLADO**: selecione a ação, aperte `ENTER`/`A` e pressione a tecla nova. A ação passa a usar apenas a tecla escolhida; `R` restaura todos os padrões.
- **P2 TECLADO**: mesmo fluxo, para o jogador 2 do co-op local. O P2 não tem mouse.
- **MOUSE**: selecione a ação e clique o botão desejado. `DELETE` remove a atribuição. Os botões do mouse só agem durante o combate; nos menus, o clique esquerdo continua sendo a interface.
- `1` / `2` / `3` trocam a aba; `ESC` é reservado e sempre volta/cancela, mesmo depois de remapear outras teclas.

### Co-op local sem controle

Em **MULTIJOGADOR**, o item **P2 NO CONTROLE** alterna para **P2 NO TECLADO** — não é preciso ter gamepad. A escolha fica salva e o `INICIAR CO-OP LOCAL` libera na hora.

| Ação | P2 padrão |
| --- | --- |
| Mover | Setas |
| Pular | `SHIFT DIREITO` (ou `NUM 0`) |
| Ataque leve | `,` (ou `NUM 1`) |
| Ataque pesado | `.` (ou `NUM 2`) |
| Dash | `/` (ou `NUM 3`) |
| Especial | `;` (ou `NUM 5`) |

Nesse modo as setas pertencem ao P2: o P1 navega menus com `WASD`. Os dois podem jogar no mesmo teclado, ou um no teclado e outro no controle.

Os padrões do mouse são: esquerdo = ataque leve, meio = dash e direito = ataque pesado. O mapeamento do controle (gamepad) continua fixo no padrão.

### No controle (Gamepad API)

O primeiro controle conectado assume o jogador 1 automaticamente; o segundo vira o jogador 2 do co-op local. O navegador precisa reconhecer o controle como **Standard Gamepad** (Xbox, PlayStation e Switch Pro são compatíveis).

| Botão | Ação |
| --- | --- |
| Analógico esquerdo / D-pad | Mover e navegar nos menus |
| `A` / Cruz | Pular e confirmar |
| `X` / Quadrado | Ataque leve |
| `Y` / Triângulo | Ataque pesado |
| `B` / Círculo | Dash em combate; voltar nos menus e na pausa |
| `RB` / `RT` / `LB` / `LT` | Habilidade especial |
| `START` | Pausar / continuar |
| `SELECT` / Back | Voltar / pausar |

Segurar o direcional nos menus repete a navegação depois de um pequeno atraso. O suporte a dois jogadores já existe na camada de entrada, mas o modo co-op local ainda não foi implementado.

### No celular e no tablet

O jogo funciona em navegadores móveis e ocupa a tela inteira no modo horizontal. Os controles virtuais aparecem apenas durante o combate, com ícones e rótulos no estilo de jogos mobile:

| Botão | Ação |
| --- | --- |
| `◀` / `▶` | Mover |
| `⤒ PULAR` | Pular |
| `⚔ LEVE` | Ataque leve |
| `✹ PESADO` | Ataque pesado |
| `» DASH` | Dash |
| `✦ ESPECIAL` | Habilidade especial |
| `Ⅱ` | Pausar |
| `⛶` | Entrar/sair da tela cheia (no iPhone, abre o guia de instalação) |

Os menus respondem a toque diretamente no canvas. Em retrato, uma tela de aviso pede para girar o dispositivo, pois a arena foi desenhada em 16:9 horizontal. Os controles ficam em um **dock fora da área de combate** por padrão, então não cobrem inimigos nem personagens. O dock pode ficar na parte inferior (padrão) ou superior. Se preferir, use **CONFIGURAÇÕES → POSIÇÃO DOS BOTÕES** para arrastar cada botão livremente para qualquer ponto da tela; nesse modo eles flutuam sobre a arena e a posição fica salva. O jogo tenta entrar em tela cheia no primeiro toque e também oferece o botão `⛶`; a orientação é travada em paisagem quando o navegador permite. As áreas seguras (notch) são respeitadas.

#### Tela cheia no iPhone (web app instalado)

O Safari do iPhone não expõe a Fullscreen API para elementos da página, então `requestFullscreen()` não funciona fora de um `<video>`. A tela cheia real no iPhone vem de instalar o jogo como web app:

1. Abra o jogo no **Safari** do iPhone.
2. Toque em **Compartilhar** (o quadrado com uma seta para cima).
3. Escolha **Adicionar à Tela de Início** e confirme em **Adicionar**.
4. Abra o FERRATO pelo novo ícone. Ele inicia em modo **standalone**, sem as barras do Safari.

No modo instalado, o jogo ocupa a tela e respeita as áreas seguras (notch). O botão `⛶`, o item **CONFIGURAÇÕES → TELA CHEIA NO IPHONE** e o tutorial móvel abrem um guia ilustrado com esses passos. Em navegadores que suportam a Fullscreen API (desktop, Android e futuros Safari), o botão continua alternando a tela cheia normalmente; se o navegador não suportar nem a API nem a instalação, ele é removido. No iPhone, prefira o Safari: o menu Compartilhar de outros navegadores pode não oferecer a instalação.

O manifest (`manifest.webmanifest`) declara `display: standalone`, orientação `landscape`, cores e ícones de 192/512 px, incluindo versões maskable. Não há service worker: o build continua usando `?v=<hash>` para evitar cache antigo.

Para voltar ao título no celular, abra a pausa e toque em **⌂ MENU** (ou em **SAIR PARA O MENU**). O game over e a seleção de capítulos também têm atalhos de toque para o menu principal.

### Configurações e tutorial

A tela **CONFIGURAÇÕES** do menu principal permite:

- alternar o lado dos controles entre **padrão** (mover à esquerda, ações à direita) e **canhoto** (mover à direita, ações à esquerda);
- colocar o dock de toque na parte **inferior** ou **superior**;
- abrir **POSIÇÃO DOS BOTÕES** e arrastar cada botão individualmente para onde for mais confortável; **CONCLUIR** salva e **RESTAURAR PADRÃO** volta ao preset de lado/dock;
- ligar/desligar o áudio;
- abrir **TELA CHEIA NO IPHONE** (quando o jogo está no Safari do iPhone e ainda não foi instalado);
- rever o tutorial a qualquer momento.

As escolhas são salvas automaticamente no `localStorage` e uma prévia mostra o layout antes de voltar ao combate. Lado e dock funcionam como presets: alterar um deles descarta o layout livre e aplica o preset escolhido.

Ao escolher **NOVO JOGO**, o jogo abre um tutorial ilustrado de quatro páginas: movimento e ataques, dash e especial, Câmara do Coração e controles de celular. A página móvel inclui a dica de instalação na Tela de Início para iPhone. É possível avançar tocando/clicando, voltar página ou pular o tutorial; ao terminar, a seleção de Despertos e capítulos abre normalmente.

## Conta e save na nuvem

O item **CONTA** do menu principal permite criar uma conta com e-mail e senha ou entrar em uma conta existente. A autenticação e o save remoto usam o **Supabase** (Auth + PostgREST), sem SDK adicional:

- O save local continua sendo a fonte principal durante o jogo. Sem internet ou sem conta, tudo funciona como antes.
- Depois de entrar, cada gravação local é enviada automaticamente para a nuvem (com um pequeno atraso para agrupar alterações). Ao fechar ou ocultar a aba, o jogo tenta enviar o último save pendente.
- **Entrar em uma conta que já tem save na nuvem nunca substitui o progresso local automaticamente.** O painel mostra os dois saves (capítulo, capítulos concluídos, recorde, rank e data) e o jogador escolhe explicitamente **USAR ESTE APARELHO** ou **USAR A NUVEM**.
- Se a nuvem estiver mais recente, o envio automático fica bloqueado até o jogador baixar o save remoto. Isso evita sobrescrever o progresso de outro aparelho.
- **SAIR DA CONTA** não apaga o save local. Também há **ENVIAR AGORA**, **BAIXAR DA NUVEM** (com confirmação) e recuperação de senha por e-mail.
- A senha nunca é armazenada pelo jogo. A sessão fica em `localStorage` na chave `ferrato_cloud_session_v1`; o timestamp do save local fica em `ferrato_guerra_dos_despertos_save_updated_v1`.

### Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com) e rode o SQL de `supabase/schema.sql` no **SQL Editor**. Ele cria `public.game_saves`, ativa RLS e libera apenas o próprio registro para cada usuário autenticado.
2. Em **Authentication → Providers → Email**, mantenha e-mail/senha habilitados. Com **Confirm email** ligado, o jogador precisa confirmar o e-mail antes do primeiro login.
3. Em **Authentication → URL Configuration**, defina o **Site URL** como `https://tokito-992.github.io/ferrato-a-guerra-dos-despertos/` e adicione `https://tokito-992.github.io/ferrato-a-guerra-dos-despertos/` e `http://localhost:4173/` em **Redirect URLs**. Sem isso, links de confirmação e recuperação podem cair na URL errada.
4. Preencha `src/core/cloud-config.ts` com a URL do projeto e a chave **publishable/anon**. Essa chave é pública por design; **nunca** coloque a `service_role` no cliente. A proteção dos dados vem das políticas RLS.
5. O SMTP padrão do Supabase tem limite baixo de e-mails por hora. Para produção, configure um provedor SMTP próprio em **Authentication → SMTP Settings**; para testes rápidos, você pode desligar **Confirm email** temporariamente.

A tabela usada é:

```sql
public.game_saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  save_data jsonb not null,
  client_updated_at bigint not null default 0,
  updated_at timestamptz not null default now()
)
```

O upsert usa `on_conflict=user_id`. O campo `client_updated_at` guarda o relógio do aparelho e permite comparar saves entre iPhone e PC; `updated_at` é apenas informativo. O SQL também pode ser executado novamente sem erro (usa `if not exists` e recria a política).

## Conteúdo

### Campanha em seis arcos

A campanha tem **36 capítulos**. Cada arco é dedicado a um Desperto e conta sua história pessoal em cinco capítulos, fechando o planeta no sexto com o chefe do arco. Os capítulos 1–5 terminam em uma onda de elite; o capítulo 6 mantém as ondas originais e o confronto final.

| Arco | Desperto | Capítulos | Chefe do planeta |
| --- | --- | --- | --- |
| I — O Despertar | Ravi | 1–6 | Colosso de Carne-Ferrato |
| II — Cinzas Ascendentes | Miriam | 7–12 | General Vek'thar |
| III — Órbita Quebrada | Kael | 13–18 | Núcleo-Orbitário Xal'mor |
| IV — Portões Corrompidos | Ozric | 19–24 | Barão Acheron |
| V — Véu Rasgado | Élodie | 25–30 | Arcanjo Malakhim |
| VI — Ferrato | Thryc | 31–36 | Ferrato |

| Arco | Capítulos |
| --- | --- |
| I | 1 A Última Entrega · 2 Mercado em Pânico · 3 Estação Central · 4 Ponte Nova Haven · 5 Aurora de Ferro · 6 O Despertar |
| II | 1 Estrada de Cinzas · 2 Quartel 09 · 3 Hospital Esperança · 4 Avenida dos Heróis · 5 Fogo Que Não Cessa · 6 Cinzas Ascendentes |
| III | 1 Órfãos do Amanhecer · 2 Doca de Atracação · 3 Corredor 7 · 4 Coração de SOLACE · 5 Órbita de Guerra · 6 Órbita Quebrada |
| IV | 1 O Julgamento · 2 Correntes do Exílio · 3 Cidade das Almas · 4 O Trono Vazio · 5 A Última Sentença · 6 Portões Corrompidos |
| V | 1 O Juramento · 2 Vitral Partido · 3 Aurora Interior · 4 Coro dos Caídos · 5 Asas de Luz · 6 Véu Rasgado |
| VI | 1 Memórias de um Mundo · 2 O Jardim de Vidro · 3 Vozes do Véu · 4 O Primeiro Eco · 5 Antes do Fim · 6 Ferrato |

Cada capítulo tem três ondas com composições e elites próprias, arena com câmera travada, abertura e encerramento em cutscene. Ao concluir um capítulo, o próximo é liberado; ao concluir o capítulo 6 de um arco, o Desperto do arco seguinte desperta. A vitória no capítulo 36 leva à tela final e aos créditos.

### Despertos

| Herói | Epíteto | Estilo | Habilidade | Arco |
| --- | --- | --- | --- | --- |
| Ravi | O Pulso | Acrobático elétrico | Pulso Voltaico | I |
| Miriam | A Quebra-Ossos | Tank ofensivo geotérmico | Erupção Magmática | II |
| Kael | Zero-G | Zoner gravitacional | Singularidade | III |
| Ozric | O Exilado | Híbrido vampírico com foice | Colheita de Almas | IV |
| Élodie | Lâmina Celeste | Duelista sagrada | Selo da Aurora | V |
| Thryc | Eco | Manipulador do Nexus | Eco | VI |

Cada herói tem atributos, golpes, alcance, hitboxes, passiva, efeitos e som de habilidade próprios. Kael é **não-binário**; Thryc é **agênero** e usa pronomes neutros (**elu/delu**). Ozric usa **Colheita de Almas**: correntes de chamas negras puxam as almas de até 5 inimigos ao redor, queimando-os por 4 s. A habilidade **não recupera vida**; a drenagem de Ozric vem dos golpes básicos e pesados.

## Sistemas

- **Pressão do Véu**: medidor de 0–100 que sobe com combos, abates, ondas limpas e corações; cai ao apanhar. Define o rank ao vivo (**D → C → B → A → S → SS**), multiplica os pontos e libera eventos de alta pressão.
- **Caçador do Véu**: com rank **S** durante uma onda, um elite único é invocado. Abatê-lo rende pontos extras e cura. Acima de 58% de pressão, anomalias temporárias (fraturas) surgem no campo.
- **Obstáculos de arena**: cada fase distribui santuários (cura), fraturas (dano periódico em área), âncoras (puxam jogador e inimigos) e sobrecargas (recarregam a habilidade e concedem +25% de dano por 5 s). Arcos avançados recebem mais obstáculos.
- **Câmara do Coração**: evento raro que aparece apenas no **capítulo 3 de cada arco** (3, 9, 15, 21, 27 e 33). Após a segunda onda, uma fase bônus de 10 s pede para coletar os 3 corações saltando enquanto desvia das explosões. Só a coleta completa concede **1 vida extra**; coletas parciais dão apenas pontuação e pressão.
- **Vidas extras**: a Câmara pode conceder 1 coração por aparição (limite de 3 no HUD). Ao cair, um coração revive o Desperto com 30% de vida, invulnerabilidade curta e limpeza de projéteis/hazards próximos. A cura ao limpar ondas foi reduzida para manter o risco.
- **Recordes competitivos**: pontuação e melhor rank são gravados e exibidos no título e no game over.
- Combos com contador, hitstun, knockback, launch, críticos, hitstop, partículas e números de dano.
- Invulnerabilidade em dash, após dano e em transições; inimigos com i-frames, status (selo, queimadura, marca) e resistências.
- Habilidades com recarga e medidor de calor/ritmo próprio de cada herói, com efeito sonoro exclusivo.
- Dez arquétipos de inimigos com IA distinta (rastejantes, guerreiros, drones, ceifadores, cães, brutamontes, serafins, construtos, ecos) e variações elite. Cada arquétipo tem silhueta em camadas, carapaça/armadura, arma e olhos próprios; elites recebem coroa, halo e anel rúnico.
- Chefes com telegrafia, padrões por fase, invocação de reforços, projéteis, feixes, hazards e mudança de fase com invulnerabilidade temporária.
- Câmera lateral com limites por arena, parallax em camadas, clima e paleta próprios para cada capítulo.
- Assinaturas visuais exclusivas: cada Desperto tem silhueta, ombreiras, botas, manoplas/armas detalhadas, aura, rastro de golpe e motivo de retrato próprios; cada capítulo tem céu, marco de cenário, atmosfera e placa de local próprios.
- **Modo anime-inspired**: contornos cel-shading, aura, linhas de velocidade, impactos radiais e color grade. Pressione **F2** para alternar ou use `?anime=0` para forçar o estilo clássico.
- Menu principal (Novo Jogo, Continuar, Despertos & Arcos, Configurações, Conta, Créditos), pausa (continuar, trocar Desperto, reiniciar, sair), game over (tentar novamente, trocar, menu) e vitória.
- Seleção por arcos e capítulos, com sinopse, motivo do herói, lore, guardião/chefe, dificuldade e progresso.
- Progressão em `localStorage` (chave `ferrato_guerra_dos_despertos_save_v1`, esquema **v2**): capítulos concluídos, capítulo máximo, heróis desbloqueados, herói selecionado, abates, quedas, melhor combo, melhor pontuação (`bestScore`), melhor rank (`bestRank`), áudio, lado dos controles (`touchLayout`), posição do dock (`touchDock`) e posições livres dos botões (`touchPositions`). Saves antigos recebem os novos campos com valores padrão. Com uma conta conectada, o mesmo save também é enviado para `public.game_saves` no Supabase.
- Áudio procedural via WebAudio: 36 temas de fase, 6 temas de chefe, 6 ambientes e efeitos sintetizados.
- Dificuldade progressiva por arco e capítulo; o HP dos chefes acompanha o arco.
- Sem dependências de runtime; arte e som são desenhados/sintetizados no navegador.

### Migração de save

Saves antigos de seis fases são migrados automaticamente para o esquema v2, sem apagar o progresso. As fases antigas viram os capítulos finais dos novos arcos:

| Save antigo | Novo capítulo |
| --- | --- |
| Fase 1 | 6 |
| Fase 2 | 12 |
| Fase 3 | 18 |
| Fase 4 | 24 |
| Fase 5 | 30 |
| Fase 6 | 36 |

Um arco antigo concluído libera os seis capítulos daquele arco. A chave de `localStorage` é mantida para permitir a migração.

### Resetar o progresso

No console do navegador:

```js
localStorage.removeItem('ferrato_guerra_dos_despertos_save_v1');
location.reload();
```

## Arquitetura

```
src/
  main.ts              bootstrap do canvas e do loop
  core/                Game (loop, cenas, transições), input (teclado, mouse e toque),
                       áudio, save v2, câmera, partículas, rank, matemática, tipos,
                       detecção de plataforma (iOS/standalone), cliente Supabase
                       (cloud-config, supabase, cloud-sync) e sincronização do save
  data/                heróis, 36 capítulos, chefes, inimigos, história e créditos
  entities/            Combatant, Player, Enemy, Boss, projéteis, hazards e obstáculos
  render/              tema, personagens, retratos, inimigos, chefes, corações e cenários
  scenes/              título, tutorial, configurações, seleção por arcos, história, gameplay, vitória e créditos
  ui/                  HUD (vida, corações, rank, pressão, bônus), menus (teclado + mouse + toque),
                       guia de instalação no iPhone e painel de conta
styles/main.css        moldura, letterbox, tipografia, guia de instalação e painel de conta
supabase/schema.sql    tabela de saves e políticas RLS
index.html             entrada estática
manifest.webmanifest   manifest PWA (standalone, landscape e ícones)
icons/                 ícones 180/192/512 px e versões maskable
dist/                  JavaScript compilado (gerado por `tsc`)
```

O jogo roda em resolução interna fixa de **1280×720**, ajustada por CSS com letterbox. A lógica é independente de framerate e usa passos de simulação com limite de delta.

## Scripts

| Comando | Função |
| --- | --- |
| `npm run typecheck` | Checagem de tipos sem emitir arquivos |
| `npm run build` | Compila `src/` para `dist/` |
| `npm run serve` | Servidor estático local em `http://localhost:4173` |
| `npm start` | Igual a `serve` |

Requisito de build: Node.js 18 ou superior. A única dependência de desenvolvimento é o TypeScript; o jogo em si não tem dependências de runtime.

## Publicação no GitHub Pages

O jogo está publicado em **https://tokito-992.github.io/ferrato-a-guerra-dos-despertos/** (branch `main`, pasta raiz).

Para republicar em outro repositório:

1. Envie o repositório para o GitHub.
2. Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main` e pasta `/ (root)`.
3. O `index.html` da raiz carrega `styles/main.css`, `dist/main.js`, `manifest.webmanifest` e `icons/`; mantenha todos no repositório.
4. Não é necessário passo de build no CI, pois `dist/` é versionado. Se preferir compilar no deploy, rode `npm run build` antes de publicar.

## Créditos

Design, código, arte procedural e áudio procedural: projeto **Ferrato**. Tipografia: Cinzel, Rajdhani e Share Tech Mono, servidas localmente em `styles/fonts/` (Google Fonts, licença OFL).
