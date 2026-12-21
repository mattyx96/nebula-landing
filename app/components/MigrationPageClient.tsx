'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeftIcon, MoonIcon, SunIcon } from '@heroicons/react/24/solid';
import {
  Button,
  Grid,
  Horizon,
  Panel,
  PanelActionGroup,
  Text,
  ThemeProvider,
  useTheme,
} from 'nebula-ds-react-library';
import {
  DOCS_URL,
  GITHUB_URL,
  MIGRATION_DOC_URL,
} from '../lib/stylePresets';

const THEME_BRIDGE_SNIPPET = `import { ThemeProvider, FlashProvider, ToastProvider } from 'nebula-ds-react-library';
import 'nebula-ds-react-library/style';

// Keep the v0.3 bone & Orbitron palette while migrating incrementally:
<ThemeProvider theme="light" stylePreset="classic" target="document">
  <FlashProvider>
    <ToastProvider placement="bottom-end">
      {children}
    </ToastProvider>
  </FlashProvider>
</ThemeProvider>`;

const BEFORE_FRAME_PANEL = `import { Button, FramePanel, IconButton } from 'nebula-ds-react-library';

<FramePanel
  title="Ship status"
  renderHeader={<Button size="S" variant="standard" text="Export" />}
  renderSide={
    <IconButton size="S" variant="standard" rounded="LTop" icon={<CogIcon />} />
  }
  renderFooter={
    <>
      <Button size="S" variant="standard" text="Reset" />
      <Button size="S" variant="filled" rounded="RBottom" text="Save" />
    </>
  }
>
  {content}
</FramePanel>`;

const AFTER_PANEL = `import { Panel, PanelActionGroup } from 'nebula-ds-react-library';

<Panel
  surface="elevated"
  title="Ship status"
  headerActions={
    <PanelActionGroup
      items={[{ id: 'export', label: 'Export', variant: 'outlined', onClick: onExport }]}
    />
  }
  leftSideActions={
    <PanelActionGroup
      orientation="vertical"
      items={[{ id: 'settings', label: 'Settings', icon: <CogIcon />, iconOnly: true, rounded: 'L' }]}
    />
  }
  footerActions={
    <PanelActionGroup
      items={[
        { id: 'reset', label: 'Reset', onClick: onReset },
        { id: 'save', label: 'Save', variant: 'filled', onClick: onSave },
      ]}
    />
  }
>
  {content}
</Panel>`;

const INSTALL_AND_FONTS_SNIPPET = `# 1. Upgrade package & React 19 peer dependencies
npm install nebula-ds-react-library@latest react@^19 react-dom@^19 \\
  @heroicons/react class-variance-authority clsx

# 2. Load Google Fonts in <head> for the built-in presets
<link
  href="https://fonts.googleapis.com/css2?family=Exo+2:wght@500;600;700&family=Fragment+Mono:ital@0;1&family=Instrument+Sans:wght@400;500;600;700&family=Michroma&family=Orbitron:wght@400..900&family=Roboto+Mono:ital,wght@0,400..700;1,400..700&family=Space+Grotesk:wght@500;600;700&family=Space+Mono:wght@400;700&display=swap"
  rel="stylesheet"
/>`;

const PROP_MAPPING = [
  {
    from: 'FramePanel / FrameConnector / FrameConnectorNode',
    to: 'Panel + PanelActionGroup (removed legacy wrappers)',
  },
  {
    from: 'Paper',
    to: 'Panel (renamed in 0.3.0; Paper remains a deprecated alias in 1.0.1)',
  },
  {
    from: 'title / renderTitle',
    to: 'title + optional titlePlacement="outside" | "inside"',
  },
  {
    from: 'renderHeader / renderSideHeader',
    to: 'headerActions (docked top-right on the title row)',
  },
  {
    from: 'renderSide / inverse',
    to: 'leftSideActions / rightSideActions (auto-folds into header menu < 768px)',
  },
  {
    from: 'renderFooter',
    to: 'footerActions + optional footerAlign="right" | "left"',
  },
  {
    from: 'round="lg" | "xs" | "no" (Panel & Menu)',
    to: 'Removed — use surface="elevated" | "default" | "subtle" and flat for pure CSS cards',
  },
  {
    from: 'rounded="RTop" | "RBottom" | "LTop" | "LBottom"',
    to: 'Streamlined to "Default" | "L" | "R" (removed from Checkbox & RadioGroup)',
  },
];

