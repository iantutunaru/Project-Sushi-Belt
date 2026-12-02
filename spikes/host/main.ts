// A stand-in for a feed portal or itch.io: embeds a spike in a cross-origin iframe (same PC, other port, so
// another origin) and can hide it or scroll it out of view. Ports: dev host 5174 embeds 5173; preview host
// 4174 embeds 4173. Query: ?page=pixi|phaser|probe|game, ?port=NNNN to override, ?allow=0 to drop the allow list.
// SB-T11: page=game embeds the game itself (the root of the other port), for the frame rows of its phone round.

const params = new URLSearchParams(location.search);
const page = params.get('page') ?? 'pixi';
const pairs: Record<string, string> = { '5174': '5173', '4174': '4173' };
const port = params.get('port') ?? pairs[location.port] ?? '5173';
const withAllow = params.get('allow') !== '0';

const frame = document.getElementById('frame') as HTMLIFrameElement;
const card = document.getElementById('card')!;
const src =
  page === 'game'
    ? `${location.protocol}//${location.hostname}:${port}/`
    : `${location.protocol}//${location.hostname}:${port}${location.pathname.replace(/host\/(index\.html)?$/, '')}${page}/`;
if (withAllow) frame.setAttribute('allow', 'autoplay; fullscreen');
frame.src = src;

const pages = document.getElementById('pages')!;
for (const p of ['game', 'pixi', 'phaser', 'probe']) {
  for (const allow of [true, false]) {
    const a = document.createElement('a');
    const q = new URLSearchParams(params);
    q.set('page', p);
    if (allow) q.delete('allow');
    else q.set('allow', '0');
    a.href = `?${q}`;
    a.textContent = allow ? p : `${p} (no allow)`;
    if (p === page && allow === withAllow) a.className = 'on';
    pages.appendChild(a);
  }
}
document.getElementById('note')!.textContent = `iframe: ${src} | allow="${frame.getAttribute('allow') ?? ''}"`;

const on = (id: string, fn: () => void) => document.getElementById(id)!.addEventListener('click', fn);
on('hideDisplay', () => card.classList.add('hidden-display'));
on('hideVis', () => card.classList.add('hidden-visibility'));
// SB-T11: a tap on this page blurs the frame, which pauses the game by itself; this hide comes 5 s after the tap, so
// the player can resume the game first and the hide alone is tested.
on('hideLater', () => setTimeout(() => card.classList.add('hidden-display'), 5000));
on('show', () => card.classList.remove('hidden-display', 'hidden-visibility'));
on('scrollOut', () => window.scrollTo({ top: card.offsetTop + card.offsetHeight + 40, behavior: 'smooth' }));
on('scrollBack', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
