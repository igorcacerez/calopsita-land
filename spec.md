# Spec — Calopsita Land 🌈
**Versão:** 1.0 | **Data:** 2026-05-28  
**Metodologia:** Spec-Driven Development (Fase 1 de 3)

---

## 1. Visão Geral do Jogo

| Campo | Valor |
|---|---|
| Título | **Calopsita Land** |
| Gênero | Plataforma 3D (estilo Super Mario 64 / Odyssey simplificado) |
| Plataforma | Navegador (client-side, sem servidor) |
| Engine | Three.js (WebGL) + HTML/CSS overlay para UI |
| Resolução alvo | 1280×720 (responsivo) |
| Perspectiva | Câmera 3ª pessoa, órbita suave atrás do personagem |

---

## 2. Paleta de Cores — Estilo Nintendo

A paleta é inspirada nos jogos de plataforma clássicos da Nintendo (Mario 64, Yoshi's Island), com cores saturadas e vibrantes.

### 2.1 Cores Primárias do Jogo

| Token | Hex | Uso |
|---|---|---|
| `--nintendo-red` | `#E8231A` | Bordas de UI, vidas, alertas |
| `--nintendo-yellow` | `#FFD700` | Moedas, estrelas, highlights |
| `--nintendo-blue` | `#1B6FDE` | Céu, água, plataformas de gelo |
| `--nintendo-green` | `#3DAE2B` | Chão, grama, plataformas base |
| `--nintendo-orange` | `#FF8C00` | Calopsita (corpo principal) |
| `--nintendo-cream` | `#FFFACD` | Rosto da Calopsita, detalhes claros |
| `--nintendo-purple` | `#7B2FBE` | Plataformas especiais, power-ups |
| `--nintendo-white` | `#F5F5F5` | Textos, contornos de UI |
| `--nintendo-dark` | `#1A1A2E` | Sombra de UI, fundo de menus |

### 2.2 Cores da UI / HUD

| Token | Hex | Uso |
|---|---|---|
| `--hud-bg` | `rgba(0,0,0,0.55)` | Fundo dos painéis do HUD |
| `--hud-border` | `#FFD700` | Bordas douradas do HUD |
| `--hud-text` | `#FFFFFF` | Texto padrão do HUD |
| `--hud-accent` | `#FF6B35` | Pontuação, valores em destaque |
| `--menu-gradient-top` | `#0D47A1` | Topo do gradient do menu principal |
| `--menu-gradient-bot` | `#1B5E20` | Base do gradient do menu principal |

### 2.3 Cores dos Personagens (Three.js Materials)

| Personagem | Parte | Cor Hex |
|---|---|---|
| Calopsita | Corpo | `#FF8C00` (laranja) |
| Calopsita | Barriga | `#FFFACD` (creme) |
| Calopsita | Bico | `#FFB300` (amarelo escuro) |
| Calopsita | Olhos | `#1A1A2E` (preto) / `#FFFFFF` (brilho) |
| Calopsita | Topete | `#FFD700` (amarelo) + `#FF6B35` (ponta) |
| Calopsita | Patas | `#FF8C00` (laranja, tom mais escuro) |
| Papagaio | Corpo | `#2E7D32` (verde escuro) |
| Papagaio | Asa esq. | `#FF0000` (vermelho) |
| Papagaio | Asa dir. | `#1565C0` (azul) |
| Papagaio | Bico | `#FF8F00` (laranja) |
| Papagaio | Olhos | `#FFEB3B` (amarelo) com pupila `#1A1A2E` |

---

## 3. Personagens

### 3.1 Calopsita (Jogador)

**Construção visual (Three.js primitivas):**
- **Corpo:** `SphereGeometry` achatada (scaleY 0.9) — laranja
- **Barriga:** `SphereGeometry` menor, frontal — creme
- **Cabeça:** `SphereGeometry` — laranja, levemente maior que o corpo
- **Topete:** 3× `ConeGeometry` finos, agrupados em leque, inclinados para frente — amarelo/laranja
- **Bico:** `ConeGeometry` curto e largo — amarelo escuro, rotacionado para frente
- **Olhos:** 2× `SphereGeometry` pequenos + 2× micro-esferas brancas de reflexo
- **Asas:** 2× `SphereGeometry` achatada (scaleX 0.3, scaleY 0.6) — laranja mais escuro
- **Patas:** 2× `CylinderGeometry` curtos + `SphereGeometry` para os pés

**Estados de animação (via escala/rotação, sem Skeleton):**
| Estado | Animação |
|---|---|
| Idle | Bob suave (sine wave no eixo Y, amplitude 0.05) |
| Correndo | Asas batem (rotação alternada das asas) |
| Pulando | Corpo estica no eixo Y (+10%) |
| Tombando | Corpo achata no eixo Y (-10%) |
| Dançando (vitória) | Rotação Y + bob acelerado |

### 3.2 Papagaio (Inimigo)

**Construção visual (Three.js primitivas):**
- **Corpo:** `SphereGeometry` levemente achatada — verde
- **Cabeça:** `SphereGeometry` menor — verde
- **Bico superior:** `ConeGeometry` curvado (escala) — laranja
- **Bico inferior:** `BoxGeometry` pequeno — laranja
- **Asas:** 2× `SphereGeometry` achatada com cores distintas (vermelho / azul)
- **Cauda:** 3× `CylinderGeometry` finos e longos, em ângulo — vermelho e azul
- **Olhos:** 2× `SphereGeometry` amarelo + 2× micro-esferas pretas

---

## 4. Controles

### 4.1 Teclado (Desktop)

| Tecla | Ação |
|---|---|
| `W` / `↑` | Mover para frente |
| `S` / `↓` | Mover para trás |
| `A` / `←` | Mover para esquerda |
| `D` / `→` | Mover para direita |
| `Espaço` | Pular (pressão única = pulo simples) |
| `Espaço` (duplo) | Pulo duplo (se coletou power-up) |
| `Shift` | Correr (multiplicador de velocidade ×1.6) |
| `Mouse (arrastar)` | Orbitar câmera ao redor do personagem |
| `Scroll` | Zoom da câmera (min 5u, max 20u) |
| `Esc` | Pausar jogo / Abrir menu de pausa |

### 4.2 Mobile (futuro — fora do escopo v1.0)
D-pad virtual + botão de pulo overlay HTML.

---

## 5. Física do Pulo

```
FÍSICA — PARÂMETROS BASE
─────────────────────────────────────────
gravity:          -28 unidades/s²
jumpVelocity:     +12 unidades/s
maxFallSpeed:     -25 unidades/s  (terminal velocity)
coyoteTime:       100ms  (pulo permitido 100ms após sair da borda)
jumpBuffer:       120ms  (input de pulo aceito 120ms antes de tocar o chão)
doubleJumpVel:    +9 unidades/s   (power-up desbloqueado)
─────────────────────────────────────────
```

**Regras:**
1. O pulo simples só é ativado se `onGround === true` OU dentro da janela `coyoteTime`.
2. O `jumpBuffer` garante que pressionar Espaço levemente antes de pousar execute o pulo ao tocar o chão.
3. Ao pousar, a velocidade Y é zerada instantaneamente (sem bounce).
4. Inclinações (`slopeAngle > 45°`) impedem o pulo e deslizam o jogador.
5. Plataformas móveis transferem velocidade horizontal ao jogador enquanto ele estiver sobre elas.

---

## 6. Mecânicas de Jogo

### 6.1 Coleta de Itens

| Item | Visual (Three.js) | Efeito |
|---|---|---|
| **Pimenta** (moeda) | `TorusGeometry` amarelo girando no eixo Y | +1 pimenta ao contador (máx 100 → +1 vida) |
| **Estrela** | `OctahedronGeometry` dourado pulsante | Invencibilidade por 8s + velocidade ×1.3 |
| **Pena** | `ConeGeometry` branca fina | Desbloqueia pulo duplo por 30s |
| **Fruta (manga)** | `SphereGeometry` laranja/amarela | +1 vida extra |

**Spawn:** Itens aparecem em posições fixas definidas no level data. Após coleta, some com efeito de partículas (3× `SphereGeometry` miniaturas se dispersando).

### 6.2 Sistema de Colisão (AABB simplificado)

- Jogador: caixa de colisão `(0.8w × 1.2h × 0.8d)` centrada no mesh
- Inimigo: caixa de colisão `(0.9w × 0.9h × 0.9d)`
- Itens: esfera de colisão `(raio 0.6)`
- Plataformas: `BoxGeometry` com colisão exata

**Lógica de impacto jogador × inimigo:**
```
SE jogador.velocityY < -1.5 E jogador.position.y > inimigo.position.y + 0.4:
  → inimigo é derrotado (bounce + pontos)
  → jogador recebe velocidade Y = +7 (mini-pulo de recompensa)
SENÃO:
  → jogador perde 1 vida
  → invencibilidade temporária de 2s (flickering visual)
```

### 6.3 Sistema de Vidas e Game Over

- Vidas iniciais: **3**
- Morte por queda: `position.y < -15`
- Morte por inimigo: colisão sem invencibilidade ativa
- Ao perder vida: fade-out rápido → respawn no último checkpoint
- Game Over: tela própria com animação, opção de reiniciar

### 6.4 Progresso e Checkpoints

- Checkpoints visuais: `TorusGeometry` vertical, cor inativa cinza → ativa dourada ao tocar
- Ao ativar: salva `position` do jogador e estado dos inimigos/itens

---

## 7. Comportamento dos Inimigos (Papagaios)

### 7.1 Máquina de Estados

```
[PATROL] ──(vê jogador a < 8u)──▶ [CHASE]
   ▲                                  │
   └──(jogador sai a > 12u)──────────┘
   
[CHASE] ──(encostar no jogador)──▶ [ATTACK]
[ATTACK] ──(cooldown 1.2s)──────▶ [CHASE]
[CHASE/PATROL] ──(derrotado)────▶ [DEAD]
```

### 7.2 Parâmetros por Estado

| Estado | Velocidade | Descrição |
|---|---|---|
| `PATROL` | 1.5 u/s | Caminha entre dois waypoints (A↔B), distância 4u |
| `CHASE` | 3.5 u/s | Persegue jogador, evita cair de plataformas (edge check) |
| `ATTACK` | 0 | Fica parado, bate as asas (animação visual) |
| `DEAD` | 0 | Gira 360° no eixo Z, desaparece em 0.5s |

### 7.3 Edge Detection
O inimigo lança um `Raycaster` 0.5u à frente e 1u abaixo. Se não detectar plataforma, para e inverte direção.

---

## 8. Cenário / Level Design (Fase 1)

**Tema:** Floresta Tropical Colorida

### 8.1 Elementos do Cenário (Three.js primitivas)

| Elemento | Primitiva | Cor / Textura |
|---|---|---|
| Plataforma base (chão) | `BoxGeometry` larga e plana | Verde `#3DAE2B`, padrão de grama procedural |
| Plataformas flutuantes | `BoxGeometry` | Verde/marrom com borda destacada |
| Árvores | `CylinderGeometry` (tronco) + `SphereGeometry` (copa) | Marrom + verde vivo |
| Cogumelos | `CylinderGeometry` (talo) + `SphereGeometry` (chapéu) | Branco + vermelho com pontos |
| Moitas | 3× `SphereGeometry` agrupadas | Verde escuro |
| Flores | `SphereGeometry` pequena (centro) + 6× pétalas `EllipsoidGeometry` | Amarelo/rosa |
| Nuvens | 3–4× `SphereGeometry` agrupadas | Branco levemente acinzentado |
| Fundo (Skybox) | `Sky` shader ou gradient no background CSS | Azul → lilás (gradiente) |
| Água / Lava | `PlaneGeometry` com ShaderMaterial animado | Azul translúcido / Laranja |

### 8.2 Layout da Fase 1 (mapa conceitual)

```
[INÍCIO]  plataforma larga
    ↓
 pimenta × 3   [plataforma média]   papagaio-patrol
                       ↓
              [plataforma flutuante pequena]
                       ↓
           estrela ★  [plataforma longa com papagaio-chase]
                       ↓
              [checkpoint 1] 🔵
                       ↓
          pena 🪶  [série de plataformas saltitantes]
                       ↓
              fruta 🥭  [plataforma final — GOAL STAR]
                       ↓
                    [FIM DA FASE]
```

---

## 9. HUD (Heads-Up Display)

O HUD é implementado **100% em HTML/CSS** sobreposto ao canvas Three.js via `position: absolute`.

### 9.1 Elementos do HUD

```
┌─────────────────────────────────────────────────────────┐
│ [♥ ♥ ♥]  VIDAS          CALOPSITA LAND     PONTOS: 0000│
│ [🌶 ×00]  PIMENTAS       FASE: 1-1          TEMPO: 300  │
└─────────────────────────────────────────────────────────┘
```

| Componente | Posição | Estilo CSS |
|---|---|---|
| Vidas (corações) | Top-left | Ícones SVG vermelhos, `font-size: 1.8rem` |
| Contador de pimentas | Top-left (abaixo das vidas) | Emoji 🌶 + número, fonte pixel |
| Título do jogo | Top-center | Fonte retro, texto com sombra dourada |
| Indicador de fase | Top-center (abaixo) | Menor, cor branca |
| Pontuação | Top-right | Fonte monospace, cor amarela `#FFD700` |
| Timer | Top-right (abaixo) | Conta regressiva, fica vermelho em < 60s |
| Power-up ativo | Bottom-center | Badge animado com tempo restante |
| Barra de status | Bottom-left | Aparece apenas com power-up de vida ativo |

### 9.2 Notificações e Feedback Visual

- **+Pontos:** Texto flutuante `+100` em amarelo surge e sobe, fade-out em 1s
- **Vida perdida:** Flash vermelho na tela toda (overlay `rgba(255,0,0,0.3)`)
- **Invencibilidade:** Personagem faz flickering (alterna opacity 1.0 ↔ 0.4 a 10fps)
- **Item coletado:** Anel de partículas + som visual (animação CSS `scale` pulsante)
- **Checkpoint:** Texto "CHECKPOINT!" em arco dourado na tela por 2s
- **Game Over:** Tela escurece, texto "GAME OVER" em pixel font, animação de entrada

---

## 10. Telas e Fluxo de UI

```
[Tela de Título]
    ↓ (pressionar qualquer tecla)
[Tela de Seleção de Fase] — v1.0 tem apenas Fase 1-1
    ↓ (Enter / Clique)
[Fade-in → Jogo em execução]
    ↓ (Esc)
[Menu de Pausa]
    → Continuar | Reiniciar Fase | Voltar ao Menu
    ↓ (vitória / derrota)
[Tela de Resultado] — pontuação final, estrelas coletadas
    → Jogar de Novo | Menu Principal
```

### 10.1 Tela de Título

- Background: gradient azul–verde animado (CSS `@keyframes`)
- Logo "CALOPSITA LAND": texto CSS com sombra múltipla dourada, bounce suave
- Calopsita animada em loop (canvas ou CSS sprite)
- Botão "JOGAR" e "COMO JOGAR": estilo Nintendo (bordas arredondadas, fundo azul escuro, texto branco bold)
- Partículas/estrelas caindo ao fundo (CSS puro ou Three.js overlay)

### 10.2 Menu de Pausa

- Overlay semi-transparente escuro sobre o canvas
- Painel central com borda dourada arredondada
- Opções: Continuar | Reiniciar | Menu Principal
- Transição: slide-down em 0.2s (`transform: translateY`)

---

## 11. Áudio (Placeholder — sem áudio real na v1.0)

O sistema de áudio será arquitetado mas silencioso. Hooks preparados para:
- `SFX_JUMP`, `SFX_COIN`, `SFX_HIT`, `SFX_DEATH`, `BGM_STAGE1`

---

## 12. Sistema de Debug

```javascript
// Ativo quando ?debug=true na URL
DEBUG_MODE = {
  showCollisionBoxes: true,   // wireframe das AABBs
  showEnemyStateLabel: true,  // label de estado acima dos inimigos
  showFPS: true,              // contador de FPS no HUD
  logPhysics: false,          // log de velocidade/posição no console
  logEnemyAI: false,          // log de transições de estado
}
```

- **Collision boxes:** Wireframe verde (jogador), vermelho (inimigos), azul (itens)
- **FPS counter:** Badge no canto superior direito do HUD
- **Console logs:** Prefixo `[CALOPSITA]` para fácil filtragem no DevTools

---

## 13. Requisitos Técnicos Não-Funcionais

| Requisito | Meta |
|---|---|
| FPS alvo | 60 FPS estáveis em hardware médio |
| Tamanho do bundle | < 2 MB (Three.js CDN + assets procedurais) |
| Compatibilidade | Chrome 90+, Firefox 88+, Edge 90+ (WebGL 1.0+) |
| Carregamento | < 3s em conexão média (assets gerados no cliente) |
| Acessibilidade | Contraste mínimo WCAG AA nos textos do HUD |
| Responsividade | Canvas redimensionável via `window.resize` listener |

---

## 14. Fora do Escopo — v1.0

- Múltiplas fases (apenas 1-1)
- Controles mobile/touch
- Áudio real
- Salvamento de progresso (localStorage)
- Multiplayer
- Modelos 3D importados (.glb/.fbx)
- Física avançada (ragdoll, destruição de cenário)

---

*Fim do spec.md — aguardando aprovação para prosseguir à Fase 2 (plan.md + tasks.md).*
