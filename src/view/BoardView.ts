// The painted board (SB-T17-Q28: the plain Blender render, its customers' counter from its own pass, Q27, Q48): three
// layers of one render, each at its own place (src/view/art.ts BOARD_LAYERS, cut by art/pipeline/t17_layers.py).
// `base` is everything behind the play (the floor, the belt's band and frame, the station, the counter); `counter`
// is the customers' counter again, over the seated customers so it hides their lower half; `front` is the station's
// front, over the chef so he stands waist up behind it (SB-T17-Q14) and under the near run's plates.
import type * as Phaser from 'phaser';
import { addLook, artScale, BOARD_BASE, BOARD_COUNTER, BOARD_FRONT, BOARD_LAYERS } from './art';
import { BOARD_DEPTH, depthAt } from './layout';
import { CHEF_W } from './world';

export class BoardView {
  constructor(scene: Phaser.Scene) {
    const put = (key: string, at: { x: number; y: number }, depth: number) =>
      addLook(scene, at.x, at.y, key).setOrigin(0).setScale(artScale(key)).setDepth(depth);
    put(BOARD_BASE, BOARD_LAYERS.base, BOARD_DEPTH.base);
    put(BOARD_COUNTER, BOARD_LAYERS.counter, BOARD_DEPTH.counter);
    put(BOARD_FRONT, BOARD_LAYERS.front, depthAt(CHEF_W.y) + 0.001);
  }
}
