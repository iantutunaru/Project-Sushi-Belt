// The motion options page (SB-T16 Done when 2, Q14, Q17 to Q20): the link parameter `?motion` opens it instead of the
// game; this module is its own chunk, loaded only then, so a player never downloads it. It plays four moments of play
// in two or three variants each, side by side, with the game's own board, views, Sim and effects (src/scenes/board.ts):
// each variant is a stage, a Phaser scene with its camera on a crop of the real board, a real Sim on a hand-made level
// (the kitchen at 99 s, so the chef stays still unless the stage wants him) and the variant's motion
// (`withPatch(MOTION, patch)`). A script taps at set times and the stage starts again by itself; a tap on a stage starts
// it again at once. Kept until the stage close (SB-T16-Q18): it is the evidence of the picks.
import * as Phaser from 'phaser';
import type { LevelDef } from '../core/level';
import type { DishId } from '../core/types';
import { MOTION, VARIANTS, withPatch, type MomentId, type Motion, type Variant } from '../fx/motion';
import type { Meta } from '../meta/Meta';
import { Board, DEPTH } from '../scenes/board';
import { WinPanel } from '../screens/ResultPanels';
import { setDeluxe } from '../view/art';
import { BeltView } from '../view/BeltView';
import { makeTextures } from '../view/textures';

/** A crop of the board in design px. */
interface Crop {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A tap in a stage's script: at `at` ms, the plate of `dish` on the belt (the one furthest back if several). */
interface ScriptTap {
  at: number;
  dish: DishId;
}

interface MomentDef {
  id: MomentId;
  tab: string;
  title: string;
  crop: Crop;
  level: LevelDef;
  taps: ScriptTap[];
  /** The stage starts again after this long. */
  loopMs: number;
  /** The Win panel shows after the win (the finish). */
  win?: boolean;
}

const D = {
  cal: 'california',
  sal: 'salmonNigiri',
  avo: 'salmonAvocado',
  phi: 'philadelphia',
  shr: 'shrimpTempura',
  dra: 'dragon',
} as const satisfies Record<string, DishId>;

/**
 * A hand-made level: 12 spots full, `plates[k]` in spot k (spots 5, 6 and 7 are the far run, under the seats, so a
 * flight from there stays inside a crop of the board's top half). The kitchen waits 99 s unless `kitchen` says.
 */
function level(plates: DishId[], customers: DishId[][], opts: Partial<LevelDef> = {}): LevelDef {
  return { id: 4, seats: 3, traySlots: 3, beltSpots: 12, startPlates: plates.length, kitchenSeconds: 99, plates, customers, ...opts };
}

/** Far run: spot 5 California, 6 Salmon nigiri, 7 Philadelphia (nobody seated orders it: the tray). */
const FAR = [D.dra, D.shr, D.avo, D.phi, D.shr, D.cal, D.sal, D.phi, D.shr, D.phi, D.avo, D.shr];
const TOP_CROP: Crop = { x: 0, y: 85, w: 540, h: 390 };

const MOMENTS: MomentDef[] = [
  {
    id: 'tap',
    tab: 'a',
    title: 'Tap and lift-off',
    crop: TOP_CROP,
    level: level(FAR, [[D.cal, D.dra], [D.sal, D.dra], [D.avo, D.dra], [D.shr]]),
    taps: [
      { at: 500, dish: D.cal },
      { at: 1200, dish: D.sal },
      { at: 1900, dish: D.phi },
    ],
    loopMs: 3200,
  },
  {
    id: 'seat',
    tab: 'b1',
    title: 'Set-down at a seat and in the tray',
    crop: TOP_CROP,
    level: level(FAR, [[D.cal, D.dra], [D.sal, D.dra], [D.avo, D.dra], [D.shr]]),
    taps: [
      { at: 500, dish: D.cal },
      { at: 1300, dish: D.phi },
      { at: 2100, dish: D.sal },
    ],
    loopMs: 3400,
  },
  {
    id: 'chef',
    tab: 'b2',
    title: 'Set-down from the chef',
    crop: { x: 80, y: 545, w: 380, h: 405 },
    // Three plates spread on the belt, the chef setting one down each second once the first tap starts the clock.
    level: level([D.shr, D.phi, D.dra, D.cal, D.sal, D.avo], [[D.cal, D.dra], [D.sal, D.dra], [D.avo, D.dra]], { startPlates: 3, kitchenSeconds: 1 }),
    taps: [{ at: 200, dish: D.dra }],
    loopMs: 4200,
  },
  {
    id: 'change',
    tab: 'c',
    title: 'Customers changing over',
    crop: { x: 0, y: 80, w: 540, h: 255 },
    level: level(FAR, [[D.cal], [D.sal], [D.avo], [D.phi], [D.shr], [D.dra], [D.cal], [D.sal]]),
    taps: [
      { at: 300, dish: D.cal },
      { at: 900, dish: D.sal },
    ],
    loopMs: 3600,
  },
  {
    id: 'finish',
    tab: 'd',
    title: 'The finish, into the win',
    crop: { x: 0, y: 80, w: 540, h: 880 },
    level: level([D.dra, D.shr, D.phi, D.phi, D.shr, D.cal, D.sal, D.avo, D.shr, D.phi, D.dra, D.shr], [[D.cal], [D.sal], [D.avo]]),
    taps: [
      { at: 400, dish: D.cal },
      { at: 900, dish: D.sal },
      { at: 1500, dish: D.avo },
    ],
    loopMs: 5200,
    win: true,
  },
];

/** The header's height and a stage label's, in CSS px. */
const HEADER_H = 64;
const LABEL_H = 34;

interface StageData {
  moment: MomentDef;
  variant: Variant;
  motion: Motion;
  tex: number;
  dpr: number;
  /** The page lays the stages out again once this one exists. */
  ready: () => void;
}

/** One variant of one moment: the real board on a crop, played by a script. */
class StageScene extends Phaser.Scene {
  private board!: Board;
  private stage!: StageData;
  private elapsed = 0;
  private next = 0;
  private won = false;
  /** The stage's rectangle on the page, CSS px. */
  rect = { x: 0, y: 0, w: 100, h: 100 };

