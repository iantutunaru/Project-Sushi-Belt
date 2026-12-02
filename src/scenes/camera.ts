// Every scene shows the 540x960 design fitted into the window, centred, at device pixels (SB-T04).
import type * as Phaser from 'phaser';
import { MOTION } from '../fx/motion';
import { DESIGN_H, DESIGN_W, fitDesign } from '../view/layout';

/** Fit the camera now and on every resize, until the scene shuts down. */
export function fitCamera(scene: Phaser.Scene, dpr: number) {
  const fit = () => {
    const f = fitDesign(window.innerWidth, window.innerHeight);
    const cam = scene.cameras.main;
    cam.setZoom(f.scale * dpr);
    cam.centerOn(DESIGN_W / 2, DESIGN_H / 2);
  };
  fit();
  scene.scale.on('resize', fit);
  scene.events.once('shutdown', () => scene.scale.off('resize', fit));
}

/** Texture scale: textures are drawn this many times larger than design size and shown scaled down, so they stay
 * sharp at device pixels on the biggest likely zoom (fit scale x device pixel ratio). */
export function textureScale(dpr: number) {
  const f = fitDesign(window.innerWidth, window.innerHeight);
  return Math.max(1, Math.ceil(f.scale * dpr));
}

// SB-T16 (Done when 4): a quick fade between levels and between Home and a level, through the ink of the kit's outlines.
const FADE_RGB = [0x1b, 0x1d, 0x2a] as const;
/** Scenes on their way out: a second tap during the fade does not start a second scene. */
const leaving = new WeakSet<Phaser.Scene>();

/** The scene fades in from the ink colour as it starts. */
export function fadeIn(scene: Phaser.Scene) {
  leaving.delete(scene);
  scene.input.enabled = true;
  const ms = MOTION.ui.fadeInMs;
  if (ms > 0) scene.cameras.main.fadeIn(ms, ...FADE_RGB);
}

/** The scene fades out to the ink colour, then `go` starts the next one. A call while it is fading out is ignored. */
export function leave(scene: Phaser.Scene, go: () => void) {
  if (leaving.has(scene)) return;
  leaving.add(scene);
  // Nothing on the screen takes a tap while it fades out: a button tapped then would act on a scene already leaving
  // (Resume after Restart, Continue after Retry; SB-T16's fresh read). `fadeIn` turns input on again.
  scene.input.enabled = false;
  const ms = MOTION.ui.fadeOutMs;
  if (ms <= 0) {
    go();
    return;
  }
  const cam = scene.cameras.main;
  cam.once('camerafadeoutcomplete', go);
  cam.fadeOut(ms, ...FADE_RGB);
}
