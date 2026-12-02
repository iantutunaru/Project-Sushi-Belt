// SB-T19's option sheets place the candidates where the game draws them: this probe writes the game's own geometry
// (belt points with scale and angle, the seats, the door, the chef's bubble, the pair, the held scale) to
// art/work/t19/layout.json for art/pipeline/t19_sheet.py. Run: npm run probe -- tools/t19_layout.probe.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { CHEF, DOOR, PAIR, PLATE_R, SEATS } from '../src/view/layout';
import { BOARD_TOP, beltScreen, WALL_FOOT_Y } from '../src/view/world';

test('t19 layout', () => {
  const belt = [];
  for (let i = 0; i < 200; i++) {
    const f = i / 200;
    const p = beltScreen(f);
    const a = beltScreen(f - 0.002);
    const b = beltScreen(f + 0.002);
    belt.push({ f, x: p.x, y: p.y, s: p.s, ang: Math.atan2(b.y - a.y, b.x - a.x) });
  }
  const out = {
    belt,
    seats: SEATS,
    door: DOOR,
    chef: CHEF,
    pair: PAIR,
    plateR: PLATE_R,
    heldScale: 0.81, // src/view/ChefView.ts HELD_SCALE (SB-T19-Q10, was 0.62)
    anger: { dx: 46, dy: -159 }, // src/view/CustomersView.ts ANGER
    boardTop: BOARD_TOP,
    wallFoot: WALL_FOOT_Y,
  };
  mkdirSync('art/work/t19', { recursive: true });
  writeFileSync('art/work/t19/layout.json', JSON.stringify(out, null, 1));
});
