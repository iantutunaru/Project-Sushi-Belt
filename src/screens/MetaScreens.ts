// The meta screens opened from Home (rules section 7), drawn with the kit as overlays over the restaurant, so decor
// bought or placed shows behind them at once: the mock Shop (SB-T08-Q10), Collection (SB-T08-Q11), a decor slot's
// sheet (tap a slot on Home), Settings with the reset confirm.
import type * as Phaser from 'phaser';
import type { DishId } from '../core/types';
import { DISHES, DISH_IDS } from '../data/dishes';
import { DECOR, DELUXE, DECOR_SLOTS, type DecorItem, type DecorSlot } from '../meta/economy';
import type { Meta } from '../meta/Meta';
import { owns, type Settings } from '../meta/progress';
import { coinImage, column, MENU, Overlay, panelCorner, TEXT_SIZE, type KitButton } from '../ui/kit';
import { addLook, ART_SCALE, artScale, deluxePlate, plainPlate, shopFrame, UNKNOWN_PLATE } from '../view/art';
import { Sketch } from '../view/sketch';
import { DESIGN_W } from '../view/layout';
import { MessageSheet, SHEET_DEPTH } from './Sheets';

const CX = DESIGN_W / 2;
const INK = '#1b1d2a';
/**
 * The meta screens' panel (SB-T17-Q52): 500 wide, its rows by the menus' rule (`column`, MENU in src/ui/kit.ts), centred
 * on CY; the list cells fill the inner width, `listGap` apart; the close button on the top-right corner.
 */
const PW = 500;
const INNER = PW - 2 * MENU.pad;
const CY = 490;
/** A title line's row height (TEXT_SIZE.title). */
const TITLE_H = 50;
/** A list of n cells of height h: its row height. */
const listH = (n: number, h: number) => n * h + (n - 1) * MENU.listGap;
const SHOP_CELL = 104;
const DISH_CELL = 96;
const DECOR_CELL = 112;
/** Decor cells side by side: their width and their centres' distance. */
const DECOR_W = (INNER - MENU.listGap) / 2;
const DECOR_STEP = DECOR_W + MENU.listGap;
const TAB = { w: 180, h: 62, gap: 24 };

/** What every meta screen needs. */
export interface ScreenCtx {
  scene: Phaser.Scene;
  tex: number;
  meta: Meta;
}

/** A screen with a panel, a close button and a body that is rebuilt after every change. */
abstract class MetaScreen {
  protected overlay: Overlay;
  private body: Phaser.GameObjects.GameObject[] = [];

  constructor(
    protected ctx: ScreenCtx,
    private onClose: () => void,
    /** The panel's height, from `column`. */
    panelH: number,
    /** The panel's width: the lists' 500, or the widest row plus the margin a side (SB-T17-Q59). */
    panelW: number = PW,
  ) {
    this.overlay = new Overlay(ctx.scene, SHEET_DEPTH.menu, 0.5);
    this.overlay.panel(ctx.tex, CX, CY, panelW, panelH);
    const c = panelCorner(CX, CY, panelW, panelH);
    this.overlay.button(ctx.tex, { id: 'close', x: c.x, y: c.y, w: 60, h: 60, round: true, icon: 'close', role: 'danger', onTap: () => this.close() });
  }

  close() {
    this.overlay.destroy();
    this.onClose();
  }

  /** Clear the body and draw it again. */
  protected rebuild() {
    for (const o of this.body) o.destroy();
    this.body = [];
    this.build();
  }

  protected keep<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.body.push(o);
    return this.overlay.add(o);
  }

  protected button(...args: Parameters<Overlay['button']>): KitButton {
    const b = this.overlay.button(...args);
    this.body.push(b.root);
    return b;
  }

  /** The screen's title, in its row from `column`; kept through rebuilds (not part of the body). */
  protected title(top: number, s: string) {
    this.overlay.text(this.ctx.tex, CX, top + TITLE_H / 2, s, TEXT_SIZE.title, INK);
  }

  protected text(x: number, y: number, s: string, size: number, colour = INK) {
    return this.keep(this.overlay.text(this.ctx.tex, x, y, s, size, colour));
  }

  protected abstract build(): void;
}

