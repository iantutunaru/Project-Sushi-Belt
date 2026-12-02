// The second art group's loading (SB-T15-Q4): `art1` (level 1's board) loads before the first tap, `art2` (the later
// dishes, the deluxe dishes, the decor) behind play, in a scene of its own. A way into a screen that needs `art2`
// (a level after 1, Home) goes through `whenArt2`: at once when it is in, else a spinner over the screen until it is.
// No placeholder is ever drawn.
import * as Phaser from 'phaser';
import { gameAudio, MUSIC_KEYS } from '../audio/GameAudio';
import { queueMusic } from '../audio/sounds';
import { Overlay } from '../ui/kit';
import { ART2_READY, artReady, queueArt } from '../view/art';
import { COLOURS, DESIGN_H, DESIGN_W } from '../view/layout';

/** Loads `art2` behind play and tells the game when it is in. Launched by the boot scene; draws nothing. */
export class ArtLoaderScene extends Phaser.Scene {
  constructor() {
    super('artLoader');
  }

  create() {
    if (artReady(this)) {
      this.game.events.emit(ART2_READY);
      this.loadMusic();
      return;
    }
    queueArt(this.load, 'art2');
    this.load.once(Phaser.Loader.Events.COMPLETE, () => {
      this.game.events.emit(ART2_READY);
      this.loadMusic();
    });
    this.load.start();
  }

  /** SB-T09: the two music loops after art2 (not part of the download to the first level, SB-Q13); each starts once in. */
  private loadMusic() {
    const audio = gameAudio(this);
    if (!audio) return;
    queueMusic(this.load);
    // Phaser puts a decoded file in the cache before FILE_COMPLETE; each loop starts as it arrives (not while the game
    // is paused: GameAudio holds it until the resume). COMPLETE asks once more, harmless, and drops the listener.
    const onFile = (key: string) => MUSIC_KEYS.includes(key) && this.time.delayedCall(0, () => audio.musicLoaded());
    this.load.on(Phaser.Loader.Events.FILE_COMPLETE, onFile);
    this.load.once(Phaser.Loader.Events.COMPLETE, () => {
      this.load.off(Phaser.Loader.Events.FILE_COMPLETE, onFile);
      audio.musicLoaded();
    });
    this.load.start();
  }
}

/** Run `go` once `art2` is in; meanwhile a spinner over the scene swallows taps. */
export function whenArt2(scene: Phaser.Scene, go: () => void) {
  if (artReady(scene)) {
    go();
    return;
  }
  const o = new Overlay(scene, 500, 0.35);
  const g = o.add(scene.add.graphics());
  g.setPosition(DESIGN_W / 2, DESIGN_H / 2);
  g.lineStyle(12, COLOURS.ink, 1);
  g.beginPath();
  g.arc(0, 0, 34, 0, Math.PI * 1.4);
  g.strokePath();
  g.lineStyle(6, COLOURS.white, 1);
  g.beginPath();
  g.arc(0, 0, 34, 0, Math.PI * 1.4);
  g.strokePath();
  scene.tweens.add({ targets: g, angle: 360, duration: 900, repeat: -1 });
  scene.game.events.once(ART2_READY, () => {
    if (!scene.sys.isActive()) return;
    o.destroy();
    go();
  });
}
