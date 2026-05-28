# Tasks — Calopsita Land
**Versão:** 1.0 | **Data:** 2026-05-28  
**Metodologia:** Spec-Driven Development (Fase 2 de 3)

---

## Legenda de Status

| Símbolo | Significado |
|---|---|
| `[ ]` | Pendente |
| `[~]` | Em andamento |
| `[x]` | Concluído |
| `[!]` | Bloqueado / requer decisão |

---

## MILESTONE 0 — Bootstrap & Shell

**Objetivo:** Ter uma página rodando com Three.js funcionando e o canvas visível.

```
[ ] T-00 — Criar index.html com estrutura base
    - <canvas id="game-canvas">
    - <div id="ui-overlay"> (container de todo HTML/CSS da UI)
    - <div id="hud"> dentro do overlay
    - Importmap para Three.js r165 via CDN
    - <script type="module" src="main.js">
    - Link para style.css e Google Fonts (Press Start 2P + Nunito)

[ ] T-01 — Criar style.css com reset e variáveis CSS
    - :root com todos os tokens de cor do spec.md seção 2
    - Reset básico (box-sizing, margin 0)
    - #game-canvas: position fixed, full viewport, z-index 0
    - #ui-overlay: position fixed, full viewport, z-index 10, pointer-events none
    - (pointer-events: auto apenas em elementos clicáveis)

[ ] T-02 — Criar core/engine.js
    - init(canvas): cria Scene, PerspectiveCamera (FOV 60), WebGLRenderer
    - Renderer: antialias true, sombras PCFSoft, pixel ratio devicePixelRatio
    - Resize handler: atualiza camera.aspect e renderer.setSize
    - Exporta { scene, camera, renderer }

[ ] T-03 — Criar main.js com game loop básico
    - Importa engine.js, inicia Three.js
    - requestAnimationFrame loop com cálculo de dt
    - renderer.render() rodando
    - Adiciona cubo temporário de teste à cena
    ✅ Critério: Abrir index.html e ver cubo cinza rodando no browser
```

---

## MILESTONE 1 — Mundo e Câmera

**Objetivo:** Cenário da fase 1 construído e câmera orbital funcionando.

```
[ ] T-10 — Criar utils/math.js
    - Funções: clamp(v,min,max), lerp(a,b,t), lerpAngle
    - Classe AABB: { min: Vector3, max: Vector3, intersects(other), fromMesh(mesh, size) }

[ ] T-11 — Criar utils/logger.js
    - log(msg, ...args)  → console.log('[CALOPSITA]', msg)
    - warn(msg)          → console.warn('[CALOPSITA]', msg)
    - error(msg)         → console.error('[CALOPSITA]', msg)
    - group/groupEnd para logs agrupados de física

[ ] T-12 — Criar world/level.js
    - Exporta LEVEL_1_1 com arrays: platforms, enemies, items, checkpoints, decorations
    - Todas as posições e dimensões conforme layout do spec.md seção 8.2
    - Pelo menos 10 plataformas, 3 inimigos, 8 itens, 1 checkpoint, goal

[ ] T-13 — Criar world/builder.js
    - buildPlatforms(scene, platforms[]):
        Usa BoxGeometry + MeshToonMaterial verde/marrom
        Adiciona ao scene, retorna array de meshes com userData.aabb
    - buildDecorations(scene, decorations[]):
        tree: CylinderGeometry tronco + SphereGeometry copa
        mushroom: CylinderGeometry talo + SphereGeometry chapéu vermelho c/ pontos
        cloud: 3x SphereGeometry brancas agrupadas, posição elevada
    - buildGoal(scene, position): OctahedronGeometry dourada girante

[ ] T-14 — Criar world/skybox.js
    - setClearColor(renderer): azul #1B6FDE no topo via gradiente CSS no body
    - Adiciona luz ambiente (AmbientLight #FFFFFF, intensity 0.6)
    - Adiciona luz direcional (DirectionalLight #FFF5E0, intensity 1.0, posição acima-frente)
    - Configura sombras na luz direcional

[ ] T-15 — Câmera orbital em core/engine.js
    - Adiciona updateCamera(playerPosition, dt, orbitState):
        Posição alvo: playerPos + offset esférico (theta, phi, radius)
        Lerp suave: camera.position lerp para alvo (fator 8*dt)
        camera.lookAt(playerPos + Vector3(0, 0.5, 0))
    - radius: 10 unidades, clampado entre 5 e 20
    - Integrar com input.js (mouse drag → delta theta/phi)
    ✅ Critério: Cenário construído visível, câmera orbita com mouse
```

