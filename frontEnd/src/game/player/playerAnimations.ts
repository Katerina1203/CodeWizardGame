import type { KAPLAYCtx } from "kaplay";

// Shared animation configuration for all player characters
const playerAnimConfig = {
  sliceX: 4,
  sliceY: 7,
  anims: {
    "down-idle": 0,
    "up-idle": 1,
    "left-idle": 2,
    "right-idle": 3,
    jump: {
      from: 24,
      to: 27,
    },
    down: { frames: [4, 12], loop: true },
    up: { frames: [5, 13], loop: true },
    left: { frames: [6, 14], loop: true },
    right: { frames: [7, 15], loop: true },
  },
};

export default async function playerAnimations(k: KAPLAYCtx) {
  // Load all available character sprites
  await Promise.all([
    k.loadSprite("hero", "./hero.png", playerAnimConfig),
    k.loadSprite("princess", "./princess.png", playerAnimConfig),
    k.loadSprite("bear-mask-boy", "./bear-mask-boy.png", playerAnimConfig),
    k.loadSprite("girl", "./girl.png", playerAnimConfig),
    k.loadSprite("person", "./person.png", playerAnimConfig),
    k.loadSprite("witch", "./witch.png", playerAnimConfig),
  ]);
}