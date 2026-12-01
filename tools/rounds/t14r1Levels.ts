// SB-T14 round 1's tap files all say L1: the logger labelled each play with the level the link opened, not the one
// played after Next (fixed after the round in src/scenes/LevelScene.ts). The level each file was played on, found by
// replaying it on every table level and keeping the one whose taps, end and end tick match (tools/tap_match.probe.ts).
// File name to level number. Every file matched exactly one level: the user played 1 to 20 in order and won each.
// Plays 7, 9 and 21 sent no file (a Retry from Pause sends none): restarts of levels 7, 8 and 19. Level 20's play
// sent two files (left when the page was hidden, then won); the reader keeps the last. The PC file (L15, left at 0 s,
// one missed click) is not a play.
export const T14R1_LEVELS: Record<string, number> = {
  '2026-12-01T09-54-29_t14r1_L1_p1_iOS-Chrome-158.0.8127.35.json': 1,
  '2026-12-01T09-54-36_t14r1_L1_p2_iOS-Chrome-158.0.8127.35.json': 2,
  '2026-12-01T09-54-48_t14r1_L1_p3_iOS-Chrome-158.0.8127.35.json': 3,
  '2026-12-01T09-55-10_t14r1_L1_p4_iOS-Chrome-158.0.8127.35.json': 4,
  '2026-12-01T09-55-21_t14r1_L1_p5_iOS-Chrome-158.0.8127.35.json': 5,
  '2026-12-01T09-55-52_t14r1_L1_p6_iOS-Chrome-158.0.8127.35.json': 6,
  '2026-12-01T09-57-26_t14r1_L1_p8_iOS-Chrome-158.0.8127.35.json': 7,
  '2026-12-01T09-58-56_t14r1_L1_p10_iOS-Chrome-158.0.8127.35.json': 8,
  '2026-12-01T09-59-49_t14r1_L1_p11_iOS-Chrome-158.0.8127.35.json': 9,
  '2026-12-01T10-00-52_t14r1_L1_p12_iOS-Chrome-158.0.8127.35.json': 10,
  '2026-12-01T10-01-57_t14r1_L1_p13_iOS-Chrome-158.0.8127.35.json': 11,
  '2026-12-01T10-02-54_t14r1_L1_p14_iOS-Chrome-158.0.8127.35.json': 12,
  '2026-12-01T10-04-00_t14r1_L1_p15_iOS-Chrome-158.0.8127.35.json': 13,
  '2026-12-01T10-05-14_t14r1_L1_p16_iOS-Chrome-158.0.8127.35.json': 14,
  '2026-12-01T10-06-28_t14r1_L1_p17_iOS-Chrome-158.0.8127.35.json': 15,
  '2026-12-01T10-07-34_t14r1_L1_p18_iOS-Chrome-158.0.8127.35.json': 16,
  '2026-12-01T10-08-34_t14r1_L1_p19_iOS-Chrome-158.0.8127.35.json': 17,
  '2026-12-01T10-09-48_t14r1_L1_p20_iOS-Chrome-158.0.8127.35.json': 18,
  '2026-12-01T10-12-43_t14r1_L1_p22_iOS-Chrome-158.0.8127.35.json': 19,
  '2026-12-01T10-13-09_t14r1_L1_p23_iOS-Chrome-158.0.8127.35.json': 20,
  '2026-12-01T10-18-49_t14r1_L1_p23_iOS-Chrome-158.0.8127.35.json': 20,
};
