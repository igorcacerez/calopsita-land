# Plan — Calopsita Land
**Versão:** 1.0 | **Data:** 2026-05-28  
**Metodologia:** Spec-Driven Development (Fase 2 de 3)

---

## 1. Estrutura de Arquivos

```
joguinho/
├── index.html          ← Shell HTML, HUD overlay, telas de UI
├── style.css           ← Todos os estilos UI/HUD (sem tocar no canvas)
├── main.js             ← Entry point: bootstrap, game loop, orquestração
│
├── core/
│   ├── engine.js       ← Three.js setup (Scene, Camera, Renderer, Lights)
│   ├── physics.js      ← Gravidade, velocidade, colisão AABB, raycasting
│   ├── input.js        ← Teclado, mouse (câmera orbital), estado de teclas
│   └── debug.js        ← Wireframes, labels, FPS counter
│
├── entities/
│   ├── player.js       ← Malha da Calopsita, movimento, estados, animações
│   ├── enemy.js        ← Malha do Papagaio, máquina de estados de IA
│   └── items.js        ← Pimenta, Estrela, Pena, Fruta — spawn e coleta
│
├── world/
│   ├── level.js        ← Dados da fase 1 (posições de plataformas, waypoints)
│   ├── builder.js      ← Constrói a cena a partir dos dados do level
│   └── skybox.js       ← Fundo do céu (gradiente / shader simples)
│
├── ui/
│   ├── hud.js          ← Atualiza elementos HTML do HUD (vidas, pontos, timer)
│   ├── screens.js      ← Gerencia telas: título, pausa, game over, vitória
│   └── particles.js    ← Partículas CSS/DOM flutuantes (+pontos, item coletado)
│
└── utils/
    ├── math.js         ← AABB, helpers de vetor, lerp
    └── logger.js       ← Wrapper de console.log com prefixo [CALOPSITA]
```

**Regra de ouro:** `index.html` e `style.css` nunca importam Three.js diretamente. Three.js vive exclusivamente nos módulos `core/` e `entities/`. A UI HTML/CSS nunca acessa a cena 3D diretamente — ela lê apenas o estado do `GameState`.

---

## 2. Arquitetura — Camadas e Responsabilidades

```
┌─────────────────────────────────────────────────────────┐
│                      index.html                         │
│  ┌─────────────────┐      ┌──────────────────────────┐  │
│  │   HUD Overlay   │      │     Telas de UI          │  │
│  │   (HTML/CSS)    │      │  (título, pausa, result) │  │
│  └────────┬────────┘      └────────────┬─────────────┘  │
│           │ lê GameState               │ chama screens.js│
│  ─────────┼────────────────────────────┼──────────────── │
│           │         main.js            │                 │
│           │    (Game Loop / State)     │                 │
│  ─────────┼────────────────────────────┼──────────────── │
│    ┌──────▼──────┐  ┌──────────────┐  ┌──────────────┐  │
│    │  physics.js │  │  input.js    │  │   hud.js     │  │
│    │  (puro JS)  │  │  (eventos)   │  │  (DOM only)  │  │
│    └──────┬──────┘  └──────┬───────┘  └──────────────┘  │
│           │                │                             │
│    ┌──────▼────────────────▼──────┐                      │
│    │         engine.js            │                      │
│    │  Three.js Scene/Camera/      │                      │
│    │  Renderer / Lights           │                      │
│    └──────────────────────────────┘                      │
│              ▲           ▲                               │
│    ┌─────────┘           └───────────┐                   │
│  ┌─▼──────────┐      ┌──────────────▼──┐                 │
│  │  entities/ │      │    world/        │                 │
│  │ player.js  │      │  builder.js      │                 │
│  │ enemy.js   │      │  level.js        │                 │
│  │ items.js   │      │  skybox.js       │                 │
│  └────────────┘      └─────────────────┘                 │
└─────────────────────────────────────────────────────────┘
```

---

## 3. Game Loop — Fluxo de Execução

