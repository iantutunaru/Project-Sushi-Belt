// The Win and Fail panels (SB-T06-Q8: minimal; SB-T08 adds coins, x2 and Continue with the mock ad).
// One big button: Play again on a win, Retry on a fail (one tap, rules section 6). With strikes in play the Win
// panel shows the stars kept in place of the tick, the lost ones grey (SB-T07-Q27).
import * as Phaser from 'phaser';
import { COLOURS, DESIGN_H, DESIGN_W, PANEL } from '../view/layout';
import { STAR_KEY, STAR_LOST_KEY, STAR_R, shapeOrigin } from '../view/textures';

/** The stars at the end of a level: strikes left of the level's strikes. */
export interface PanelStars {
  kept: number;
  of: number;
}

export type ResultKind = 'won' | 'failed';

/** Where the panel's button sits, in design pixels (also used by the headless check). */
export const PANEL_BUTTON = { x: PANEL.x, y: PANEL.y + 80, w: 260, h: 84 };

export class ResultPanel {
  private root: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, tex: number, depth: number, kind: ResultKind, stars: PanelStars | null, onButton: () => void) {
    const won = kind === 'won';
    const g = scene.add.graphics();
    // Dim everything, also outside the design column on wide screens.
    g.fillStyle(0x000000, 0.45);
    g.fillRect(-DESIGN_W, -DESIGN_H, DESIGN_W * 3, DESIGN_H * 3);
    const { x, y, w, h } = PANEL;
    g.fillStyle(COLOURS.ink, 0.4);
    g.fillRoundedRect(x - w / 2 + 6, y - h / 2 + 6, w, h, 24);
    g.fillStyle(COLOURS.wall, 1);
    g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 24);
    g.lineStyle(4, COLOURS.ink, 1);
    g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 24);

    // A big mark instead of words: a tick on a win, a spill cross on a fail.
    const my = y - 60;
    const starImgs: Phaser.GameObjects.Image[] = [];
    if (won && stars) {
      const gap = 96;
      for (let i = 0; i < stars.of; i++) {
        const sx = x + (i - (stars.of - 1) / 2) * gap;
        // The middle star sits a little higher, as on a podium.
        const sy = my - (i === (stars.of - 1) / 2 ? 10 : 0);
        starImgs.push(
          scene.add
            .image(sx, sy, i < stars.kept ? STAR_KEY : STAR_LOST_KEY)
            .setOrigin(shapeOrigin(STAR_R))
            .setScale(1.25 / tex),
        );
      }
    }
    if (!starImgs.length) {
      g.lineStyle(16, won ? COLOURS.tick : COLOURS.warn, 1);
      g.beginPath();
      if (won) {
        g.moveTo(x - 44, my);
        g.lineTo(x - 10, my + 34);
        g.lineTo(x + 50, my - 36);
      } else {
        g.moveTo(x - 38, my - 38);
        g.lineTo(x + 38, my + 38);
        g.moveTo(x + 38, my - 38);
        g.lineTo(x - 38, my + 38);
      }
      g.strokePath();
    }

    const b = PANEL_BUTTON;
    g.fillStyle(COLOURS.ink, 1);
    g.fillRoundedRect(b.x - b.w / 2 + 4, b.y - b.h / 2 + 5, b.w, b.h, 20);
    g.fillStyle(won ? COLOURS.tick : COLOURS.beltFrame, 1);
    g.fillRoundedRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 20);
    g.lineStyle(4, COLOURS.ink, 1);
    g.strokeRoundedRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 20);
    const label = scene.add
      .text(b.x, b.y, won ? '↻  Play again' : '↻  Retry', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '34px',
        fontStyle: 'bold',
        color: '#ffffff',
        resolution: tex,
      })
      .setOrigin(0.5);

    const hit = scene.add.zone(b.x, b.y, b.w, b.h).setInteractive({ useHandCursor: true });
    hit.once('pointerup', onButton);

    this.root = scene.add.container(0, 0, [g, ...starImgs, label, hit]).setDepth(depth);
    this.root.setAlpha(0);
    scene.tweens.add({ targets: this.root, alpha: 1, duration: 180 });
  }

  destroy() {
    this.root.destroy();
  }
}
