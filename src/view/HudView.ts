// The top bar (rules section 7, SB-T08-Q4, Q13): the Pause button, the level number, the strike stars (SB-T07-Q24),
// the belt fill meter and the coins. The queue count is on the door (CustomersView, SB-T08-Q14). The meter is baked
// images, one per belt spot, that switch texture on a core event: nothing is drawn again during play (SB-T18).
import type * as Phaser from 'phaser';
import type { Sim } from '../core/sim';
import { coinImage, kitButton, kitText, TEXT_SIZE, type KitButton } from '../ui/kit';
import { CHEF, COLOURS, HUD } from './layout';
import { bakeTexture } from './sketch';
import { STAR_KEY, STAR_LOST_KEY, STAR_ORIGIN, STAR_R } from './textures';

/** The lost star's flight from the bar to the chef (SB-T07-Q26). */
const STAR_FLIGHT_MS = 450;
const STAR_FADE_MS = 220;
/** The meter's baked parts: a segment filled, filled in danger, empty; the ink frame round them all. */
const METER_KEY = { on: 'meter:on', warn: 'meter:warn', off: 'meter:off', frame: 'meter:frame' };

export class HudView {
  /** The belt fill meter, one segment per belt spot; it pulses near overflow (SB-T06-Q15). */
  private segments: Phaser.GameObjects.Image[] = [];
  private frame: Phaser.GameObjects.Image;
  private danger = false;
  private meterAlpha = 1;
  /** One star per strike; none when a level fails at the first countdown (Tuning.strikes 1). */
  private stars: Phaser.GameObjects.Image[] = [];
  private coinText: Phaser.GameObjects.Text;
  private coinIcon: Phaser.GameObjects.Image;
  private coinBase: number;
  readonly pause: KitButton;

  constructor(
    private scene: Phaser.Scene,
    private tex: number,
    private depth: number,
    levelId: number,
    strikes: number,
    /** Spots on the belt: the meter's segments. */
    spots: number,
    coins: number,
    onPause: () => void,
  ) {
    if (strikes > 1)
      for (let i = 0; i < strikes; i++)
        this.stars.push(
          scene.add
            .image(HUD.stars.xs[i] ?? HUD.stars.xs[0] + i * 32, HUD.y, STAR_KEY)
            .setOrigin(STAR_ORIGIN.x, STAR_ORIGIN.y)
            .setScale(HUD.stars.r / STAR_R / tex)
            .setDepth(depth + 0.1),
        );
    const { meter } = HUD;
    const segW = meter.w / spots;
    const top = HUD.y - meter.h / 2;
    for (const [key, colour] of [[METER_KEY.on, COLOURS.beltSurface], [METER_KEY.warn, COLOURS.warn], [METER_KEY.off, COLOURS.meterEmpty]] as const)
      bakeTexture(scene, key, { x: 0, y: 0, w: segW - 2, h: meter.h }, tex, (g) => {
        g.fillStyle(colour, 1);
        g.fillRect(0, 0, segW - 2, meter.h);
      });
    bakeTexture(scene, METER_KEY.frame, { x: -2, y: -2, w: meter.w + 4, h: meter.h + 4 }, tex, (g) => {
      g.lineStyle(3, COLOURS.ink, 1);
      g.strokeRect(0, 0, meter.w, meter.h);
    });
    for (let i = 0; i < spots; i++)
      this.segments.push(scene.add.image(meter.x + i * segW + 1, top, METER_KEY.off).setOrigin(0).setScale(1 / tex).setDepth(depth));
    this.frame = scene.add.image(meter.x - 2, top - 2, METER_KEY.frame).setOrigin(0).setScale(1 / tex).setDepth(depth + 0.05);
    this.pause = kitButton(scene, tex, { id: 'pause', x: HUD.pause.x, y: HUD.y, w: HUD.pause.d, h: HUD.pause.d, round: true, icon: 'pause', depth: depth + 0.2, onTap: onPause });
    kitText(scene, tex, HUD.level.x, HUD.y, String(levelId), TEXT_SIZE.body + 6).setDepth(depth + 0.1);
    this.coinIcon = coinImage(scene, HUD.coins.iconX, HUD.y, HUD.coins.r).setDepth(depth + 0.1);
    this.coinBase = this.coinIcon.scale;
    this.coinText = kitText(scene, tex, HUD.coins.textX, HUD.y, '', TEXT_SIZE.body).setOrigin(0, 0.5).setDepth(depth + 0.1);
    this.setCoins(coins);
  }

  setCoins(n: number) {
    this.coinText.setText(n.toLocaleString('en-US'));
  }

  /** A coin landed on the counter (SB-T16, the win): the icon and the count grow by `by` and settle. */
  pulseCoins(by: number, ms: number) {
    for (const o of [this.coinIcon, this.coinText]) {
      const s = o === this.coinIcon ? this.coinBase : 1;
      this.scene.tweens.killTweensOf(o);
      o.setScale(s);
      this.scene.tweens.add({ targets: o, scale: s * (1 + by), duration: ms / 2, ease: 'Quad.easeOut', yoyo: true });
    }
  }

  /** Where coins fly to (the Win panel's count-up, SB-T08-Q13). */
  get coinTarget() {
    return { x: HUD.coins.iconX, y: HUD.y };
  }

  refresh(sim: Sim) {
    const left = sim.kitchen.strikesLeft;
    this.stars.forEach((s, i) => s.setTexture(i < left ? STAR_KEY : STAR_LOST_KEY));
    const n = this.segments.length;
    const used = sim.belt.count;
    // Danger from 10 of 12 spots (n - 2).
    this.danger = used >= n - 2 && sim.phase === 'playing';
    const filled = this.danger ? METER_KEY.warn : METER_KEY.on;
    for (let i = 0; i < n; i++) {
      const key = i < used ? filled : METER_KEY.off;
      if (this.segments[i].texture.key !== key) this.segments[i].setTexture(key);
    }
  }

  /** A strike (SB-T07-Q26): the lost star leaves the bar, flies to the chef and fades; the bar keeps a grey one. */
  strike(left: number) {
    const from = this.stars[left];
    if (!from) return;
    const star = this.scene.add
      .image(from.x, from.y, STAR_KEY)
      .setOrigin(STAR_ORIGIN.x, STAR_ORIGIN.y)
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
    const alpha = this.danger ? 0.55 + 0.45 * Math.abs(Math.sin(time / 140)) : 1;
    if (alpha === this.meterAlpha) return;
    this.meterAlpha = alpha;
    for (const s of this.segments) s.setAlpha(alpha);
    this.frame.setAlpha(alpha);
  }
}