```javascript
// Executado a cada frame via requestAnimationFrame
function gameLoop(timestamp) {
  const dt = clamp(timestamp - lastTime, 0, 50) / 1000  // segundos, max 50ms

  input.update()          // 1. captura estado das teclas neste frame
  player.update(dt)       // 2. lógica do jogador (movimento + física)
  enemies.forEach(e =>    // 3. IA dos inimigos
    e.update(dt, player))
  items.forEach(i =>      // 4. animação dos itens
    i.update(dt))
  physics.resolveAll(dt)  // 5. colisões (plataformas, inimigos, itens)
  camera.follow(player)   // 6. câmera orbital suave (lerp)
  hud.update(gameState)   // 7. sincroniza DOM com estado do jogo
  renderer.render(scene, camera)  // 8. renderiza frame
  
  lastTime = timestamp
  requestAnimationFrame(gameLoop)
}
```

**Frequência fixa de física:** A física usa `dt` real (delta time) para ser frame-rate independent. Não há fixed timestep na v1.0.

---

## 4. Módulo: `core/physics.js`

**Responsabilidades:**
- Aplicar gravidade ao `player.velocity.y` a cada frame
- Detectar colisão AABB jogador × plataformas → corrigir posição e zerar velocidade
- Detectar colisão esfera jogador × inimigos → chamar callback
- Detectar colisão esfera jogador × itens → chamar callback de coleta
- Fornecer `Raycaster` para edge detection dos inimigos

**Estrutura de dados interna:**
```javascript
// AABB box — calculado a partir do mesh.position
{
  minX, maxX,   // posição.x ± halfWidth
  minY, maxY,   // posição.y ± halfHeight
  minZ, maxZ    // posição.z ± halfDepth
}
```

**Algoritmo de resolução plataforma:**
```
Para cada plataforma no nível:
  SE AABB do jogador intersecta AABB da plataforma:
    Calcular penetração em X, Y, Z
    Resolver no eixo de menor penetração
    SE resolução foi em Y positivo → onGround = true, velocityY = 0
```

---

## 5. Módulo: `entities/player.js`

**Estado interno do jogador:**
```javascript
{
  position: Vector3,
  velocity: Vector3,
  onGround: Boolean,
  lives: 3,
  coins: 0,
  score: 0,
  isInvincible: Boolean,
  invincibleTimer: 0,
  coyoteTimer: 0,
  jumpBufferTimer: 0,
  activePowerUp: null,    // 'star' | 'feather' | null
  powerUpTimer: 0,
  state: 'idle'           // 'idle' | 'running' | 'jumping' | 'falling' | 'dead'
}
```

**Separação mesh × lógica:**
- `player.mesh` → `Group` Three.js com todas as sub-malhas
- `player.update(dt)` → modifica apenas `position` e `velocity`, aplica ao `mesh.position`
- Animações são lidas do `state` e aplicadas via lerp nas escalas/rotações das sub-malhas

---

## 6. Módulo: `entities/enemy.js`

**Classe `Enemy` instanciável** (um Papagaio = uma instância):

```javascript
class Enemy {
  constructor(position, waypointA, waypointB)
  update(dt, playerPosition)   // roda a FSM
  takeDamage()                 // transição para DEAD
  
  // privado
  _patrol(dt)
  _chase(dt, playerPos)
  _attack(dt)
  _die()
  _edgeCheck()   // Raycaster à frente e abaixo
}
```

---

## 7. Módulo: `core/input.js`

**Padrão "pressed this frame" vs "held":**
```javascript
// Evita que segurar Espaço execute vários pulos
{
  keys: {},           // tecla → true/false (held)
  justPressed: {},    // tecla → true apenas no frame em que foi pressionada
  justReleased: {},   // tecla → true apenas no frame em que foi solta
}
// update(): move justPressed para estado anterior, processa eventos enfileirados
```

**Câmera orbital:**
- `mousedown` → seta flag de orbiting
- `mousemove` → acumula delta X/Y
- `mouseup` → limpa flag
- `input.update()` aplica os deltas acumulados ao ângulo da câmera com lerp suave

---

## 8. Módulo: `ui/hud.js`

