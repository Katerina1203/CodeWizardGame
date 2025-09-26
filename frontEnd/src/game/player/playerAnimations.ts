import type { KAPLAYCtx } from "kaplay";

export default function playerAnimations(k: KAPLAYCtx) {
  return k.loadSprite("hero", "./hero.png", {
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
  });
}