import type { KAPLAYCtx } from "kaplay";
import { PLAYER_SPEED, PLAYER_SCALE, DIAGONAL_FACTOR } from "@/constants";
import { store, isCodeEditorVisibleAtom } from "@/store";

export default function playerController(k: KAPLAYCtx) {
  const player = k.add([
    k.sprite("hero", { anim: "down-idle" }),
    k.area(),
    k.body(),
    k.anchor("center"),
    k.pos(k.center()),
    k.scale(PLAYER_SCALE),
    "player",
    {
      speed: PLAYER_SPEED,
      direction: k.vec2(0, 0),
    },
  ]);

  // Set up camera to follow the player
  k.camPos(player.pos);

  player.onUpdate(() => {
    // Update camera to follow player
    k.camPos(player.pos);

    // Don't allow player movement if code editor is open
    const isEditorOpen = store.get(isCodeEditorVisibleAtom);
    if (isEditorOpen) {
      // Stop player movement
      const currentAnim = player.getCurAnim()?.name;
      if (currentAnim && player.direction.eq(k.vec2(0, 0)) && !currentAnim.includes("idle")) {
        player.play(`${currentAnim}-idle`);
      }
      return;
    }

    player.direction.x = 0;
    player.direction.y = 0;

    if (k.isKeyDown("left") || k.isKeyDown("a") || k.isKeyDown("h")) player.direction.x = -1;
    if (k.isKeyDown("right") || k.isKeyDown("d") || k.isKeyDown("l")) player.direction.x = 1;
    if (k.isKeyDown("up") || k.isKeyDown("w") || k.isKeyDown("k")) player.direction.y = -1;
    if (k.isKeyDown("down") || k.isKeyDown("s") || k.isKeyDown("j")) player.direction.y = 1;

    if (
      player.direction.eq(k.vec2(-1, 0)) &&
      player.getCurAnim()?.name !== "left"
    ) {
      player.play("left");
    }

    if (
      player.direction.eq(k.vec2(1, 0)) &&
      player.getCurAnim()?.name !== "right"
    ) {
      player.play("right");
    }

    if (
      player.direction.eq(k.vec2(0, -1)) &&
      player.getCurAnim()?.name !== "up"
    ) {
      player.play("up");
    }

    if (
      player.direction.eq(k.vec2(0, 1)) &&
      player.getCurAnim()?.name !== "down"
    ) {
      player.play("down");
    }

    const currentAnimName = player.getCurAnim()?.name;
    if (
      player.direction.eq(k.vec2(0, 0)) &&
      currentAnimName &&
      !currentAnimName.includes("idle")
    ) {
      player.play(`${currentAnimName}-idle`);
    }

    if (player.direction.x && player.direction.y) {
      player.move(player.direction.scale(DIAGONAL_FACTOR * player.speed));
      return;
    }

    player.move(player.direction.scale(player.speed));
  });
}