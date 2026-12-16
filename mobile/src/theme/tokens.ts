// The one place for every color, size and motion value. Components read from here; no one-off styles.
// Colors are the approved Graphite palette (Nov 2026). Text colors meet WCAG AA on bg and card.

export const color = {
  bg: '#000000',
  card: '#131313',
  card2: '#1C1C1C',
  line: '#1F1F1F',
  line2: '#2E2E2E',
  txt: '#F4F2EE',
  mid: '#8F8B84', // secondary text, 6.1:1 on card
  dim: '#87837C', // was #55524D (2.4:1, too faint). Lowest gray that passes AA on card2
  sand: '#DCC7A3', // the one accent
  ink: '#16130E', // text on sand
  warn: '#E0A458',
  bad: '#E5675B',
  good: '#8FB38A',
} as const;

export const font = {
  family: 'Hanken Grotesk',
  size: { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, xxl: 28 }, // inputs stay at md or larger
  weight: { regular: '400', medium: '500', semibold: '600', bold: '700' },
  line: { tight: 1.15, normal: 1.4 },
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 10, md: 14, lg: 22, pill: 999 } as const;

export const size = { tap: 44 } as const; // minimum tap target

// Springs for Reanimated withSpring. Interruptible by design.
export const motion = {
  press: { damping: 20, stiffness: 400, mass: 0.6 }, // quick scale-down on press
  sheet: { damping: 28, stiffness: 260, mass: 1 }, // sheets and pop-ups
  pressScale: 0.97,
  fast: 150, // ms, for the few fades that are not springs
} as const;
