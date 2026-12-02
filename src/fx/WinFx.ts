// The win on the board (SB-T16 Done when 3): confetti falls over the board, under every plate, the chef and the bubbles
// (rule 4); the chef's happy mood is ChefView's. The panel's pop, the stars stamped and the coin counter's pulse belong
// to the Win panel (src/screens/ResultPanels.ts, LevelScene.showWin), and none of it makes the player wait (SB-T16-Q9).
import * as Phaser from 'phaser';
import { DISHES } from '../data/dishes';
import { ART_SCALE } from '../view/art';
import { DESIGN_W, HUD } from '../view/layout';
import type { FxContext } from './context';
import { GOLD, PIECE } from './context';

/** The confetti's colours: the dishes' and gold. */
const COLOURS = [...Object.values(DISHES).map((d) => d.colour), GOLD];

export class WinFx {
  constructor(ctx: FxContext) {
    const m = ctx.motion.win;
    if (m.confetti <= 0) return;
    const confetti = ctx.emitter(
      PIECE.confetti,
      ctx.depths.underPlates - 0.01,
      {
        // Spread over the board's width by an emit zone: Phaser ignores an `x` range when a burst is given a point
        // (Particle.fire), so all of it came from the middle (seen frozen in chat 3).
        emitZone: {
          type: 'random',
          source: {
            getRandomPoint: (p: Phaser.Types.Math.Vector2Like) => {
              p.x = (Math.random() - 0.5) * (DESIGN_W - 20);
              p.y = (Math.random() - 0.5) * 16;
            },
          },
        },
        speedX: { min: -m.confettiSpeedX, max: m.confettiSpeedX },
        speedY: m.confettiSpeedY,
        gravityY: m.confettiGravity,
        lifespan: { min: m.confettiLifeMs * 0.7, max: m.confettiLifeMs },
        rotate: { start: 0, end: 720 },
        scale: { min: ART_SCALE * 0.9, max: ART_SCALE * 1.3 },
        alpha: { start: 1, end: 0, ease: 'Cubic.easeIn' },
      },
      m.confetti * 2,
    );
    ctx.sim.on((e) => {
      if (e.type !== 'won') return;
      ctx.scene.time.delayedCall(m.confettiMs, () => {
        const per = Math.ceil(m.confetti / COLOURS.length);
        for (const c of COLOURS) {
          confetti.setParticleTint(c);
          confetti.explode(per, DESIGN_W / 2, HUD.h + 6);
        }
      });
    });
  }
}