  init(data: StageData) {
    this.stage = data;
    this.elapsed = 0;
    this.next = 0;
    this.won = false;
  }

  create() {
    const { moment, motion, tex } = this.stage;
    const meta = this.game.registry.get('meta') as Meta;
    makeTextures(this, tex);
    setDeluxe(meta.deluxe);
    this.board = new Board(this, { level: moment.level, tex, motion, placed: meta.progress.placed, hint: false });
    this.board.sim.on((e) => {
      if (e.type === 'won' && moment.win) {
        this.won = true;
        this.time.delayedCall(900, () => new WinPanel(this, tex, DEPTH.panel, { kept: 3, of: 3 }, 30, { next: () => this.scene.restart(), double: () => {}, home: () => {} }, motion.win));
      }
    });
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      const c = this.cameras.main;
      if (p.x >= c.x && p.x < c.x + c.width && p.y >= c.y && p.y < c.y + c.height && !this.won) this.scene.restart();
    });
    this.place(this.rect);
    this.stage.ready();
  }

  /** Put the stage's camera on its rectangle, the crop fitted inside it. */
  place(rect: { x: number; y: number; w: number; h: number }) {
    this.rect = rect;
    if (!this.cameras?.main) return;
    const { dpr, moment } = this.stage;
    const c = moment.crop;
    const cam = this.cameras.main;
    cam.setViewport(Math.round(rect.x * dpr), Math.round(rect.y * dpr), Math.round(rect.w * dpr), Math.round(rect.h * dpr));
    cam.setZoom(Math.min((rect.w * dpr) / c.w, (rect.h * dpr) / c.h));
    cam.centerOn(c.x + c.w / 2, c.y + c.h / 2);
    cam.setBackgroundColor(0x1d2a33);
  }

  update(time: number, delta: number) {
    const { moment } = this.stage;
    this.elapsed += delta;
    const sim = this.board.sim;
    while (this.next < moment.taps.length && this.elapsed >= moment.taps[this.next].at) {
      const dish = moment.taps[this.next++].dish;
      let best = -1;
      let bestY = Infinity;
      for (let s = 0; s < sim.belt.spots; s++) {
        if (sim.belt.slots[s]?.dish !== dish) continue;
        const y = BeltView.slotPoint(sim, s).y;
        if (y < bestY) {
          bestY = y;
          best = s;
        }
      }
      if (best >= 0) sim.tap(best);
    }
    this.board.advance(delta, true);
    this.board.refresh();
    this.board.render(time);
    if (this.elapsed >= moment.loopMs + (this.won ? 2600 : 0)) this.scene.restart();
  }
}

