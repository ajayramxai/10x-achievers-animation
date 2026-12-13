import {staticFile, continueRender, delayRender} from 'remotion';

// Channel palette: dusky, warm/cool split, one accent.
export const C = {
  ink: '#1d1a22',
  paper: '#f3e7cf',
  paperDark: '#e2d0ac',
  accent: '#ff8a3d', // sun / highlight orange
  accentDeep: '#e2622a',
  cold: '#8fb3d9',
  coldDeep: '#4d6f99',
  danger: '#e0483e',
  ok: '#6cc28a',
  skin: '#e2a878',
  skinShade: '#c98a5c',
  hair: '#3a2a22',
  tunic: '#7a5a3a',
  tunicShade: '#5f4429',
  belt: '#3b2c1f',
  white: '#fffaf0',
  grey: '#9a98a3',
};

export const F = {
  display: 'InterDisplayBlack',
  displaySemi: 'InterDisplaySemi',
  body: 'InterBold',
  bodyMed: 'InterMedium',
  serif: 'CaladeaItalic',
  serifReg: 'CaladeaRegular',
  title: 'CormorantBold',
  hand: 'CaveatSemi',
  mono: 'PlexMono',
  thumb: 'AntonX',
  toon: 'LuckiestGuyX',
  ink: 'PatrickHandX',
};

const faces: [string, string][] = [
  [F.display, 'fonts/InterDisplay-Black.otf'],
  [F.displaySemi, 'fonts/InterDisplay-SemiBold.otf'],
  [F.body, 'fonts/Inter-Bold.otf'],
  [F.bodyMed, 'fonts/Inter-Medium.otf'],
  [F.serif, 'fonts/Caladea-Italic.ttf'],
  [F.serifReg, 'fonts/Caladea-Regular.ttf'],
  [F.title, 'fonts/CormorantGaramond.ttf'],
  [F.hand, 'fonts/Caveat.ttf'],
  [F.mono, 'fonts/IBMPlexMono.ttf'],
  [F.thumb, 'fonts/Anton.ttf'],
  [F.toon, 'fonts/LuckiestGuy.ttf'],
  [F.ink, 'fonts/PatrickHand.ttf'],
];

let loaded = false;
export const loadFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const h = delayRender('fonts');
  Promise.all(
    faces.map(([name, file]) => {
      const ff = new FontFace(name, `url(${staticFile(file)})`);
      return ff.load().then((f) => (document as any).fonts.add(f));
    }),
  )
    .then(() => continueRender(h))
    .catch((e) => {
      console.error(e);
      continueRender(h);
    });
};

// Mix two hex colours, t in 0..1
export const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p: number, s: number) => (p >> s) & 255;
  const m = (s: number) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * t);
  return `rgb(${m(16)},${m(8)},${m(0)})`;
};

export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);