---

## MILESTONE 2 — Jogador: Mesh e Movimentação

**Objetivo:** Calopsita visível, se movendo e pulando.

```
[ ] T-20 — Criar core/input.js
    - InputManager com keydown/keyup listeners
    - Estado: { keys, justPressed, justReleased }
    - update(): reseta justPressed/justReleased após cada frame
    - Getters: isDown(key), wasPressed(key), wasReleased(key)
    - Acumulador de mouse delta (mousemove)
    - Exporta singleton inputManager

[ ] T-21 — Criar entities/player.js — Mesh da Calopsita
    - buildCalopsitaMesh(): retorna THREE.Group com sub-meshes:
        body:    SphereGeometry(0.4, 8, 8), scaleY 0.9, MeshToonMaterial laranja
        belly:   SphereGeometry(0.25, 8, 8), posição frontal-baixa, creme
        head:    SphereGeometry(0.35, 8, 8), posição acima do body, laranja
        crest:   3x ConeGeometry(0.04, 0.35) em leque, amarelo/laranja
        beak:    ConeGeometry(0.12, 0.18), rotacionado frontal, amarelo escuro
        eyeL/R:  SphereGeometry(0.07) preto + SphereGeometry(0.025) branco
        wingL/R: SphereGeometry(0.22) achatada (scaleX 0.3), laranja escuro
        legL/R:  CylinderGeometry(0.04, 0.04, 0.2) + SphereGeometry pé
    - Todas as peças posicionadas relativamente à origem do Group

[ ] T-22 — Criar entities/player.js — Lógica de movimento
    - Classe Player com:
        position, velocity (Vector3)
        onGround, coyoteTimer, jumpBufferTimer
        state: 'idle'|'running'|'jumping'|'falling'
        lives, coins, score, isInvincible, invincibleTimer
    - update(dt, inputManager, platforms):
        Lê input → calcula direção de movimento relativa à câmera
        Aplica aceleração horizontal (lerp para velocidade alvo)
        Aplica gravidade (velocity.y -= GRAVITY * dt)
        Clamp em MAX_FALL_SPEED
        Gerencia coyoteTimer e jumpBufferTimer
        SE jump pressionado E (onGround OU coyoteTimer > 0): executa pulo
        Atualiza position += velocity * dt
        Chama physics.resolvePlatforms(this, platforms)
        Atualiza mesh.position = this.position
        Gira mesh.rotation.y para a direção de movimento (lerp)
    - Constantes no topo do arquivo: GRAVITY=28, JUMP_VEL=12, SPEED=6, RUN_MULT=1.6

[ ] T-23 — Criar core/physics.js — Colisão com plataformas
    - resolvePlatforms(entity, platforms):
        Para cada plataforma, testa AABB
        Resolve eixo de menor penetração
        Se resolução em Y+: entity.onGround=true, entity.velocity.y=0
        Se resolução em Y-: entity.velocity.y=0 (bateu no teto)
    - Morte por queda: se entity.position.y < -15 → callback onFallDeath()
    ✅ Critério: Calopsita corre, pula, pousa nas plataformas, não atravessa o chão
```

---

## MILESTONE 3 — Inimigos e Colisão

**Objetivo:** Papagaios patrulhando, perseguindo e sendo derrotados.