/** A coin price on a buy button: the label, with the coin icon drawn in. */
const priceLabel = (n: number) => `${n}`;

/** The mock shop: three coin packs and No ads at made-up prices; a tap opens the "no payment is taken" sheet. */
export class ShopScreen extends MetaScreen {
  private listTop: number;

  constructor(ctx: ScreenCtx, onClose: () => void) {
    const { tops, h } = column([TITLE_H, listH(ctx.meta.packs.length, SHOP_CELL)], CY);
    super(ctx, onClose, h);
    this.listTop = tops[1];
    ctx.meta.shopOpened();
    this.title(tops[0], 'Shop');
    this.build();
  }

  protected build() {
    const { meta, tex, scene } = this.ctx;
    meta.packs.forEach((pack, i) => {
      const y = this.listTop + i * (SHOP_CELL + MENU.listGap) + SHOP_CELL / 2;
      this.keep(cell(scene, tex, CX - INNER / 2, y - SHOP_CELL / 2, INNER, SHOP_CELL, 18));
      // The name and its line centred in the cell's left part, the price button in its right part.
      this.text(CX - 76, y - 18, pack.name, TEXT_SIZE.body).setOrigin(0.5);
      if (pack.coins > 0) {
        this.keep(coinImage(scene, CX - 136, y + 22, 13));
        this.text(CX - 116, y + 22, pack.coins.toLocaleString('en-US'), TEXT_SIZE.small).setOrigin(0, 0.5);
      } else {
        this.text(CX - 76, y + 22, 'x2 and Continue at once', TEXT_SIZE.tiny).setOrigin(0.5);
      }
      const owned = meta.packOwned(pack.id);
      this.button(tex, { id: `pack:${pack.id}`, x: CX + INNER / 2 - 18 - 70, y, w: 140, h: 66, label: owned ? 'Owned' : pack.price, role: owned ? 'off' : 'go', textSize: TEXT_SIZE.body, onTap: () => {
        if (owned) return;
        new MessageSheet(scene, tex, 'Portfolio demo: no payment is taken.', [{ id: 'demoOk', label: 'OK', role: 'go', onTap: () => {
          meta.grantPack(pack.id);
          this.rebuild();
        } }]);
      } }).setEnabled(!owned);
    });
  }
}

/** A list cell's light rounded ground, baked (src/view/sketch.ts). */
function cell(scene: Phaser.Scene, tex: number, x: number, y: number, w: number, h: number, r: number) {
  const s = new Sketch(scene, { x: x - 2, y: y - 2, w: w + 4, h: h + 4 }, tex);
  s.g.fillStyle(0xe8dcc4, 1);
  s.g.fillRoundedRect(x, y, w, h, r);
  return s.commit().image;
}

/** One decor option: its look, its name, and Buy (price), Place or Placed. Used by Collection and the slot sheet. */
function decorCell(ctx: ScreenCtx, overlay: Overlay, item: DecorItem, x: number, y: number, after: () => void, body: Phaser.GameObjects.GameObject[]) {
  const { scene, tex, meta } = ctx;
  const g = cell(scene, tex, x - DECOR_W / 2, y - DECOR_CELL / 2, DECOR_W, DECOR_CELL, 16);
  overlay.add(g);
  body.push(g);
  // The item's sprite fitted into the cell's left part (84 x 84 design px), no larger than twice its slot size.
  // Centred whatever its pivot; the runners show flat (SB-T17-Q34: `shopFrame`), not as they lie on the counter.
  const img = addLook(scene, x - 56, y, shopFrame(item.id)).setOrigin(0.5);
  const sc = artScale(shopFrame(item.id));
  const k = Math.min(2, 84 / (img.width * sc), 84 / (img.height * sc));
  overlay.add(img.setScale(k * sc));
  body.push(img);
  const name = overlay.text(tex, x + 42, y + 38, item.name, TEXT_SIZE.tiny, INK);
  body.push(name);
  const p = meta.progress;
  const owned = owns(p, item.id);
  const placed = p.placed[item.slot] === item.id;
  const label = placed ? 'Placed' : owned ? 'Place' : priceLabel(item.price);
  const affordable = owned || p.coins >= item.price;
  const b = overlay.button(tex, { id: `item:${item.id}`, x: x + 42, y: y - 12, w: 104, h: 54, label, icon: owned ? undefined : 'coin', role: placed ? 'off' : 'go', textSize: TEXT_SIZE.small + 2, onTap: () => {
    if (owned) meta.place(item.id);
    else meta.buy(item.id);
    after();
  } });
  b.setEnabled(!placed && affordable);
  body.push(b.root);
}

