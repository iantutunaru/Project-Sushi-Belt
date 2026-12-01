// Every scene shows the 540x960 design fitted into the window, centred, at device pixels (SB-T04).
import type * as Phaser from 'phaser';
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
