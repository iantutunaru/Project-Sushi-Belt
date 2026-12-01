// The top bar (rules section 7, SB-T08-Q4, Q13): the Pause button, the level number, the strike stars (SB-T07-Q24),
// the belt fill meter and the coins. The queue count is on the door (CustomersView, SB-T08-Q14).
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { drawCoin, kitButton, kitText, TEXT_SIZE, type KitButton } from '../ui/kit';
import { CHEF, COLOURS, HUD } from './layout';
import { STAR_KEY, STAR_LOST_KEY, STAR_R, shapeOrigin } from './textures';

/** The lost star's flight from the bar to the chef (SB-T07-Q26). */
const STAR_FLIGHT_MS = 450;
const STAR_FADE_MS = 220;

export class HudView {
  /** The belt fill meter, apart so it can pulse near overflow (SB-T06-Q15). */
  private meter: Phaser.GameObjects.Graphics;
  private danger = false;
  /** One star per strike; none when a level fails at the first countdown (Tuning.strikes 1). */
  private stars: Phaser.GameObjects.Image[] = [];
  private coinText: Phaser.GameObjects.Text;
  readonly pause: KitButton;

  constructor(
    private scene: Phaser.Scene,
    private tex: number,
    private depth: number,
    levelId: number,
    strikes: number,
    coins: number,
    onPause: () => void,
  ) {
    if (strikes > 1)
      for (let i = 0; i < strikes; i++)
        this.stars.push(
          scene.add
            .image(HUD.stars.xs[i] ?? HUD.stars.xs[0] + i * 32, HUD.y, STAR_KEY)
            .setOrigin(shapeOrigin(STAR_R))
            .setScale(HUD.stars.r / STAR_R / tex)
            .setDepth(depth + 0.1),
        );
    this.meter = scene.add.graphics().setDepth(depth);
    this.pause = kitButton(scene, tex, { id: 'pause', x: HUD.pause.x, y: HUD.y, w: HUD.pause.d, h: HUD.pause.d, round: true, icon: 'pause', depth: depth + 0.2, onTap: onPause });
    kitText(scene, tex, HUD.level.x, HUD.y, String(levelId), TEXT_SIZE.body + 6).setDepth(depth + 0.1);
    const g = scene.add.graphics().setDepth(depth + 0.1);
    drawCoin(g, HUD.coins.iconX, HUD.y, HUD.coins.r);
    this.coinText = kitText(scene, tex, HUD.coins.textX, HUD.y, '', TEXT_SIZE.body).setOrigin(0, 0.5).setDepth(depth + 0.1);
    this.setCoins(coins);
  }

  setCoins(n: number) {
    this.coinText.setText(n.toLocaleString('en-US'));
  }

  /** Where coins fly to (the Win panel's count-up, SB-T08-Q13). */
  get coinTarget() {
    return { x: HUD.coins.iconX, y: HUD.y };
  }

  refresh(sim: Sim) {
    const left = sim.kitchen.strikesLeft;
    this.stars.forEach((s, i) => s.setTexture(i < left ? STAR_KEY : STAR_LOST_KEY));
    const { meter } = HUD;
    const n = sim.belt.spots;
    const used = sim.belt.count;
    const segW = meter.w / n;
    // Danger from 10 of 12 spots (n - 2).
    this.danger = used >= n - 2 && sim.phase === 'playing';
    const m = this.meter;
    m.clear();
    for (let i = 0; i < n; i++) {
      const x = meter.x + i * segW;
      m.fillStyle(i < used ? (this.danger ? COLOURS.warn : COLOURS.beltSurface) : COLOURS.meterEmpty, 1);
      m.fillRect(x + 1, HUD.y - meter.h / 2, segW - 2, meter.h);
    }
    m.lineStyle(3, COLOURS.ink, 1);
    m.strokeRect(meter.x, HUD.y - meter.h / 2, meter.w, meter.h);
  }

  /** A strike (SB-T07-Q26): the lost star leaves the bar, flies to the chef and fades; the bar keeps a grey one. */
  strike(left: number) {
    const from = this.stars[left];
    if (!from) return;
    const star = this.scene.add
      .image(from.x, from.y, STAR_KEY)
      .setOrigin(shapeOrigin(STAR_R))
      .setScale(HUD.stars.r / STAR_R / this.tex)
      .setDepth(this.depth + 0.2);
    this.scene.tweens.add({
      targets: star,
      x: CHEF.x,
      y: CHEF.y,
      scale: (2.4 * HUD.stars.r) / STAR_R / this.tex,
      angle: 200,
      duration: STAR_FLIGHT_MS,
      ease: 'Quad.easeOut',
      onComplete: () =>
        this.scene.tweens.add({ targets: star, alpha: 0, duration: STAR_FADE_MS, onComplete: () => star.destroy() }),
    });
  }

  /** Per-frame motion: the meter pulses while in danger. */
  render(time: number) {
    this.meter.setAlpha(this.danger ? 0.55 + 0.45 * Math.abs(Math.sin(time / 140)) : 1);
  }
}