/** The page: a header with the moments' tabs and Play all, a label over each stage, the stages laid out to fit. */
export function startMotionLab(game: Phaser.Game) {
  const dpr = (game.registry.get('dpr') as number) || 1;
  let moment = MOMENTS[0];
  let full: number | null = null;
  let stages: StageScene[] = [];

  const style = document.createElement('style');
  style.textContent = `
    .ml-head { position: fixed; left: 0; right: 0; top: 0; height: ${HEADER_H}px; display: flex; flex-wrap: wrap; gap: 4px;
      align-items: center; padding: 4px 6px; box-sizing: border-box; background: #1d2a33; font: 600 13px system-ui, sans-serif;
      color: #fff; z-index: 10; }
    .ml-head button, .ml-label button { font: inherit; border: 2px solid #1b1d2a; border-radius: 8px; background: #efe3cc;
      color: #1b1d2a; padding: 4px 8px; }
    .ml-head button.on { background: #f6c13b; }
    .ml-title { width: 100%; font-size: 12px; opacity: 0.85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ml-label { position: fixed; height: ${LABEL_H}px; display: flex; align-items: center; justify-content: space-between; gap: 6px;
      box-sizing: border-box; padding: 0 4px; font: 600 12px system-ui, sans-serif; color: #fff; z-index: 10; overflow: hidden; }
    .ml-label b { color: #f6c13b; }
    .ml-label span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.2; }
    .ml-label small { display: block; font-weight: 400; opacity: 0.8; }
  `;
  document.head.append(style);
  const head = document.createElement('div');
  head.className = 'ml-head';
  document.body.append(head);
  const labels: HTMLDivElement[] = [];

  const header = () => {
    head.replaceChildren();
    for (const m of MOMENTS) {
      const b = document.createElement('button');
      b.textContent = m.tab;
      b.className = m === moment ? 'on' : '';
      b.onclick = () => show(m);
      head.append(b);
    }
    const all = document.createElement('button');
    all.textContent = 'Play all';
    all.onclick = () => stages.forEach((s) => s.scene.restart());
    head.append(all);
    const t = document.createElement('div');
    t.className = 'ml-title';
    t.textContent = `${moment.tab}  ${moment.title}  (tap a stage to play it again)`;
    head.append(t);
  };

  /** The grid that shows the stages largest: one to three columns. */
  const layout = () => {
    const W = window.innerWidth;
    const H = window.innerHeight - HEADER_H;
    const shown = stages.map((_, i) => i).filter((i) => full === null || i === full);
    const c = moment.crop;
    let best = { cols: 1, scale: 0 };
    for (let cols = 1; cols <= 3; cols++) {
      const rows = Math.ceil(shown.length / cols);
      const scale = Math.min(W / cols / c.w, (H / rows - LABEL_H) / c.h);
      if (scale > best.scale) best = { cols, scale };
    }
    const rows = Math.ceil(shown.length / best.cols);
    const cw = W / best.cols;
    const ch = H / rows;
    stages.forEach((s, i) => {
      const k = shown.indexOf(i);
      const label = labels[i];
      // A stage starts inside scene.add, before its label is made: placed again at the end of show().
      if (!label) return;
      if (k < 0) {
        s.cameras?.main?.setVisible(false);
        label.style.display = 'none';
        return;
      }
      s.cameras?.main?.setVisible(true);
      const x = (k % best.cols) * cw;
      const y = HEADER_H + Math.floor(k / best.cols) * ch;
      const w = c.w * best.scale;
      const rect = { x: x + (cw - w) / 2, y: y + LABEL_H, w, h: c.h * best.scale };
      s.place(rect);
      label.style.display = 'flex';
      Object.assign(label.style, { left: `${x}px`, top: `${y}px`, width: `${cw}px` });
    });
  };

  function show(m: MomentDef) {
    for (const s of stages) game.scene.remove(s.scene.key);
    for (const l of labels) l.remove();
    labels.length = 0;
    stages = [];
    full = null;
    moment = m;
    header();
    const crop = m.crop;
    const tex = Math.max(1, Math.ceil(dpr * Math.min(window.innerWidth / crop.w, (window.innerHeight - HEADER_H) / crop.h)));
    VARIANTS[m.id].forEach((v, i) => {
      const key = `stage-${m.id}-${v.id}`;
      const stage = new StageScene({ key });
      game.scene.add(key, stage, true, { moment: m, variant: v, motion: withPatch(MOTION, v.patch), tex, dpr, ready: () => layout() } satisfies StageData);
      stages.push(stage);
      const label = document.createElement('div');
      label.className = 'ml-label';
      const text = document.createElement('span');
      text.innerHTML = `${v.label}${v.recommended ? ' <b>&#9733; recommended</b>' : ''}<small>${v.note}</small>`;
      const btn = document.createElement('button');
      btn.textContent = 'Full';
      btn.onclick = () => {
        full = full === i ? null : i;
        btn.textContent = full === i ? 'Back' : 'Full';
        layout();
      };
      label.append(text, btn);
      document.body.append(label);
      labels.push(label);
    });
    layout();
  }

  window.addEventListener('resize', () => setTimeout(layout, 50));
  const first = new URLSearchParams(location.search).get('motion');
  show(MOMENTS.find((m) => m.tab === first) ?? MOMENTS[0]);
}