```
[ ] T-30 — Criar entities/enemy.js — Mesh do Papagaio
    - buildParrotMesh(): retorna THREE.Group:
        body:    SphereGeometry(0.4) scaleY 0.85, MeshToonMaterial verde
        head:    SphereGeometry(0.28), verde
        beakTop: ConeGeometry(0.1, 0.2), laranja, inclinado para baixo
        beakBot: BoxGeometry(0.12, 0.06, 0.12), laranja
        wingL:   SphereGeometry(0.28) achatada scaleZ 0.3, vermelho
        wingR:   SphereGeometry(0.28) achatada scaleZ 0.3, azul
        tail:    3x CylinderGeometry(0.03, 0.01, 0.4), vermelho/azul, inclinados
        eyeL/R:  SphereGeometry(0.08) amarelo + SphereGeometry(0.04) preto

[ ] T-31 — Criar entities/enemy.js — FSM de IA
    - Classe Enemy:
        state: 'patrol'|'chase'|'attack'|'dead'
        waypointA, waypointB (Vector3)
        patrolDir: 1 | -1
        attackCooldown: 0
    - update(dt, playerPos):
        PATROL: move em direção ao waypoint ativo, troca ao chegar
                detecta jogador < 8u → transição CHASE
                edge check (Raycaster) → inverte direção
        CHASE:  move em direção ao jogador, velocidade 3.5
                edge check antes de cada passo
                jogador > 12u → volta a PATROL
        ATTACK: cooldown 1.2s, bate asas (animação)
        DEAD:   gira 360 em 0.5s, chama remove() e some da cena
    - takeDamage(): → state = 'dead', dispara bounce do jogador

[ ] T-32 — Atualizar core/physics.js — Colisão jogador × inimigo
    - resolveEnemies(player, enemies):
        Teste AABB player × enemy
        SE player.velocity.y < -1.5 E player.bottom > enemy.top - 0.3:
            enemy.takeDamage()
            player.velocity.y = STOMP_BOUNCE (= 7)
            player.score += 200
        SENÃO SE não invencível:
            player.takeDamage()

[ ] T-33 — Implementar player.takeDamage()
    - Decrementa lives
    - Ativa invencibilidade 2s (isInvincible = true, invincibleTimer = 2)
    - Efeito visual: flickering no mesh (alterna visible a cada 0.1s durante timer)
    - Se lives <= 0: GameState.phase = 'gameover'
    ✅ Critério: Papagaios patrulham, jogador pode pisar e derrotá-los ou ser atingido
```

---

## MILESTONE 4 — Itens e Power-ups

**Objetivo:** Pimentas, estrelas, penas e frutas coletáveis.

```
[ ] T-40 — Criar entities/items.js
    - buildCoinMesh():  TorusGeometry(0.2, 0.06, 8, 16), amarelo, MeshToonMaterial
    - buildStarMesh():  OctahedronGeometry(0.3), dourado, emissive leve
    - buildFeatherMesh(): 3x ConeGeometry(0.06, 0.35) em leque, branco, rotacionados
    - buildFruitMesh(): SphereGeometry(0.25) laranja com SphereGeometry(0.06) pequena verde (folha)

[ ] T-41 — Animação idle dos itens em items.js
    - update(dt): 
        coin: rotação Y += 2*dt (gira)
        star: rotação Y += 1.5*dt + escala pulsante (sine wave)
        feather: bob suave no eixo Y (sine)
        fruit: rotação Y += 0.8*dt + bob leve

[ ] T-42 — Colisão jogador × itens em physics.js
    - resolveItems(player, items):
        Teste distância esférica (raio 0.6)
        SE colide E item.active:
            item.collect() — desativa mesh, dispara efeito
            Aplica efeito ao GameState/player:
                coin    → player.coins++, score +50
                star    → player.activePowerUp='star', timer=8, score +500
                feather → player.activePowerUp='feather', timer=30, score +300
                fruit   → player.lives++, score +1000

[ ] T-43 — Efeito de coleta em items.js
    - collect():
        this.active = false
        Anima 3 micro-esferas (SphereGeometry 0.1) se dispersando (tween manual)
        Remove meshes após 0.5s
    ✅ Critério: Todos os itens coletáveis com efeitos visuais e impacto no estado
```

---

## MILESTONE 5 — HUD e UI

**Objetivo:** HUD HTML/CSS completo e funcional.