**Filosofia:** Zero Three.js. Apenas DOM manipulation.

```javascript
// Referências cacheadas no init() — evita querySelector a cada frame
const els = {
  lives: document.getElementById('hud-lives'),
  coins: document.getElementById('hud-coins'),
  score: document.getElementById('hud-score'),
  timer: document.getElementById('hud-timer'),
  powerup: document.getElementById('hud-powerup'),
}

// Atualizado via hud.update(gameState)
// Só escreve no DOM se o valor mudou (dirty flag)
```

---

## 9. Módulo: `world/level.js`

**Formato de dados da fase** (objeto JS puro, sem JSON externo):

```javascript
export const LEVEL_1_1 = {
  name: "Floresta Tropical",
  playerStart: { x: 0, y: 2, z: 0 },
  timeLimit: 300,
  
  platforms: [
    { x: 0,  y: 0,  z: 0,  w: 10, h: 0.5, d: 10, type: 'ground' },
    { x: 8,  y: 2,  z: 0,  w: 4,  h: 0.5, d: 4,  type: 'float'  },
    // ...
  ],
  
  enemies: [
    { x: 6, y: 2.5, z: 0, waypointOffset: 2 },
    // ...
  ],
  
  items: [
    { x: 2, y: 1.5, z: 0, type: 'coin'  },
    { x: 5, y: 3,   z: 0, type: 'star'  },
    // ...
  ],
  
  checkpoints: [
    { x: 12, y: 1, z: 0 }
  ],
  
  decorations: [
    { type: 'tree',     x: -3, y: 0, z: -4 },
    { type: 'mushroom', x:  4, y: 0, z: -3 },
    // ...
  ]
}
```

---

## 10. GameState — Objeto Central Compartilhado

```javascript
// Único objeto mutável compartilhado entre módulos
// Módulos leem GameState; só main.js o escreve diretamente
export const GameState = {
  phase: 'title',      // 'title' | 'playing' | 'paused' | 'gameover' | 'victory'
  score: 0,
  lives: 3,
  coins: 0,
  timeLeft: 300,
  checkpointPos: null,
  debugMode: false,
}
```

---

## 11. Tecnologias e Dependências

| Dependência | Versão | Como incluída |
|---|---|---|
| **Three.js** | r165 | CDN `<script type="importmap">` |
| **CSS Custom Properties** | — | Nativo, sem preprocessador |
| **ES Modules** | — | `<script type="module">` nativo |
| **Font: Press Start 2P** | — | Google Fonts CDN (pixel font) |
| **Font: Nunito** | — | Google Fonts CDN (UI text) |

**Zero build step.** O jogo abre direto do `index.html` no navegador (ou com `npx serve .` para evitar CORS de ES modules).

---

## 12. Convenções de Código

| Convenção | Regra |
|---|---|
| Módulos | ESM (`import/export`), sem CommonJS |
| Nomeação | camelCase para variáveis/funções, PascalCase para classes |
| Constantes | UPPER_SNAKE_CASE |
| Geometrias | Criadas uma vez no `init()`, nunca dentro do `update()` |
| Materials | `MeshToonMaterial` como padrão (estilo cartoon flat-shading) |
| Luzes | 1× `AmbientLight` + 1× `DirectionalLight` (sombras simples) |
| Sombras | `castShadow` / `receiveShadow` apenas nas malhas principais |
| Dispose | Geometrias e materials descartados ao destruir entidade |

---

## 13. Estratégia de Debug

```javascript
// Ativado via URL: http://localhost/?debug=true
// Verificado em main.js no boot
if (new URLSearchParams(location.search).get('debug') === 'true') {
  GameState.debugMode = true
}
```

- `debug.js` adiciona `BoxHelper` (wireframe) a cada entidade se `debugMode === true`
- Labels de estado dos inimigos: `CSS2DRenderer` do Three.js ou `<div>` DOM posicionado via `project()` da câmera
- FPS: calculado no game loop, exibido em `<div id="debug-fps">`

---

*Fim do plan.md — aguardando aprovação junto com tasks.md para prosseguir à Fase 3.*
