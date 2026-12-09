// YBZ Design System tokens for Tailwind v3. Colours read the CSS variables in
// src/style/ybz-tokens.css (dark on :root, light on :root.light), so one class
// covers both themes. Class names match the system's Tailwind v4 theme
// (bg-surface-card, text-text-muted, rounded-control, text-headline ...).
// No opacity modifiers and no dark: variants: the system uses grey tokens, never faded colours.
import type { Config } from 'tailwindcss';

const c = (slot: string) => `var(--c-${slot})`;
const ui = 'var(--ybz-font-family-ui)';

const type = (size: string, weight: number, tracking: string, lineHeight?: string): [string, Record<string, string>] => [
  size,
  { fontWeight: String(weight), letterSpacing: tracking, ...(lineHeight ? { lineHeight } : {}) },
];

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Grounds
        'bg-page': c('bg'),
        'bg-recessed': c('bg'),
        'surface-chrome': c('surface-1'),
        'surface-card': c('surface-2'),
        'state-hover': c('hover'),
        'state-active': c('active'),
        // Edges
        'border-default': c('border'),
        'border-subtle': c('border-sub'),
        'border-input': c('border-in'),
        // Text tiers
        'text-primary': c('text-1'),
        'text-secondary': c('text-2'),
        'text-tertiary': c('text-3'),
        'text-muted': c('text-4'),
        'text-ghost': c('text-5'),
        'text-disabled': c('text-6'),
        'text-placeholder': c('text-6'),
        'icon-active': c('text-1'),
        'icon-inactive': c('text-5'),
        // Actions and states
        'action-bg': c('btn-bg'),
        'action-text': c('btn-text'),
        'error-border': c('error'),
        'error-text': c('error-text'),
        'focus-ring': c('text-1'),
        scrim: c('scrim'),
        // Beach Today extension (src/style/beach-today.css)
        'chart-bar': 'var(--bt-chart-bar)',
        'chart-bar-best': 'var(--bt-chart-bar-best)',
        'wave-line': 'var(--bt-wave-line)',
      },
      fontFamily: {
        sans: [ui],
        mono: ['var(--ybz-font-family-mono)'],
      },
      fontSize: {
        headline: type('2rem', 700, '-0.04em', '1.1'),
        'headline-mobile': type('1.5rem', 700, '-0.04em', '1.15'),
        heading: type('1.5rem', 700, '-0.04em', '1.2'),
        display: type('1.6rem', 700, '-0.03em', '1.15'),
        'display-mobile': type('1.35rem', 700, '-0.03em', '1.2'),
        title: type('1rem', 600, '-0.01em', '1.35'),
        value: type('0.9rem', 400, '0em', '1.5'),
        body: type('0.8rem', 400, '0em', '1.5'),
        tab: type('0.8rem', 500, '-0.01em', '1.3'),
        caption: type('0.75rem', 400, '0em', '1.5'),
        label: type('0.7rem', 500, '0.12em', '1.3'),
        'app-title': type('0.7rem', 600, '0.12em', '1.3'),
        micro: type('0.65rem', 600, '0.12em', '1.3'),
        'tab-bar': type('0.6rem', 500, '0em', '1.2'),
        button: type('0.875rem', 600, '-0.01em', '1.25'),
        'button-ghost': type('0.8rem', 500, '0em', '1.25'),
        input: type('1rem', 400, '0em', '1.4'),
        textarea: type('0.85rem', 400, '0em', '1.6'),
        code: type('0.75rem', 400, '0em', '1.5'),
        // Beach Today extension: the one big number on the detail screen (score).
        score: type('4rem', 700, '-0.04em', '1'),
      },
      letterSpacing: {
        headline: '-0.04em',
        display: '-0.03em',
        ui: '-0.01em',
        label: '0.12em',
      },
      borderRadius: {
        chip: '6px',
        tab: '8px',
        control: '10px',
        card: '16px',
        'card-mobile': '12px',
        pill: '9999px',
      },
      spacing: {
        'panel-top': '48px',
        'panel-x': '40px',
        'panel-top-mobile': '28px',
        'panel-x-mobile': '20px',
        'panel-bottom-mobile': '32px',
        'card-padding': '1.5rem',
        'card-padding-mobile': '1.1rem',
        'stack-xs': '4px',
        'stack-sm': '8px',
        'stack-md': '12px',
        'stack-lg': '16px',
        'stack-xl': '24px',
        'stack-2xl': '32px',
        control: '40px',
        'touch-target': '44px',
        'touch-target-min': '36px',
        'icon-sm': '14px',
        'icon-button': '16px',
        'icon-md': '18px',
        topbar: '56px',
      },
      maxWidth: {
        panel: '400px',
        'panel-wide': '560px',
        // Beach Today extension: one centred column for every screen.
        flow: '760px',
      },
      minHeight: {
        control: '40px',
        'touch-target': '44px',
        'touch-target-min': '36px',
      },
      zIndex: {
        raised: '10',
        sheet: '50',
        dialog: '70',
      },
      transitionDuration: {
        hover: 'var(--ybz-motion-duration-hover)',
        focus: 'var(--ybz-motion-duration-focus)',
        theme: 'var(--ybz-motion-duration-theme)',
        tab: 'var(--ybz-motion-duration-tab)',
        dialog: 'var(--ybz-motion-duration-dialog)',
        layout: 'var(--ybz-motion-duration-layout)',
      },
      transitionTimingFunction: {
        standard: 'ease',
        enter: 'ease-out',
        exit: 'ease-in',
        move: 'ease-in-out',
      },
    },
  },
  plugins: [],
} satisfies Config;