/** Collection: Dishes (plain and deluxe, deluxe for coins) and Decor (buy and place), SB-T08-Q11. */
export class CollectionScreen extends MetaScreen {
  private tab: 'dishes' | 'decor' = 'dishes';
  private extra: Phaser.GameObjects.GameObject[] = [];
  private tabY: number;
  private listTop: number;

  constructor(ctx: ScreenCtx, onClose: () => void, tab: 'dishes' | 'decor' = 'dishes') {
    // One panel for both tabs, as tall as the longer list (the dishes).
    const list = Math.max(listH(DISH_IDS.length, DISH_CELL), listH(DECOR_SLOTS.length, DECOR_CELL));
    const { tops, h } = column([TAB.h + 5, list], CY);
    super(ctx, onClose, h);
    this.tabY = tops[0] + TAB.h / 2;
    this.listTop = tops[1];
    this.tab = tab;
    this.build();
  }

  protected rebuild() {
    for (const o of this.extra) o.destroy();
    this.extra = [];
    super.rebuild();
  }

  protected build() {
    const { tex } = this.ctx;
    const dx = (TAB.w + TAB.gap) / 2;
    this.button(tex, { id: 'tabDishes', x: CX - dx, y: this.tabY, w: TAB.w, h: TAB.h, label: 'Dishes', role: this.tab === 'dishes' ? 'go' : 'main', textSize: TEXT_SIZE.body, onTap: () => this.show('dishes') });
    this.button(tex, { id: 'tabDecor', x: CX + dx, y: this.tabY, w: TAB.w, h: TAB.h, label: 'Decor', role: this.tab === 'decor' ? 'go' : 'main', textSize: TEXT_SIZE.body, onTap: () => this.show('decor') });
    if (this.tab === 'dishes') this.dishes();
    else this.decor();
  }

  private show(tab: 'dishes' | 'decor') {
    this.tab = tab;
    this.rebuild();
  }

  private dishes() {
    const { scene, tex, meta } = this.ctx;
    const met = meta.met;
    DISH_IDS.forEach((dish: DishId, i) => {
      const y = this.listTop + i * (DISH_CELL + MENU.listGap) + DISH_CELL / 2;
      this.keep(cell(scene, tex, CX - INNER / 2, y - DISH_CELL / 2, INNER, DISH_CELL, 16));
      const known = met.has(dish);
      const deluxe = DELUXE.find((d) => d.dish === dish)!;
      const img = (key: string, x: number) => this.keep(addLook(scene, x, y + 4, key).setScale(0.7 * ART_SCALE));
      img(known ? plainPlate(dish) : UNKNOWN_PLATE, CX - 170);
      img(known ? deluxePlate(dish) : UNKNOWN_PLATE, CX - 104);
      if (!known) {
        this.text(CX + 40, y, '?', TEXT_SIZE.title);
        return;
      }
      // The deluxe name over the plain one, in the space between the plates and the button.
      this.text(CX + 4, y - 14, deluxe.name, TEXT_SIZE.small).setWordWrapWidth(140).setLineSpacing(-4);
      this.text(CX + 4, y + 28, DISHES[dish].name, TEXT_SIZE.tiny, '#6b5a44');
      const owned = owns(meta.progress, deluxe.id);
      this.button(tex, { id: `item:${deluxe.id}`, x: CX + INNER / 2 - 12 - 58, y, w: 116, h: 58, label: owned ? 'Owned' : priceLabel(deluxe.price), icon: owned ? undefined : 'coin', role: owned ? 'off' : 'go', textSize: TEXT_SIZE.small + 2, onTap: () => {
        meta.buy(deluxe.id);
        this.rebuild();
      } }).setEnabled(!owned && meta.coins >= deluxe.price);
    });
  }

