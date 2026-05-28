# 🦜 Calopsita Land

> Um jogo de plataforma 3D rodando direto no navegador — sem instalação, sem servidor, sem frescura.

**Calopsita Land** é um jogo de plataforma 3D estilo Nintendo (Super Mario 64) desenvolvido com **Three.js** puro. O personagem principal é uma **Calopsita** fofa que precisa atravessar plataformas flutuantes, desviar (ou pisar) em **Papagaios** inimigos, coletar pimentas e chegar à estrela dourada do fim da fase.

Todos os assets — personagens, inimigos, plataformas, itens e decorações — são construídos com **primitivas 3D do Three.js** (esferas, cones, cilindros), sem nenhum modelo externo importado.

---

## 📸 Screenshots

### Tela de Título
![Tela de Título](screen-title.png)

### Gameplay — Fase 1-1: Floresta Tropical
![Gameplay](screen-game.png)

### Movimento e Câmera Orbital
![Movimento](screen-moving.png)

### Menu de Pausa
![Pausa](screen-pause.png)

---

## 🎮 Como Jogar

| Tecla | Ação |
|---|---|
| `W` `A` `S` `D` ou `↑ ↓ ← →` | Mover a Calopsita |
| `Espaço` | Pular |
| `Shift` | Correr (velocidade ×1.6) |
| `Mouse (arrastar)` | Orbitar a câmera |
| `Scroll` | Zoom da câmera |
| `Esc` | Pausar / Retomar |

### Itens coletáveis

| Item | Efeito |
|---|---|
| 🌶 **Pimenta** | +1 pimenta (100 = vida extra) |
| ⭐ **Estrela** | Invencibilidade por 8 segundos |
| 🪶 **Pena** | Pulo duplo por 30 segundos |
| 🥭 **Manga** | +1 vida extra |

### Como derrotar inimigos

Pise em cima dos **Papagaios** caindo sobre eles (igual ao Mario). Se colidir de lado, você perde uma vida.

---

## 🚀 Como Rodar

O jogo usa **ES Modules** nativos do navegador, então precisa ser servido via HTTP (não funciona abrindo o `index.html` direto pelo explorador de arquivos).

### Opção 1 — `npx serve` (recomendado)

```bash
# Clone ou baixe o repositório
cd joguinho

# Inicie o servidor local
npx serve . -l 7777

# Acesse no navegador
# http://localhost:7777
```

### Opção 2 — `python`

```bash
# Python 3
python -m http.server 7777

# Acesse: http://localhost:7777
```

### Opção 3 — VS Code

Instale a extensão **Live Server** e clique em "Go Live" com o `index.html` aberto.

---

## 🐛 Modo Debug

Adicione `?debug=true` na URL para ativar:

```
http://localhost:7777?debug=true
```

- **Wireframes** de colisão (verde = jogador, vermelho = inimigos, azul = itens)
- **Contador de FPS** no canto superior direito
- **Estado da IA** dos inimigos (PATROL / CHASE / ATTACK / DEAD)
- **Posição do jogador** em tempo real
- **Eixos XYZ** na cena

---

## 🏗️ Arquitetura

```
joguinho/
├── index.html          ← Shell HTML + HUD overlay
├── style.css           ← UI/HUD (CSS puro, sem tocar no canvas)
├── main.js             ← Entry point, game loop, orquestração
│
├── core/
│   ├── engine.js       ← Three.js setup (Scene, Camera, Renderer, Luzes)
│   ├── physics.js      ← Colisão AABB, gravidade, raycasting
│   ├── input.js        ← Teclado/mouse com justPressed e coyote time
│   └── debug.js        ← Wireframes, labels, FPS counter
│
├── entities/
│   ├── player.js       ← Malha da Calopsita, física, estados de animação
│   ├── enemy.js        ← Malha do Papagaio, FSM (Patrol → Chase → Attack → Dead)
│   └── items.js        ← Pimenta, Estrela, Pena, Manga — animação e coleta
│
├── world/
│   ├── level.js        ← Dados da fase 1-1 (plataformas, inimigos, itens)
│   └── builder.js      ← Constrói a cena a partir dos dados do level
│
└── ui/
    ├── hud.js          ← Atualiza elementos HTML do HUD
    ├── screens.js      ← Gerencia telas (título, pausa, game over, vitória)
    └── particles.js    ← Notificações flutuantes e flash de tela
```

**Princípio central:** a UI HTML/CSS nunca acessa a cena Three.js diretamente — ela lê apenas o `GameState` central. Zero build step, zero dependências instaladas.

---

## ⚙️ Tecnologias

| Tecnologia | Uso |
|---|---|
| [Three.js r165](https://threejs.org/) | Engine 3D (via CDN, importmap) |
| ES Modules nativos | Módulos sem bundler |
| CSS Custom Properties | Tokens de cor Nintendo |
| Google Fonts (Press Start 2P + Nunito) | Tipografia pixel + UI |
| HTML5 Canvas + WebGL | Renderização |

---

## 🎨 Features

- **Personagens low-poly** construídos com primitivas Three.js (sem modelos externos)
- **Câmera orbital** suave com mouse drag + zoom via scroll
- **Física frame-rate independent** com delta time
- **Coyote time** (100ms) e **jump buffer** (120ms) para pulos responsivos
- **IA de inimigos** com máquina de estados (Patrol ↔ Chase ↔ Attack ↔ Dead)
- **Edge detection** nos inimigos via Raycasting (não caem das plataformas)
- **Plataformas móveis** com transferência de velocidade ao jogador
- **Sistema de power-ups** com timer visual no HUD
- **Checkpoints** com feedback visual e respawn
- **HUD 100% HTML/CSS** sobreposto ao canvas (separação total de UI e 3D)
- **Efeitos de partículas** CSS na coleta de itens
- **Telas completas** com animações CSS (título, pausa, game over, vitória)

---

## 📋 Metodologia

Desenvolvido com **Spec-Driven Development (SDD)**:

1. [`spec.md`](spec.md) — Especificação completa (paleta de cores, personagens, física, HUD)
2. [`plan.md`](plan.md) — Arquitetura do código e separação de responsabilidades
3. [`tasks.md`](tasks.md) — 34 tarefas em 9 milestones com critérios de aceite

---

## 📄 Licença

MIT — faça bom uso. 🦜