```
[ ] T-50 — Estrutura HTML do HUD em index.html
    - <div id="hud">
        <div id="hud-top-left">   ← vidas + pimentas
        <div id="hud-top-center"> ← título + fase
        <div id="hud-top-right">  ← pontos + timer
        <div id="hud-bottom">     ← power-up ativo
    - Fonte Press Start 2P para números, Nunito para textos secundários

[ ] T-51 — Estilizar HUD em style.css
    - #hud: position absolute, top 0, left 0, width 100%, padding 12px
    - Painéis com background rgba(0,0,0,0.55), border 2px solid #FFD700
    - border-radius 12px, padding 8px 16px
    - Corações: ♥ em span vermelho, transição de opacity ao perder vida
    - Timer: color #FFD700, vira #E8231A quando < 60s (classe 'urgent')
    - Pontuação: color #FFD700, font-variant-numeric: tabular-nums
    - Animação de entrada do HUD: slide-down 0.4s ease-out no load

[ ] T-52 — Criar ui/hud.js
    - init(): cacheia referências DOM
    - update(gameState, player):
        Atualiza apenas se valor mudou (dirty flags)
        Vidas: renderiza N corações ♥ vermelho + (3-N) ♥ cinza
        Coins: atualiza textContent
        Score: atualiza com padding de zeros (000000)
        Timer: atualiza, adiciona classe 'urgent' se < 60

[ ] T-53 — Criar ui/particles.js — Notificações flutuantes
    - spawnScorePopup(x, y, value): cria <div> "+NNN" na posição de tela
        Animação CSS: translateY(-60px) + fadeOut em 1s
        Remove do DOM após animação
    - spawnFlashOverlay(color): cria div fullscreen color com opacity 0.3
        Fade-out em 0.4s, remove do DOM
    - spawnCheckpointBanner(): "CHECKPOINT!" em arco dourado, 2s visível
    - converter posição 3D para 2D tela: project() da câmera

[ ] T-54 — Tela de título em ui/screens.js
    - showTitle():
        <div id="screen-title"> com z-index 100
        Logo "CALOPSITA LAND" em CSS text com sombra múltipla dourada
            text-shadow: 0 0 10px #FFD700, 3px 3px 0 #FF8C00, 6px 6px 0 #1A1A2E
        Animação bounce na logo: @keyframes bounce (translateY -8px, ease-in-out)
        Botão JOGAR: border-radius 24px, bg #1B6FDE, border 3px solid #FFD700
            hover: scale(1.05) + brightness(1.2)
        Background: gradient animado body (#0D47A1 → #1B5E20), @keyframes gradShift
        Partículas de estrelas: 20x <div class="star-particle"> posicionadas aleatoriamente
            CSS: animation float-up 3-6s infinito com delays variados

[ ] T-55 — Menu de pausa em ui/screens.js
    - showPause() / hidePause():
        Overlay <div id="screen-pause"> com backdrop-filter blur(4px)
        Painel central: bg #1A1A2E, border 3px solid #FFD700, border-radius 20px
        Animação: slide-down 0.2s (transform translateY(-30px → 0))
        Opções: Continuar | Reiniciar | Menu Principal
        Tecla Esc → toggle pausa → parar/retomar game loop

[ ] T-56 — Tela de Game Over em ui/screens.js
    - showGameOver(score):
        "GAME OVER" em pixel font, cor vermelho, sombra preta
        Animação: scale 0 → 1.1 → 1.0 em 0.5s
        Score final exibido
        Botão "JOGAR DE NOVO" + "MENU"
    ✅ Critério: HUD atualiza em tempo real, telas de título/pausa/gameover completas
```

---

## MILESTONE 6 — Animações e Polish

**Objetivo:** Personagens animados, feedback visual rico.

```
[ ] T-60 — Animação idle da Calopsita em player.js
    - No update(): aplica sine wave ao mesh.position.y (amplitude 0.05, freq 2Hz)
    - Quando state='running': alterna rotação das asas (wingL.rotation.z e wingR)
    - Quando state='jumping': mesh.scale.y = lerp(atual, 1.1, 8*dt)
    - Quando state='falling': mesh.scale.y = lerp(atual, 0.9, 8*dt)
    - Quando onGround: mesh.scale.y = lerp(atual, 1.0, 12*dt) (squash landing)

[ ] T-61 — Animação do Papagaio em enemy.js
    - PATROL/CHASE: asas batem (rotação alternada, freq 3Hz, amplitude 0.4 rad)
    - ATTACK: asas se abrem completamente (rotation.z = ±1.2 rad) e fecham
    - DEAD: rotação Z 0 → 2*PI em 0.5s, opacity 1 → 0

[ ] T-62 — Efeito de invencibilidade no player.js
    - Enquanto isInvincible: toggle mesh.visible a cada 0.08s
    - Usa acumulador interno flickerTimer

[ ] T-63 — Plataformas móveis em world/builder.js + physics.js
    - Tipo 'moving' no level.js: { ...platform, movingAxis:'x', range:3, speed:1.5 }
    - builder.js: registra plataformas móveis em array separado
    - update() em world/builder.js: move posição da plataforma via sine
    - physics.js: transfere velocidade horizontal da plataforma ao jogador se onGround
    ✅ Critério: Personagens animados, plataformas se movem, feedback visual completo
```

---

## MILESTONE 7 — Checkpoints e Progressão

**Objetivo:** Sistema de checkpoint, vitória e fluxo completo do jogo.

