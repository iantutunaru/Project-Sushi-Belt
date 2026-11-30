// Library-free probe for the iPhone questions in docs/research/iphone-web.md: which first gesture unlocks
// Web Audio (pointerup, touchend or click), whether sound plays with the ringer off, and the AudioContext
// state after a lock or an app switch. Reload the page between gesture tests: once unlocked, it stays unlocked.
import { Hud } from '../shared/hud';
import './probe.css';

let ctx: AudioContext | null = null;
const hud = new Hud({ lib: 'probe', version: 'webaudio', audioState: () => (ctx ? ctx.state : 'none') });

function beep(freq = 660) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.25, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.32);
}

function unlockVia(eventName: string) {
  const created = !ctx;
  if (!ctx) {
    ctx = new AudioContext();
    ctx.addEventListener('statechange', () => hud.log('ctx-statechange', ctx!.state));
  }
  const before = ctx.state;
  void ctx.resume().then(
    () => hud.log('resume-resolved', `${eventName}: ${ctx!.state}`),
    (e) => hud.log('resume-rejected', `${eventName}: ${String(e)}`),
  );
  beep();
  setTimeout(() => hud.log('gesture-result', `${eventName}: created=${created} before=${before} after300ms=${ctx!.state}`), 300);
}

const panel = document.getElementById('probe')!;
function button(label: string, eventName: string, fn: () => void) {
  const b = document.createElement('button');
  b.textContent = label;
  b.addEventListener(eventName, (e) => {
    e.stopPropagation();
    fn();
  });
  panel.appendChild(b);
}

button('Unlock on pointerup', 'pointerup', () => unlockVia('pointerup'));
button('Unlock on touchend', 'touchend', () => unlockVia('touchend'));
button('Unlock on click', 'click', () => unlockVia('click'));
button('Beep (click)', 'click', () => {
  hud.log('beep', ctx ? ctx.state : 'no context');
  beep(880);
});
button('Resume + beep (touchend)', 'touchend', () => unlockVia('touchend-again'));
button('Resume + beep (mouse)', 'mouseup', () => unlockVia('mouseup'));
button('Reload page', 'click', () => location.reload());

document.addEventListener('visibilitychange', () => hud.log('visibilitychange', `${document.visibilityState}, ctx ${ctx?.state ?? 'none'}`));
window.addEventListener('pagehide', (e) => hud.log('pagehide', `persisted=${e.persisted}, ctx ${ctx?.state ?? 'none'}`));
window.addEventListener('pageshow', (e) => hud.log('pageshow', `persisted=${e.persisted}, ctx ${ctx?.state ?? 'none'}`));
window.addEventListener('blur', () => hud.log('blur', `ctx ${ctx?.state ?? 'none'}`));
window.addEventListener('focus', () => hud.log('focus', `ctx ${ctx?.state ?? 'none'}`));