const COMPONENT_UPDATES = [
  {
    name: 'Dialog',
    summary:
      'Now renders inside a sculpted Panel hull over a center-luminous frosted backdrop (blur 22px) with an IconButton close trigger and dedicated footerActions.',
  },
  {
    name: 'Toast',
    summary:
      'Redesigned as a Minimal LCARS Elbow — an 8px concentric tone sweep framing a flat ceramic card. Same ToastProvider / useToast() API; portals now forward both data-nb-theme and data-nb-style.',
  },
  {
    name: 'Input',
    summary:
      'Single-field usage is unchanged, now adding LCARS stacked action end-caps (action prop) and inline clearable + onClear support with full ARIA error wiring.',
  },
  {
    name: 'Select & Menu',
    summary:
      'Both are responsive by default (mode="auto"), switching from desktop dropdowns to touch-friendly bottom Sheets below 768px. Menu dropdowns portal cleanly to document.body.',
  },
  {
    name: 'Button & IconButton',
    summary:
      'Accept menu={{ items, onSelect }} directly, draw resting/hover/focus rings as inset box-shadows for pixel-exact bay alignment, and dropped the dead iconClasses prop and leaked DOM attributes.',
  },
  {
    name: 'Horizon (breaking default)',
    summary:
      'Default mode changed from flat monochrome stripes to planetary "orbital" curvature, alongside "solar", "telemetry", and full-bleed backdrop support. Pass mode="classic" to retain 0.X.X stripes.',
  },
  {
    name: 'FlashProvider',
    summary:
      'Updated to 2.0 surface tokens and collapses multi-blinks into a single calm highlight (>=320ms) when prefers-reduced-motion: reduce is active.',
  },
];

const SUMMARY_MATRIX = [
  {
    area: 'Runtime & CSS',
    before: 'React 18 + Tailwind utilities + tailwind-merge peer dep (0.0.x)',
    after: 'React 19 + self-contained CSS bundle ("nebula-ds-react-library/style") + pinned @zag-js/* 1.43.0',
  },
  {
    area: 'Visual system',
    before: 'Single Bone & Graphite palette, Orbitron + Roboto Mono, 43 / 59 / 69 px buttons',
    after: '4 built-in presets (Gemini Orbital default in 1.0.1, Apollo Ceramic, Bauhaus \'74, Classic), 36 / 46 / 56 px ergonomic controls',
  },
  {
    area: 'Shells & cards',
    before: 'FramePanel + FrameConnector elbows + Paper with round="lg"|"xs"|"no"',
    after: 'Unified Panel + PanelActionGroup with elevated / default / subtle hierarchy, flat mode, as="form", and interactive cards',
  },
  {
    area: 'Controls & layout',
    before: 'Core primitives in 0.0.x; forms/overlays added in 0.1.x–0.2.x',
    after: '+ Switch, SegmentedControl, Slider, Grid, GridItem, and responsive mobile-sheet Select',
  },
  {
    area: 'Accessibility & AI',
    before: 'Classic dark contrast gaps, manual document dark-mode wiring',
    after: 'WCAG 2.1/2.2 AA contrast pass, roving tabindex, reduced motion, target="document", vitest-axe, bundled skills/nebula-ds & llms.txt',
  },
];

