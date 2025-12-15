import type { KAPLAYCtx } from "kaplay";

export default function npcAnimations(k: KAPLAYCtx) {
  return Promise.all([
    k.loadSprite("princess", "./princess.png", {
      sliceX: 4,
      sliceY: 7,
      anims: {
        "down-idle": 0,
        "up-idle": 1,
        "left-idle": 2,
        "right-idle": 3,
        "run": { frames: [1, 3], loop: true },
        "jump": { frames: [4, 6], loop: true },
      },
    }),
    k.loadSprite("dragon", "./dragon.png", {
      sliceX: 4,
      sliceY: 4,
      anims: {
        "down-idle": 0,
        "up-idle": 1,
        "left-idle": 2,
        "right-idle": 3,
        "run": { frames: [1, 3], loop: true },
        "jump": { frames: [4, 6], loop: true },
      },
    }),
  ]);
}