import type { StylePreset } from 'nebula-ds-react-library';

export const GITHUB_URL = 'https://github.com/mattyx96/nebula-ds-react-library';
export const DOCS_URL = 'https://nebula-ds-react-library.irongalaxy.space';
export const SITE_URL = 'https://nebula.irongalaxy.space';
export const MIGRATION_DOC_URL =
  'https://github.com/mattyx96/nebula-ds-react-library/blob/main/docs/MIGRATION.md';

export interface StylePresetMeta {
  id: StylePreset;
  name: string;
  shortLabel: string;
  delta: string;
  cornerSignature: string;
  tagline: string;
  fonts: {
    display: string;
    mono: string;
  };
}

export const STYLE_PRESETS: StylePresetMeta[] = [
  {
    id: 'gemini-orbital',
    name: 'Gemini Orbital',
    shortLabel: 'Gemini Orbital',
    delta: 'Default (2.0)',
    cornerSignature: 'Soft 12px · 22px hull · 40px cap',
    tagline:
      'Cool titanium aerospace surfaces with Exo 2 + Space Mono, launchpad apricot-orange, and orbital teal accents.',
    fonts: {
      display: 'Exo 2',
      mono: 'Space Mono',
    },
  },
  {
    id: 'apollo-ceramic',
    name: 'Apollo Ceramic',
    shortLabel: 'Apollo Ceramic',
    delta: 'Warm ceramic',
    cornerSignature: 'Precision 6px · 14px hull · 32px sweep',
    tagline:
      'Braun SK 4 & Apollo flight-deck polish pairing warm alabaster and anodized slate with Michroma and Instrument Sans.',
    fonts: {
      display: 'Michroma',
      mono: 'Instrument Sans + Fragment Mono',
    },
  },
  {
    id: 'bauhaus-74',
    name: "Bauhaus '74",
    shortLabel: "Bauhaus '74",
    delta: 'Modernist 70s editorial',
    cornerSignature: 'Crisp 4px · 18px hull · 36px arc',
    tagline:
      'Gallery paper and Bakelite black with Space Grotesk, Space Mono, signal vermilion, and cobalt focus rings.',
    fonts: {
      display: 'Space Grotesk',
      mono: 'Space Mono',
    },
  },
  {
    id: 'classic',
    name: 'Classic Nebula (v0.3)',
    shortLabel: 'Classic',
    delta: 'v0.3 baseline',
    cornerSignature: 'Classic 8px · 18px hull · 40px cap',
    tagline:
      'Original v0.3 bone & charcoal palette with Orbitron + Roboto Mono preserved with WCAG AA contrast and UX fixes.',
    fonts: {
      display: 'Orbitron',
      mono: 'Roboto Mono',
    },
  },
];

export const getStylePresetMeta = (id: StylePreset): StylePresetMeta =>
  STYLE_PRESETS.find((item) => item.id === id) ?? STYLE_PRESETS[0];
