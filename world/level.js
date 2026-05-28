// Convention: platform y = TOP SURFACE (walkable face)
// Entity y  = center of entity (= platformTop + entity.colliderH/2)
// Item y    = a bit above platform top

export const LEVEL_1_1 = {
  name: 'Floresta Tropical',
  playerStart: { x: 0, y: 3.0, z: 0 },   // falls onto ground (top=1)
  timeLimit: 300,

  // Platforms: y = top surface
  platforms: [
    { x: 0,    y: 1,   z: 0,   w: 14,  h: 1,   d: 8,  type: 'ground' },   // ground, top=1
    { x: 10,   y: 3,   z: 0,   w: 5,   h: 0.6, d: 4,  type: 'float'  },   // top=3
    { x: 17,   y: 4.5, z: 0,   w: 4,   h: 0.6, d: 4,  type: 'float'  },   // top=4.5
    { x: 23,   y: 3,   z: 0,   w: 5,   h: 0.6, d: 4,  type: 'float'  },   // top=3
    { x: 30,   y: 5,   z: 0,   w: 4,   h: 0.6, d: 4,  type: 'float'  },   // top=5
    { x: 37,   y: 3,   z: 0,   w: 6,   h: 0.6, d: 5,  type: 'ground' },   // top=3
    { x: 45,   y: 4,   z: 0,   w: 3,   h: 0.6, d: 3,  type: 'float'  },   // top=4
    { x: 51,   y: 5.5, z: 0,   w: 3,   h: 0.6, d: 3,  type: 'float'  },   // top=5.5
    { x: 57,   y: 4,   z: 0,   w: 3,   h: 0.6, d: 3,  type: 'float'  },   // top=4
    { x: 64,   y: 3,   z: 0,   w: 8,   h: 0.6, d: 6,  type: 'ground' },   // top=3
    // Moving platform (y = center for moving, handled separately)
    { x: 34,   y: 3,   z: 0,   w: 3,   h: 0.6, d: 3,  type: 'moving', movingAxis: 'y', range: 1.5, speed: 1.2 },
  ],

  // Enemies: y = entity center = platformTop + 0.45
  enemies: [
    { x: 8,   y: 1.45, z: 0, wpOffset: 2.5 },  // on ground (top=1)
    { x: 24,  y: 3.45, z: 0, wpOffset: 2   },  // on platform (top=3)
    { x: 38,  y: 3.45, z: 0, wpOffset: 2   },  // on platform (top=3)
    { x: 65,  y: 3.45, z: 0, wpOffset: 2.5 },  // on final platform (top=3)
  ],

  // Items: y = platformTop + ~0.7 (float nicely above surface)
  items: [
    { x: 2,   y: 1.7, z: 0,  type: 'coin'    },
    { x: 4,   y: 1.7, z: 0,  type: 'coin'    },
    { x: 6,   y: 1.7, z: 0,  type: 'coin'    },
    { x: 10,  y: 3.7, z: 0,  type: 'coin'    },
    { x: 17,  y: 5.2, z: 0,  type: 'star'    },
    { x: 23,  y: 3.7, z: 0,  type: 'coin'    },
    { x: 25,  y: 3.7, z: 0,  type: 'coin'    },
    { x: 30,  y: 5.7, z: 0,  type: 'feather' },
    { x: 38,  y: 3.7, z: 0,  type: 'coin'    },
    { x: 45,  y: 4.7, z: 0,  type: 'coin'    },
    { x: 51,  y: 6.2, z: 0,  type: 'coin'    },
    { x: 64,  y: 3.7, z: 0,  type: 'fruit'   },
  ],

  // Checkpoints: y = a bit above platform top
  checkpoints: [
    { x: 37, y: 3.8, z: 0 },
  ],

  goal: { x: 67, y: 4.0, z: 0 },

  decorations: [
    { type: 'tree',     x: -5,  y: 1,   z: -4  },
    { type: 'tree',     x: -3,  y: 1,   z:  3  },
    { type: 'tree',     x:  5,  y: 1,   z: -4  },
    { type: 'mushroom', x:  2,  y: 1,   z:  3  },
    { type: 'mushroom', x:  7,  y: 1,   z: -3  },
    { type: 'cloud',    x:  5,  y: 10,  z: -8  },
    { type: 'cloud',    x: 20,  y: 12,  z: -6  },
    { type: 'cloud',    x: 35,  y: 11,  z:  5  },
    { type: 'cloud',    x: 55,  y: 13,  z: -5  },
    { type: 'tree',     x: 40,  y: 3,   z: -4  },
    { type: 'tree',     x: 63,  y: 3,   z: -4  },
    { type: 'mushroom', x: 62,  y: 3,   z:  3  },
  ],
}