  private decor() {
    DECOR_SLOTS.forEach((slot, i) => {
      const y = this.listTop + i * (DECOR_CELL + MENU.listGap) + DECOR_CELL / 2;
      DECOR.filter((d) => d.slot === slot).forEach((item, k, all) => {
        decorCell(this.ctx, this.overlay, item, CX + (k - (all.length - 1) / 2) * DECOR_STEP, y, () => this.rebuild(), this.extra);
      });
    });
  }
}

/** A decor slot's sheet, opened by tapping the slot on Home: its options with Buy, Place or Placed. */
export class SlotSheet extends MetaScreen {
  private extra: Phaser.GameObjects.GameObject[] = [];

  constructor(
    ctx: ScreenCtx,
    private slot: DecorSlot,
    onClose: () => void,
  ) {
    super(ctx, onClose, column([DECOR_CELL], CY).h);
    this.build();
  }

  protected rebuild() {
    for (const o of this.extra) o.destroy();
    this.extra = [];
    super.rebuild();
  }

  protected build() {
    DECOR.filter((d) => d.slot === this.slot).forEach((item, k, all) => {
      decorCell(this.ctx, this.overlay, item, CX + (k - (all.length - 1) / 2) * DECOR_STEP, CY, () => this.rebuild(), this.extra);
    });
  }
}

/** Settings: sound, music, haptics, reset progress (asks once, SB-T08-Q12). */
const SET_ROW = 64;
const RESET = { w: 300, h: 70 };
/** A setting's toggle; the name ends right of the centre line by the same gap the toggle starts left of it. */
const TOGGLE = { w: 130, gap: 14 };

export class SettingsScreen extends MetaScreen {
  private tops!: number[];

  constructor(
    ctx: ScreenCtx,
    onClose: () => void,
    private onReset: () => void,
    /** A switch changed (the sound and music take it at once, SB-T09 Done when 5). */
    private onSwitch: (key: keyof Settings) => void,
  ) {
    const { tops, h } = column([TITLE_H, SET_ROW, SET_ROW, SET_ROW, SET_ROW, RESET.h + 5], CY);
    super(ctx, onClose, h, RESET.w + 2 * MENU.pad);
    this.tops = tops;
    this.title(tops[0], 'Settings');
    this.build();
  }

  protected build() {
    const { tex, meta, scene } = this.ctx;
    const rows = [
      ['sound', 'Sound'],
      ['music', 'Music'],
      ['haptics', 'Haptics'],
      // SB-T16-Q8: off means no camera shake, no confetti, no idle motion, thinner bursts.
      ['motion', 'Motion'],
    ] as const;
    rows.forEach(([key, name], i) => {
      const y = this.tops[1 + i] + SET_ROW / 2;
      // The name and its toggle as one group centred on the panel: name ending at the centre, toggle after it.
      this.text(CX - TOGGLE.gap, y, name, TEXT_SIZE.body + 4).setOrigin(1, 0.5);
      const on = meta.progress.settings[key];
      this.button(tex, { id: `set:${key}`, x: CX + TOGGLE.gap + TOGGLE.w / 2, y, w: TOGGLE.w, h: SET_ROW, label: on ? 'On' : 'Off', role: on ? 'go' : 'off', textSize: TEXT_SIZE.body, onTap: () => {
        meta.setSetting(key, !on);
        this.onSwitch(key);
        this.rebuild();
      } });
    });
    this.button(tex, { id: 'reset', x: CX, y: this.tops[5] + RESET.h / 2, w: RESET.w, h: RESET.h, label: 'Reset progress', role: 'danger', textSize: TEXT_SIZE.body + 2, onTap: () => {
      new MessageSheet(scene, tex, 'Clear all progress? This cannot be undone.', [
        { id: 'confirmKeep', label: 'Keep', role: 'main', onTap: () => undefined },
        { id: 'confirmClear', label: 'Clear', role: 'danger', onTap: () => this.onReset() },
      ]);
    } });
  }
}