const CHECKLIST = [
  'Upgrade react and react-dom to ^19.0.0 and remove tailwind-merge / legacy Tailwind config if migrating from 0.0.x.',
  'Load Google Fonts in <head> for your chosen style preset(s) (Exo 2 + Space Mono for the 1.0.1 default Gemini Orbital).',
  'Set target="document" on your root ThemeProvider (and optionally stylePreset="classic" for a phased visual rollout).',
  'Replace FramePanel, FrameConnector, and Paper imports with unified Panel and PanelActionGroup.',
  'Remove round="lg" | "xs" | "no" from Panel/Menu and replace RTop/RBottom/LTop/LBottom with R / L / Default.',
  'Drop rounded from Checkbox and RadioGroup, and align horizontal button rows into full pills (< - - >) or half-pills (- - >).',
  'Move Dialog action rows into footerActions and pass mode="classic" on Horizon if you want 0.X.X flat stripes.',
];

const openExternal = (url: string) => {
  window.open(url, '_blank', 'noopener,noreferrer');
};

/**
 * Editorial blog-style migration chronicle comparing Nebula 0.X.X (0.0.x–0.3.x)
 * with Nebula 2.0 (nebula-ds-react-library 1.0.1).
 */
export function MigrationPageClient() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  return (
    <main className="migration-article">
      <Panel
        surface="elevated"
        title="Nebula 2.0"
        headerActions={
          <PanelActionGroup
            items={[
              {
                id: 'back-home',
                label: 'Home',
                icon: <ArrowLeftIcon />,
                onClick: () => router.push('/'),
              },
              {
                id: 'theme-toggle',
                label: theme === 'light' ? 'Dark' : 'Light',
                icon: theme === 'light' ? <MoonIcon /> : <SunIcon />,
                onClick: () => setTheme(theme === 'light' ? 'dark' : 'light'),
              },
            ]}
          />
        }
      >
        <article className="migration-body">
          {/* Article Header */}
          <header className="migration-header">
            <span className="landing-eyebrow">
              <span className="landing-eyebrow-dot" aria-hidden="true" />
              <Text component="span" variant="caption">
                MIGRATION CHRONICLE · v0.X.X → NEBULA 2.0 (1.0.1)
              </Text>
            </span>

            <Text component="h1" variant="display2">
              From Static Frames to Sculpted Ceramic
            </Text>

            <Text component="p" variant="body1" className="migration-prose">
              Nebula 2.0 is a ground-up architectural and visual upgrade shipped on npm as{' '}
              <Text component="span" variant="caption">
                nebula-ds-react-library@1.0.1
              </Text>
              . This post looks back at the 0.X.X library — from early 0.0.x Tailwind
              releases through 0.3.x — and walks through every visual, structural, and
              API change introduced in 2.0.
            </Text>
          </header>

          {/* Chapter 1: Previous Library vs New Visual System */}
          <section className="migration-chapter" aria-labelledby="ch-visuals">
            <Text component="span" variant="caption" className="landing-muted">
              01 · THEN &amp; NOW
            </Text>
            <Text component="h2" variant="header2" id="ch-visuals">
              What 0.X.X got right — and what 2.0 rebuilt
            </Text>
            <Text component="p" variant="body2" className="migration-prose">
              The 0.X.X releases established Nebula&apos;s unmistakable personality: warm
              bone paper, matte graphite ink, a single disciplined signal orange, Orbitron
              headings paired with Roboto Mono prose, and the signature heavy LCARS corner.
            </Text>
            <Text component="p" variant="body2" className="migration-prose">
              In production apps, however, several rough edges held it back: oversized
              43 / 59 / 69 px buttons, 1.8–2.2 heading line-heights, 10 px small menu
              labels, low dark-mode contrast, and manual document-root theme wiring.
              Nebula 2.0 tightens controls to 36 / 46 / 56 px, repairs fluid typography
              and IconButton optical centering, adds{' '}
              <Text component="span" variant="caption">
                target=&quot;document&quot;
              </Text>{' '}
              on ThemeProvider, and ships four switchable presets — with{' '}
              <Text component="span" variant="caption">
                gemini-orbital
              </Text>{' '}
              as the 1.0.1 default alongside{' '}
              <Text component="span" variant="caption">
                apollo-ceramic
              </Text>
              ,{' '}
              <Text component="span" variant="caption">
                bauhaus-74
              </Text>
              , and{' '}
              <Text component="span" variant="caption">
                classic
              </Text>
              .
            </Text>

            <Grid columns={{ base: 1, md: 2 }} gap={4}>
              <ThemeProvider theme={theme} stylePreset="classic" target="subtree">
                <Panel flat surface="default" outline="200" title="Then · 0.X.X Classic">
                  <div className="landing-console-stack">
                    <Text component="p" variant="body3" className="landing-muted">
                      Orbitron + Roboto Mono · Bone &amp; graphite palette · Preserved as
                      an opt-in preset with 2.0 contrast and UX fixes.
                    </Text>
                    <div className="landing-swatches" aria-hidden="true">
                      <span className="landing-swatch landing-swatch--bg" />
                      <span className="landing-swatch landing-swatch--secondary" />
                      <span className="landing-swatch landing-swatch--contrast" />
                      <span className="landing-swatch landing-swatch--primary" />
                      <span className="landing-swatch landing-swatch--accent" />
                    </div>
                    <div className="landing-cta-bar">
                      <Button variant="standard" size="S" rounded="Default" text="Inspect" />
                      <Button variant="filled" size="S" rounded="R" text="Launch" />
                    </div>
                  </div>
                </Panel>
              </ThemeProvider>

              <ThemeProvider theme={theme} stylePreset="gemini-orbital" target="subtree">
                <Panel flat surface="default" outline="500" title="Now · 2.0 Gemini Orbital">
                  <div className="landing-console-stack">
                    <Text component="p" variant="body3" className="landing-muted">
                      Exo 2 + Space Mono · Cool titanium aerospace surfaces &amp; orbital
                      teal accents · Default preset in 1.0.1.
                    </Text>
                    <div className="landing-swatches" aria-hidden="true">
                      <span className="landing-swatch landing-swatch--bg" />
                      <span className="landing-swatch landing-swatch--secondary" />
                      <span className="landing-swatch landing-swatch--contrast" />
                      <span className="landing-swatch landing-swatch--primary" />
                      <span className="landing-swatch landing-swatch--accent" />
                    </div>
                    <div className="landing-cta-bar">
                      <Button variant="standard" size="S" rounded="Default" text="Inspect" />
                      <Button variant="filled" size="S" rounded="R" text="Launch" />
                    </div>
                  </div>
                </Panel>
              </ThemeProvider>
            </Grid>

            <Text component="p" variant="body3" className="migration-prose">
              Need a gradual visual rollout? Pass{' '}
              <Text component="span" variant="caption">
                stylePreset=&quot;classic&quot;
              </Text>{' '}
              on your root ThemeProvider while migrating component APIs first:
            </Text>

            <pre className="migration-code">
              <code>{THEME_BRIDGE_SNIPPET}</code>
            </pre>
          </section>

          {/* Chapter 2: Unified Panel Architecture */}
          <section className="migration-chapter" aria-labelledby="ch-panels">
            <Text component="span" variant="caption" className="landing-muted">
              02 · BREAKING ARCHITECTURE
            </Text>
            <Text component="h2" variant="header2" id="ch-panels">
              Retiring FramePanel &amp; Paper for unified Panel
            </Text>
            <Text component="p" variant="body2" className="migration-prose">
              In 0.X.X, page shells were bolted together from FramePanel and
              FrameConnector elbow bars while inner cards used Paper (renamed to Panel in
              0.3.0) with oversized bottom-left{' '}
              <Text component="span" variant="caption">
                round=&quot;lg&quot;
              </Text>{' '}
              corners. In 2.0, FramePanel, FrameConnector, FrameConnectorNode, and{' '}
              <Text component="span" variant="caption">
                round
              </Text>{' '}
              are removed.
            </Text>
            <Text component="p" variant="body2" className="migration-prose">
              A single{' '}
              <Text component="span" variant="caption">
                Panel
              </Text>{' '}
              component replaces both: pass{' '}
              <Text component="span" variant="caption">
                flat
              </Text>{' '}
              for a zero-overhead CSS hierarchy card, or attach bay props
              (headerActions, leftSideActions, rightSideActions, footerActions) to engage
              a continuous ResizeObserver-measured SVG hull. The{' '}
              <Text component="span" variant="caption">
                surface
              </Text>{' '}
              prop drives the whole tier automatically:{' '}
              <Text component="span" variant="caption">
                elevated → default → subtle
              </Text>
              .
            </Text>

            <div className="migration-compare-pair">
              <Panel flat surface="subtle" outline="200" title="Before (0.X.X)">
                <pre className="migration-code">
                  <code>{BEFORE_FRAME_PANEL}</code>
                </pre>
              </Panel>
              <Panel flat surface="subtle" outline="500" title="After (2.0)">
                <pre className="migration-code">
                  <code>{AFTER_PANEL}</code>
                </pre>
              </Panel>
            </div>

            <Panel flat surface="subtle" outline="200" title="API & Prop Mapping">
              <div className="migration-list">
                {PROP_MAPPING.map((row) => (
                  <div key={row.from} className="migration-list-row">
                    <Text component="span" variant="caption">
                      {row.from}
                    </Text>
                    <Text component="p" variant="body3" className="landing-muted">
                      {row.to}
                    </Text>
                  </div>
                ))}
              </div>
            </Panel>
          </section>

          {/* Chapter 3: Corners, Horizon & Component Updates */}
          <section className="migration-chapter" aria-labelledby="ch-components">
            <Text component="span" variant="caption" className="landing-muted">
              03 · COMPONENTS &amp; CORNERS
            </Text>
            <Text component="h2" variant="header2" id="ch-components">
              Streamlined geometry and upgraded primitives
            </Text>
            <Text component="p" variant="body2" className="migration-prose">
              Nebula 2.0 reduces corner rounding from seven values down to three horizontal
              caps —{' '}
              <Text component="span" variant="caption">
                Default | L | R
              </Text>{' '}
              — and codifies horizontal button stacking into full pills (&lt; - - &gt;) or
              half-pills (- - &gt;). Checkbox is always a chamfered square and RadioGroup
              is always a true circle.
            </Text>

            <div className="migration-list">
              {COMPONENT_UPDATES.map((item) => (
                <div key={item.name} className="migration-list-row">
                  <Text component="h3" variant="header6">
                    {item.name}
                  </Text>
                  <Text component="p" variant="body3" className="migration-prose">
                    {item.summary}
                  </Text>
                </div>
              ))}
            </div>

            <Grid columns={{ base: 1, md: 2 }} gap={4}>
              <Panel flat surface="subtle" outline="200" title="Then · 0.X.X Classic Horizon">
                <div className="landing-horizon-wrap">
                  <Horizon
                    mode="classic"
                    numLines={10}
                    lineThickness={8}
                    height={110}
                    aria-hidden="true"
                  />
                </div>
              </Panel>
              <Panel flat surface="subtle" outline="500" title="Now · 2.0 Orbital Default">
                <div className="landing-horizon-wrap">
                  <Horizon
                    mode="orbital"
                    curvature={42}
                    numLines={10}
                    lineThickness={8}
                    height={110}
                    aria-hidden="true"
                  />
                </div>
              </Panel>
            </Grid>
          </section>

          {/* Chapter 4: Platform Shift, New Exports & Accessibility */}
          <section className="migration-chapter" aria-labelledby="ch-platform">
            <Text component="span" variant="caption" className="landing-muted">
              04 · PLATFORM, NEW EXPORTS &amp; A11Y
            </Text>
            <Text component="h2" variant="header2" id="ch-platform">
              Zero Tailwind, React 19, new hardware controls, and WCAG AA
            </Text>
            <Text component="p" variant="body2" className="migration-prose">
              For apps upgrading straight from 0.0.x (such as 0.0.38): Nebula moved from
              React 18 + Tailwind CSS + tailwind-merge to React 19, a single self-contained{' '}
              <Text component="span" variant="caption">
                nebula-ds-react-library/style
              </Text>{' '}
              CSS bundle, and pinned{' '}
              <Text component="span" variant="caption">
                @zag-js/* 1.43.0
              </Text>{' '}
              headless state machines.
            </Text>
            <Text component="p" variant="body2" className="migration-prose">
              Along the way, 0.1.x–0.2.x added Menu, Sheet, Select, Dialog, Input,
              Checkbox, RadioGroup, FlashProvider, ToastProvider, and useBreakpoint.
              Nebula 2.0 (1.0.0–1.0.1) adds six more exports: PanelActionGroup, Switch
              (detent rocker), SegmentedControl (gliding rail), Slider (vernier fader),
              and container-responsive Grid / GridItem primitives.
            </Text>
            <Text component="p" variant="body2" className="migration-prose">
              A full WCAG 2.1 / 2.2 AA pass repaired Classic dark placeholders (1.00:1 →
              ≥4.5:1) and muted text (2.07:1 → ≥4.5:1), added roving tabindex on
              SegmentedControl and ARIA alert wiring on Input, honored
              prefers-reduced-motion across animated components, and added vitest-axe +
              Storybook a11y checks alongside the bundled skills/nebula-ds agent docs and
              llms.txt index.
            </Text>

            <pre className="migration-code">
              <code>{INSTALL_AND_FONTS_SNIPPET}</code>
            </pre>
          </section>

          {/* Chapter 5: Summary Matrix & Static Checklist */}
          <section className="migration-chapter" aria-labelledby="ch-summary">
            <Text component="span" variant="caption" className="landing-muted">
              05 · AT A GLANCE
            </Text>
            <Text component="h2" variant="header2" id="ch-summary">
              0.X.X vs. Nebula 2.0 summary
            </Text>

            <Panel flat surface="subtle" outline="200">
              <div className="migration-list">
                {SUMMARY_MATRIX.map((row) => (
                  <div key={row.area} className="migration-list-row">
                    <Text component="h3" variant="header6">
                      {row.area}
                    </Text>
                    <Text component="p" variant="body3" className="landing-muted">
                      0.X.X: {row.before}
                    </Text>
                    <Text component="p" variant="body3">
                      2.0: {row.after}
                    </Text>
                  </div>
                ))}
              </div>
            </Panel>

            <Text component="h3" variant="header5">
              Upgrade checklist
            </Text>
            <ul className="migration-bullet-list">
              {CHECKLIST.map((step) => (
                <li key={step}>
                  <Text component="span" variant="body3" className="migration-prose">
                    {step}
                  </Text>
                </li>
              ))}
            </ul>
          </section>
        </article>
      </Panel>

      <div className="landing-horizon-wrap">
        <Horizon
          mode="solar"
          numLines={10}
          lineThickness={8}
          height={90}
          aria-hidden="true"
        />
      </div>

      <footer className="landing-footer">
        <Text component="span" variant="caption" className="landing-muted">
          NEBULA DESIGN SYSTEM 2.0 · MIGRATION CHRONICLE
        </Text>
        <div className="landing-cta-bar">
          <Button
            variant="text"
            size="S"
            text="Landing Page"
            onClick={() => router.push('/')}
          />
          <Button
            variant="text"
            size="S"
            text="Storybook"
            onClick={() => openExternal(DOCS_URL)}
          />
          <Button
            variant="text"
            size="S"
            text="GitHub"
            onClick={() => openExternal(GITHUB_URL)}
          />
          <Button
            variant="text"
            size="S"
            text="MIGRATION.md"
            onClick={() => openExternal(MIGRATION_DOC_URL)}
          />
        </div>
      </footer>
    </main>
  );
}