```
[ ] T-70 — Checkpoints em builder.js
    - buildCheckpoint(pos): TorusGeometry(0.6, 0.1, 8, 24) vertical
        Inativo: MeshToonMaterial cinza #888888
        Ativo: MeshToonMaterial dourado #FFD700 + rotação Y contínua
    - physics.resolveCheckpoints(player, checkpoints):
        Colisão esférica (raio 1.2)
        SE inativo: ativa, salva GameState.checkpointPos, dispara banner

[ ] T-71 — Goal Star em builder.js
    - Grande OctahedronGeometry dourada girante no fim da fase
    - Colisão → GameState.phase = 'victory'
    - Tela de vitória: score + estrelas + botão próxima fase (v1.0 → mesmo level)

[ ] T-72 — Respawn em player.js
    - respawn():
        position = GameState.checkpointPos ?? LEVEL_1_1.playerStart
        velocity = Vector3(0,0,0)
        state = 'idle'
        isInvincible = true, timer = 2s
        Fade-in suave: overlay preto → transparente em 0.5s

[ ] T-73 — Timer da fase em main.js
    - GameState.timeLeft -= dt a cada frame quando phase='playing'
    - Atualiza hud.js
    - Ao chegar em 0: player.takeDamage() em loop até lives=0
    ✅ Critério: Fluxo completo jogável — início, jogo, checkpoint, vitória e derrota
```

---

## MILESTONE 8 — Debug e Otimização Final

**Objetivo:** Ferramentas de debug e estabilização.

```
[ ] T-80 — Criar core/debug.js
    - init(scene, gameState):
        SE !gameState.debugMode: retorna sem fazer nada
    - addCollisionBoxes(entities[]):
        BoxHelper verde para jogador, vermelho para inimigos, azul para itens
    - addEnemyLabels(enemies[]):
        Cria <div> DOM para cada inimigo
        updateLabels(): projeta posição 3D → 2D e move divs
    - showFPS():
        Cria <div id="debug-fps"> no canto superior direito
        Atualiza a cada 30 frames com média de dt

[ ] T-81 — Revisão de performance
    - Verificar que nenhuma geometria/material é criado dentro do game loop
    - Consolidar meshes estáticos com mergeGeometries se >50 objetos
    - Verificar dispose() em entidades removidas (inimigos mortos, itens coletados)

[ ] T-82 — Testes manuais do golden path
    - Abrir com ?debug=true e verificar collision boxes alinhadas
    - Percorrer fase 1-1 do início ao fim sem bugs
    - Testar: coyote time, jump buffer, stomp, power-ups, plataformas móveis
    - Testar: Game Over → Restart → Jogar novamente (sem state residual)
    - Testar redimensionamento de janela

[ ] T-83 — Polish final da UI
    - Verificar fontes carregadas antes do start (FontFace.ready)
    - Cursor: custom cursor estilo Nintendo (pointer personalizado via CSS)
    - Favicon: emoji 🦜 como favicon SVG
    - Meta tags: viewport, theme-color, og:title
    ✅ Critério: Jogo estável, debug útil, sem memory leaks óbvios
```

---

## Ordem de Execução Resumida

```
M0 (Bootstrap) → M1 (Mundo + Câmera) → M2 (Jogador) → M3 (Inimigos)
     → M4 (Itens) → M5 (HUD/UI) → M6 (Animações) → M7 (Progressão)
          → M8 (Debug + Polish)
```

**Dependências críticas:**
- M2 depende de M0 e M1
- M3 depende de M2 (precisa da posição do jogador)
- M5 pode ser desenvolvido em paralelo com M3-M4
- M6-M8 são independentes entre si, executáveis em paralelo

---

## Critério de Aceite Final

O jogo está pronto para entrega quando:
- [ ] Abre no Chrome/Firefox sem erros no console (exceto os de debug)
- [ ] Personagem se move, pula e colide corretamente em 60 FPS
- [ ] Inimigos têm IA funcional (patrol → chase → attack → dead)
- [ ] Todos os itens coletáveis funcionam com efeitos visuais
- [ ] HUD atualiza em tempo real e é legível
- [ ] Fluxo completo: Título → Jogo → Vitória/Derrota → Reinício
- [ ] `?debug=true` ativa todas as ferramentas de debug sem erros

---

*Fim do tasks.md — aguardando aprovação para iniciar Fase 3 (Implementação).*
*Para iniciar a implementação, responda: "Execute as tarefas"*
