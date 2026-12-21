'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowTopRightOnSquareIcon,
  BookOpenIcon,
  CheckIcon,
  ClipboardDocumentIcon,
  CodeBracketIcon,
  CpuChipIcon,
  MoonIcon,
  PaperAirplaneIcon,
  ShieldCheckIcon,
  SparklesIcon,
  Squares2X2Icon,
  SunIcon,
  SwatchIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/react/24/solid';
import {
  Button,
  Checkbox,
  Dialog,
  Grid,
  GridItem,
  Horizon,
  Input,
  Panel,
  PanelActionGroup,
  SegmentedControl,
  Slider,
  Switch,
  Text,
  ThemeProvider,
  useFlash,
  useTheme,
  useToast,
  type HorizonMode,
} from 'nebula-ds-react-library';
import {
  DOCS_URL,
  GITHUB_URL,
  MIGRATION_DOC_URL,
} from '../lib/stylePresets';

type ScopeFilter = 'all' | '0.0.x' | '0.3.x';
type PackageManager = 'pnpm' | 'npm' | 'yarn';

const UPGRADE_COMMANDS: Record<PackageManager, string> = {
  pnpm: 'pnpm add nebula-ds-react-library@latest react@^19 react-dom@^19 @heroicons/react class-variance-authority clsx',
  npm: 'npm install nebula-ds-react-library@latest react@^19 react-dom@^19 @heroicons/react class-variance-authority clsx',
  yarn: 'yarn add nebula-ds-react-library@latest react@^19 react-dom@^19 @heroicons/react class-variance-authority clsx',
};

const FONT_LINK_SNIPPET = `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
<link
  href="https://fonts.googleapis.com/css2?family=Exo+2:wght@500;600;700&family=Fragment+Mono:ital@0;1&family=Instrument+Sans:wght@400;500;600;700&family=Michroma&family=Orbitron:wght@400..900&family=Roboto+Mono:ital,wght@0,400..700;1,400..700&family=Space+Grotesk:wght@500;600;700&family=Space+Mono:wght@400;700&display=swap"
  rel="stylesheet"
/>`;

const THEME_BRIDGE_SNIPPET = `import { ThemeProvider, FlashProvider, ToastProvider } from 'nebula-ds-react-library';
import 'nebula-ds-react-library/style';

// Keep v0.3 bone & Orbitron palette while migrating incrementally:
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

const FOUNDATION_CHANGES: Array<{
  title: string;
  scope: ScopeFilter;
  kind: 'breaking' | 'accent';
  badge: string;
  before: string;
  after: string;
}> = [
  {
    title: 'React 18 → React 19 peer requirement',
    scope: '0.0.x',
    kind: 'breaking',
    badge: '0.0.x → 0.1.0+',
    before: 'react ^18.2.0 and react-dom ^18.2.0 required in package.json.',
    after: 'react ^19.0.0 and react-dom ^19.0.0 required across 0.1.0 through 1.0.1.',
  },
  {
    title: 'Tailwind CSS & tailwind-merge removed',
    scope: '0.0.x',
    kind: 'breaking',
    badge: '0.0.x → 0.1.0+',
    before: 'Consumers installed tailwind-merge ^2.3.0 and depended on Tailwind utilities/preflight.',
    after: 'Single self-contained import "nebula-ds-react-library/style" ships base.css, tokens, presets, and component styles.',
  },
  {
    title: 'Updated peer dependencies',
    scope: 'all',
    kind: 'accent',
    badge: 'All 0.X.X',
    before: 'clsx, tailwind-merge, @heroicons/react, class-variance-authority, react 18.',
    after: '@heroicons/react ^2.1.3, class-variance-authority ^0.7.0, clsx ^2.1.1, react ^19.0.0, react-dom ^19.0.0.',
  },
  {
    title: 'Headless @zag-js/* state machines',
    scope: '0.0.x',
    kind: 'accent',
    badge: '0.0.x → 0.2.0+',
    before: 'No built-in accessible overlay or form state machines in 0.0.x.',
    after: 'Pinned @zag-js/* 1.43.0 bundled for Menu, Sheet, Dialog, Select, Checkbox, RadioGroup, and Toast.',
  },
];

const PROP_MAPPINGS = [
  {
    oldProp: 'title / renderTitle',
    newProp: 'title (+ titlePlacement)',
    notes: 'Defaults to "outside"; pass "inside" to keep title beneath the raised hull roof.',
  },
  {
    oldProp: 'renderHeader',
    newProp: 'headerActions',
    notes: 'Docked top-right via PanelActionGroup on the same row as title.',
  },
  {
    oldProp: 'renderSide',
    newProp: 'leftSideActions / rightSideActions',
    notes: 'Independent flank coves. Folds into the header three-dots menu below 768px (collapseSideActions defaults to true).',
  },
  {
    oldProp: 'renderSideHeader',
    newProp: 'headerActions (removed slot)',
    notes: 'Place compact utility controls directly inside headerActions.',
  },
  {
    oldProp: 'renderFooter',
    newProp: 'footerActions (+ footerAlign)',
    notes: 'Docked bottom-right by default; pass footerAlign="left" to mirror.',
  },
  {
    oldProp: 'inverse',
    newProp: 'Removed',
    notes: 'Compose rightSideActions and footerAlign="left" directly.',
  },
  {
    oldProp: 'round="lg" | "xs" | "no"',
    newProp: 'surface="elevated" | "default" | "subtle"',
    notes: 'Uniform corners plus automatic outline, size, dockGap, and title scale ladder. Pass flat for pure CSS cards.',
  },
  {
    oldProp: 'New in 1.0.0–1.0.1',
    newProp: 'as="form" · interactive · accentBorder · bayOutset · cornerRadius',
    notes: 'Native form wrapping for footer submits, full-card keyboard interaction, and tunable sculpted hulls.',
  },
];

const REMOVED_APIS = [
  {
    symbol: 'FramePanel, FrameConnector, FrameConnectorNode',
    scope: 'all' as ScopeFilter,
    replacement: 'Unified Panel + PanelActionGroup (hairline CSS border for standalone dividers).',
  },
  {
    symbol: 'Paper (renamed in 0.3.0)',
    scope: '0.0.x' as ScopeFilter,
    replacement: 'Use Panel. Paper remains exported only as a @deprecated alias in 1.0.1.',
  },
  {
    symbol: 'round="lg" | "xs" | "no" on Panel & Menu',
    scope: 'all' as ScopeFilter,
    replacement: 'Removed. Use uniform radius with surface="elevated" | "default" | "subtle".',
  },
  {
    symbol: 'rounded="RTop" | "RBottom" | "LTop" | "LBottom"',
    scope: 'all' as ScopeFilter,
    replacement: 'Streamlined to "Default" | "R" | "L". Removed completely from Checkbox and RadioGroup.',
  },
  {
    symbol: 'IconButton iconClasses + leaked DOM attrs',
    scope: '0.0.x' as ScopeFilter,
    replacement: 'Dead iconClasses prop and leaked size/variant/rounded/icon DOM attributes removed in 0.3.0.',
  },
];

const UPGRADED_COMPONENTS = [
  {
    name: 'Dialog',
    badge: 'Upgraded',
    kind: 'accent' as const,
    details:
      'Renders inside a sculpted Panel hull over a center-luminous frosted backdrop (blur 22px). Close trigger uses IconButton size="S" rounded="R". New footerActions, titlePlacement (default "inside"), accentBorder (default false), and cornerRadius props.',
  },
  {
    name: 'Toast',
    badge: 'Upgraded',
    kind: 'accent' as const,
    details:
      'Redesigned as a Minimal LCARS Elbow with an 8px concentric tone sweep framing flat ceramic. ToastProvider, Toaster, useToast(), and createToastStore() keep the same API; portals now forward both data-nb-theme and data-nb-style.',
  },
  {
    name: 'Input',
    badge: 'Upgraded',
    kind: 'accent' as const,
    details:
      'Single-field usage is unchanged. Adds action (paired rounded="L" input well + gap + rounded="R" Button end-cap) and clearable + onClear inline clear trigger with full ARIA wiring.',
  },
  {
    name: 'Select',
    badge: '1.0.1',
    kind: 'accent' as const,
    details:
      'Now responsive by default (mode="auto"): renders a floating listbox dropdown on desktop and switches to a touch-friendly bottom Sheet below md (768px), matching Menu. Pass variant="standard" inside forms.',
  },
  {
    name: 'Menu',
    badge: 'Upgraded',
    kind: 'accent' as const,
    details:
      'Dropdowns now portal to document.body via <Portal> so they escape sculpted Panel bay stacking contexts cleanly. Automatically switches to bottom Sheet on mobile via mode="auto".',
  },
  {
    name: 'Horizon',
    badge: 'Breaking default',
    kind: 'breaking' as const,
    details:
      'Default mode changed from flat stripes to "orbital" curvature. Modes: "orbital" | "solar" | "telemetry" | "classic". Adds curvature (default 42), scanning (default true), and backdrop. Pass mode="classic" to restore 0.X.X stripes.',
  },
  {
    name: 'FlashProvider',
    badge: 'Upgraded',
    kind: 'accent' as const,
    details:
      'Updated to 2.0 surface tokens and collapses rapid multi-blinks into a single calm highlight (>=320ms) when prefers-reduced-motion: reduce is active.',
  },
  {
    name: 'Button & IconButton',
    badge: 'Upgraded',
    kind: 'accent' as const,
    details:
      'Accepts menu={{ items, onSelect }} to act directly as responsive dropdown/sheet triggers. Rings now render as inset box-shadows for pixel-exact alignment inside Panel bays and next to Input/Select.',
  },
];

const CHECKLIST_ITEMS: Array<{
  id: string;
  scope: ScopeFilter;
  title: string;
  detail: string;
}> = [
  {
    id: 'react19',
    scope: '0.0.x',
    title: 'Upgrade React & React DOM to ^19.0.0',
    detail: 'Update react, react-dom, @types/react, and @types/react-dom.',
  },
  {
    id: 'drop-tailwind',
    scope: '0.0.x',
    title: 'Remove tailwind-merge & legacy Tailwind dependency',
    detail: 'Import "nebula-ds-react-library/style" once at the root entry.',
  },
  {
    id: 'fonts',
    scope: 'all',
    title: 'Add Google Fonts link for active preset(s)',
    detail: 'Include Exo 2 & Space Mono (default Gemini Orbital), plus Michroma / Instrument Sans / Fragment Mono / Space Grotesk / Orbitron / Roboto Mono as needed.',
  },
  {
    id: 'theme-target',
    scope: 'all',
    title: 'Set target="document" on root ThemeProvider',
    detail: 'Replaces manual document.documentElement.setAttribute("data-nb-theme", ...).',
  },
  {
    id: 'replace-frame',
    scope: 'all',
    title: 'Replace FramePanel / FrameConnector with Panel + PanelActionGroup',
    detail: 'Also migrate deprecated Paper references to Panel.',
  },
  {
    id: 'panel-surface',
    scope: 'all',
    title: 'Remove round="lg" | "xs" | "no" from Panel & Menu',
    detail: 'Use surface="elevated" | "default" | "subtle" and flat for pure CSS cards.',
  },
  {
    id: 'corners',
    scope: 'all',
    title: 'Replace RTop/RBottom/LTop/LBottom with R / L / Default',
    detail: 'Drop rounded from Checkbox and RadioGroup; keep horizontal button caps on outer edges only.',
  },
  {
    id: 'dialog-footer',
    scope: '0.3.x',
    title: 'Move Dialog action buttons into footerActions',
    detail: 'Dock confirm/cancel actions cleanly into the bottom-right sculpted bay.',
  },
  {
    id: 'horizon-mode',
    scope: 'all',
    title: 'Verify Horizon mode (explicit mode="classic" if needed)',
    detail: 'Default switched from flat stripes to planetary "orbital" curvature.',
  },
  {
    id: 'icon-classes',
    scope: '0.0.x',
    title: 'Remove dead IconButton iconClasses prop & DOM attr styling',
    detail: 'Pass accessible aria-label on every IconButton and use @heroicons/react.',
  },
  {
    id: 'a11y-check',
    scope: 'all',
    title: 'Audit Light/Dark contrast & reduced-motion states',
    detail: 'Use stylePreset="classic" on ThemeProvider if phasing in visual changes gradually.',
  },
];

const openExternal = (url: string) => {
  window.open(url, '_blank', 'noopener,noreferrer');
};

const scrollToSection = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
};

/**
 * Complete 0.X.X → Nebula 2.0 (nebula-ds-react-library 1.0.1) migration guide.
 * Strictly composed with Nebula components and `--nb-*` semantic tokens.
 */
export function MigrationPageClient() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { flash } = useFlash();
  const toast = useToast();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [scope, setScope] = useState<ScopeFilter>('all');
  const [pkgManager, setPkgManager] = useState<PackageManager>('pnpm');
  const [copied, setCopied] = useState(false);

  const [demoSwitch, setDemoSwitch] = useState(true);
  const [demoSlider, setDemoSlider] = useState(72);
  const [demoCommand, setDemoCommand] = useState('MIGRATE // NEBULA 2.0');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [horizonCompare, setHorizonCompare] = useState<HorizonMode>('orbital');

  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const visibleFoundation = FOUNDATION_CHANGES.filter(
    (item) => scope === 'all' || item.scope === 'all' || item.scope === scope
  );
  const visibleRemovals = REMOVED_APIS.filter(
    (item) => scope === 'all' || item.scope === 'all' || item.scope === scope
  );
  const visibleChecklist = CHECKLIST_ITEMS.filter(
    (item) => scope === 'all' || item.scope === 'all' || item.scope === scope
  );

  const completedCount = visibleChecklist.filter((item) => checkedIds[item.id]).length;

  const handleCopyCommand = async () => {
    const command = UPGRADE_COMMANDS[pkgManager];
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(command);
      } else {
        const helper = document.createElement('textarea');
        helper.value = command;
        helper.setAttribute('readonly', 'true');
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      setCopied(true);
      toast.success({
        title: 'Upgrade command copied',
        description: command,
      });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.info({
        title: 'Copy manually',
        description: command,
      });
    }
  };

  const handleDemoSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!demoCommand.trim()) {
      flash('error');
      toast.error({
        title: 'Command empty',
        description: 'Enter a transmission string before sending.',
      });
      return;
    }
    flash('success');
    toast.success({
      title: 'Stacked Input verified',
      description: `Transmitted "${demoCommand.trim()}".`,
    });
  };

  const handleVerifyChecklist = () => {
    const remaining = visibleChecklist.length - completedCount;
    if (remaining === 0) {
      flash('success');
      toast.success({
        title: 'Ready for Nebula 2.0',
        description: `All ${visibleChecklist.length} checklist items verified.`,
      });
      return;
    }
    flash('error');
    toast.error({
      title: 'Migration incomplete',
      description: `${remaining} checklist item${remaining === 1 ? '' : 's'} remaining.`,
    });
  };

  return (
    <main className="landing-page">
      {/* 1. Sculpted Hero Shell */}
      <section className="landing-section" aria-label="Migration overview">
        <Panel
          surface="elevated"
          title="2.0 Migration Guide"
          headerActions={
            <PanelActionGroup
              items={[
                {
                  id: 'theme-toggle',
                  label: theme === 'light' ? 'Dark' : 'Light',
                  icon: theme === 'light' ? <MoonIcon /> : <SunIcon />,
                  onClick: () => setTheme(theme === 'light' ? 'dark' : 'light'),
                },
                {
                  id: 'home',
                  label: 'Landing Page',
                  icon: <ArrowLeftIcon />,
                  onClick: () => router.push('/'),
                },
                {
                  id: 'github',
                  label: 'GitHub',
                  icon: <CodeBracketIcon />,
                  variant: 'outlined',
                  onClick: () => openExternal(GITHUB_URL),
                },
              ]}
              overflowItems={
                mounted
                  ? [
                      {
                        id: 'docs',
                        label: 'Storybook Docs',
                        icon: <ArrowTopRightOnSquareIcon />,
                        onClick: () => openExternal(DOCS_URL),
                      },
                      {
                        id: 'raw-guide',
                        label: 'Upstream MIGRATION.md',
                        icon: <BookOpenIcon />,
                        onClick: () => openExternal(MIGRATION_DOC_URL),
                      },
                    ]
                  : undefined
              }
            />
          }
          leftSideActions={
            <PanelActionGroup
              orientation="vertical"
              items={[
                {
                  id: 'nav-foundation',
                  label: 'Foundation & Peers',
                  icon: <CpuChipIcon />,
                  iconOnly: true,
                  rounded: 'L',
                  onClick: () => scrollToSection('mig-foundation'),
                },
                {
                  id: 'nav-visuals',
                  label: 'Visuals & Presets',
                  icon: <SwatchIcon />,
                  iconOnly: true,
                  rounded: 'L',
                  onClick: () => scrollToSection('mig-visuals'),
                },
                {
                  id: 'nav-panels',
                  label: 'Panel Migration',
                  icon: <Squares2X2Icon />,
                  iconOnly: true,
                  rounded: 'L',
                  onClick: () => scrollToSection('mig-panels'),
                },
                {
                  id: 'nav-components',
                  label: 'Components',
                  icon: <WrenchScrewdriverIcon />,
                  iconOnly: true,
                  rounded: 'L',
                  onClick: () => scrollToSection('mig-components'),
                },
                {
                  id: 'nav-checklist',
                  label: 'Checklist',
                  icon: <ShieldCheckIcon />,
                  iconOnly: true,
                  rounded: 'L',
                  onClick: () => scrollToSection('mig-checklist'),
                },
              ]}
            />
          }
          footerActions={
            <PanelActionGroup
              items={[
                {
                  id: 'back-home',
                  label: 'Back to Home',
                  variant: 'standard',
                  onClick: () => router.push('/'),
                },
                {
                  id: 'upstream-md',
                  label: 'Upstream MIGRATION.md',
                  variant: 'outlined',
                  rightIcon: <ArrowTopRightOnSquareIcon />,
                  onClick: () => openExternal(MIGRATION_DOC_URL),
                },
              ]}
            />
          }
        >
          <Grid columns={{ base: 1, lg: 12 }} gap={6} align="center">
            <GridItem colSpan={{ base: 1, lg: 8 }}>
              <div className="landing-hero-copy">
                <span className="landing-eyebrow">
                  <span className="landing-eyebrow-dot" aria-hidden="true" />
                  <Text component="span" variant="caption">
                    UPGRADE CHRONICLE · v0.X.X → NEBULA 2.0 (1.0.1)
                  </Text>
                </span>

                <Text component="h1" variant="display2">
                  Upgrading from 0.X.X to Nebula 2.0.
                </Text>

                <Text component="p" variant="body1" className="landing-lead">
                  Every breaking removal, default shift, peer dependency bump, new control,
                  and visual preset change from 0.0.x through 0.3.x to{' '}
                  <Text component="span" variant="caption">
                    nebula-ds-react-library@1.0.1
                  </Text>
                  .
                </Text>

                <Text component="p" variant="body3" className="landing-muted">
                  Version note: the Nebula 2.0 milestone ships on npm as{' '}
                  <Text component="span" variant="caption">
                    1.0.0
                  </Text>{' '}
                  (restyling, unified Panel hulls, LCARS Elbow Toast, tactile controls) and{' '}
                  <Text component="span" variant="caption">
                    1.0.1
                  </Text>{' '}
                  (Grid primitive, Panel hierarchy ladder, responsive Select, Horizon
                  backdrop, and Gemini Orbital promoted to the default preset).
                </Text>

                <Grid columns={{ base: 2, sm: 4 }} gap={3}>
                  <div className="landing-stat">
                    <Text component="span" variant="header5" className="landing-stat-value">
                      4
                    </Text>
                    <Text component="span" variant="caption" className="landing-muted">
                      Breaking Areas
                    </Text>
                  </div>
                  <div className="landing-stat">
                    <Text component="span" variant="header5" className="landing-stat-value">
                      4
                    </Text>
                    <Text component="span" variant="caption" className="landing-muted">
                      Style Presets
                    </Text>
                  </div>
                  <div className="landing-stat">
                    <Text component="span" variant="header5" className="landing-stat-value">
                      6+
                    </Text>
                    <Text component="span" variant="caption" className="landing-muted">
                      New 2.0 Exports
                    </Text>
                  </div>
                  <div className="landing-stat">
                    <Text component="span" variant="header5" className="landing-stat-value">
                      19.0
                    </Text>
                    <Text component="span" variant="caption" className="landing-muted">
                      Min React
                    </Text>
                  </div>
                </Grid>
              </div>
            </GridItem>

            <GridItem colSpan={{ base: 1, lg: 4 }}>
              <Panel surface="default" title="Filter Starting Version" titlePlacement="inside">
                <div className="landing-console-stack">
                  <SegmentedControl
                    label="Upgrading from"
                    value={scope}
                    onValueChange={(value) => setScope(value as ScopeFilter)}
                    options={[
                      { value: 'all', label: 'All 0.X.X' },
                      { value: '0.0.x', label: 'From 0.0.x' },
                      { value: '0.3.x', label: 'From 0.3.x' },
                    ]}
                  />
                  <Text component="p" variant="body3" className="landing-muted">
                    Tailors the foundation notes, removed API list, and interactive
                    checklist below to your starting version.
                  </Text>
                  <div className="landing-cta-bar">
                    <Button
                      variant="outlined"
                      size="S"
                      rounded="L"
                      text="Breaking APIs"
                      onClick={() => scrollToSection('mig-panels')}
                    />
                    <Button
                      variant="filled"
                      size="S"
                      rounded="R"
                      rightIcon={<ArrowRightIcon />}
                      text="Jump to Checklist"
                      onClick={() => scrollToSection('mig-checklist')}
                    />
                  </div>
                </div>
              </Panel>
            </GridItem>
          </Grid>
        </Panel>
      </section>

      {/* 2. Foundation, Peers & CSS Engine */}
      <section
        id="mig-foundation"
        className="landing-section"
        aria-labelledby="mig-foundation-heading"
      >
        <div className="landing-section-head">
          <span className="landing-eyebrow">
            <Text component="span" variant="caption">
              01 · FOUNDATION &amp; PEERS
            </Text>
          </span>
          <Text component="h2" variant="header2" id="mig-foundation-heading">
            Runtime, dependencies, and font loading.
          </Text>
          <Text component="p" variant="body2" className="landing-muted">
            If you are jumping directly from 0.0.x, Nebula 0.1.0–0.2.0 replaced Tailwind
            and React 18 with React 19, self-contained CSS tokens, and Zag.js state
            machines before the 2.0 restyling landed in 1.0.0–1.0.1.
          </Text>
        </div>

        <Grid columns={{ base: 1, md: 2 }} gap={5}>
          {visibleFoundation.map((item) => (
            <Panel key={item.title} flat surface="default" outline="200">
              <div className="landing-console-stack">
                <div className="landing-preset-head">
                  <Text component="h3" variant="header6">
                    {item.title}
                  </Text>
                  <span
                    className={`migration-badge ${
                      item.kind === 'breaking'
                        ? 'migration-badge--breaking'
                        : 'migration-badge--accent'
                    }`}
                  >
                    <Text component="span" variant="caption">
                      {item.badge}
                    </Text>
                  </span>
                </div>
                <div className="migration-row">
                  <Text component="span" variant="caption" className="landing-muted">
                    BEFORE (0.X.X)
                  </Text>
                  <Text component="p" variant="body3" className="landing-muted">
                    {item.before}
                  </Text>
                </div>
                <div className="migration-row">
                  <Text component="span" variant="caption">
                    AFTER (1.0.1)
                  </Text>
                  <Text component="p" variant="body3">
                    {item.after}
                  </Text>
                </div>
              </div>
            </Panel>
          ))}
        </Grid>

        <Panel surface="elevated" title="Upgrade Command & Fonts">
          <Grid columns={{ base: 1, lg: 12 }} gap={6} align="start">
            <GridItem colSpan={{ base: 1, lg: 6 }}>
              <div className="landing-console-stack">
                <SegmentedControl
                  label="Package manager"
                  value={pkgManager}
                  onValueChange={(value) => setPkgManager(value as PackageManager)}
                  options={[
                    { value: 'pnpm', label: 'pnpm' },
                    { value: 'npm', label: 'npm' },
                    { value: 'yarn', label: 'yarn' },
                  ]}
                />
                <Input
                  label="Install latest 2.0 release (1.0.1)"
                  readOnly
                  fullWidth
                  value={UPGRADE_COMMANDS[pkgManager]}
                  action={
                    <Button
                      variant="filled"
                      size="M"
                      rounded="R"
                      leftIcon={copied ? <CheckIcon /> : <ClipboardDocumentIcon />}
                      text={copied ? 'Copied' : 'Copy'}
                      onClick={handleCopyCommand}
                    />
                  }
                />
              </div>
            </GridItem>
            <GridItem colSpan={{ base: 1, lg: 6 }}>
              <div className="landing-console-stack">
                <Text component="span" variant="caption" className="landing-muted">
                  REQUIRED GOOGLE FONTS &lt;LINK&gt; IN &lt;HEAD&gt;
                </Text>
                <pre className="migration-code">
                  <code>{FONT_LINK_SNIPPET}</code>
                </pre>
              </div>
            </GridItem>
          </Grid>
        </Panel>
      </section>

      {/* 3. Visual System, Style Presets & Document Theming */}
      <section
        id="mig-visuals"
        className="landing-section"
        aria-labelledby="mig-visuals-heading"
      >
        <div className="landing-section-head">
          <span className="landing-eyebrow">
            <Text component="span" variant="caption">
              02 · VISUAL SYSTEM &amp; THEMING
            </Text>
          </span>
          <Text component="h2" variant="header2" id="mig-visuals-heading">
            Four presets, ergonomic sizing, and document theming.
          </Text>
          <Text component="p" variant="body2" className="landing-muted">
            0.X.X shipped a single Bone &amp; Graphite theme with Orbitron + Roboto Mono,
            tall 43 / 59 / 69 px controls, 1.8–2.2 heading line-heights, and 10 px small
            menu text. Nebula 2.0 introduces 36 / 46 / 56 px ergonomic heights, repaired
            fluid clamp() scales, IconButton optical centering, and four presets — with
            Gemini Orbital promoted to the default in 1.0.1.
          </Text>
        </div>

        <Grid columns={{ base: 1, md: 3 }} gap={5}>
          <ThemeProvider theme={theme} stylePreset="classic" target="subtree">
            <Panel flat surface="default" outline="200" title="0.3 Baseline · Classic">
              <div className="landing-console-stack">
                <Text component="p" variant="body3" className="landing-muted">
                  Orbitron + Roboto Mono · Bone &amp; graphite tokens · Opt-in via
                  stylePreset=&quot;classic&quot;.
                </Text>
                <div className="landing-swatches" aria-hidden="true">
                  <span className="landing-swatch landing-swatch--bg" />
                  <span className="landing-swatch landing-swatch--secondary" />
                  <span className="landing-swatch landing-swatch--contrast" />
                  <span className="landing-swatch landing-swatch--primary" />
                  <span className="landing-swatch landing-swatch--accent" />
                </div>
                <div className="landing-cta-bar">
                  <Button variant="standard" size="S" rounded="L" text="Reset" />
                  <Button variant="filled" size="S" rounded="R" text="Classic" />
                </div>
              </div>
            </Panel>
          </ThemeProvider>

          <ThemeProvider theme={theme} stylePreset="apollo-ceramic" target="subtree">
            <Panel flat surface="default" outline="200" title="1.0.0 · Apollo Ceramic">
              <div className="landing-console-stack">
                <Text component="p" variant="body3" className="landing-muted">
                  Michroma + Instrument Sans + Fragment Mono · Warm alabaster &amp;
                  anodized slate.
                </Text>
                <div className="landing-swatches" aria-hidden="true">
                  <span className="landing-swatch landing-swatch--bg" />
                  <span className="landing-swatch landing-swatch--secondary" />
                  <span className="landing-swatch landing-swatch--contrast" />
                  <span className="landing-swatch landing-swatch--primary" />
                  <span className="landing-swatch landing-swatch--accent" />
                </div>
                <div className="landing-cta-bar">
                  <Button variant="standard" size="S" rounded="L" text="Reset" />
                  <Button variant="filled" size="S" rounded="R" text="Apollo" />
                </div>
              </div>
            </Panel>
          </ThemeProvider>

          <ThemeProvider theme={theme} stylePreset="gemini-orbital" target="subtree">
            <Panel flat surface="default" outline="500" title="1.0.1 Default · Gemini Orbital">
              <div className="landing-console-stack">
                <Text component="p" variant="body3" className="landing-muted">
                  Exo 2 + Space Mono · Cool titanium aerospace &amp; orbital teal accents.
                </Text>
                <div className="landing-swatches" aria-hidden="true">
                  <span className="landing-swatch landing-swatch--bg" />
                  <span className="landing-swatch landing-swatch--secondary" />
                  <span className="landing-swatch landing-swatch--contrast" />
                  <span className="landing-swatch landing-swatch--primary" />
                  <span className="landing-swatch landing-swatch--accent" />
                </div>
                <div className="landing-cta-bar">
                  <Button variant="standard" size="S" rounded="L" text="Reset" />
                  <Button variant="filled" size="S" rounded="R" text="Gemini" />
                </div>
              </div>
            </Panel>
          </ThemeProvider>
        </Grid>

        <Panel flat surface="subtle" outline="200">
          <div className="landing-console-stack">
            <Text component="h3" variant="header6">
              Whole-page theming &amp; gradual rollout bridge
            </Text>
            <Text component="p" variant="body3" className="landing-muted">
              On 0.3.x, whole-page apps had to manually set{' '}
              <Text component="span" variant="caption">
                document.documentElement.setAttribute(&apos;data-nb-theme&apos;, theme)
              </Text>{' '}
              so body backgrounds and portalled overlays matched dark mode. In 2.0, pass{' '}
              <Text component="span" variant="caption">
                target=&quot;document&quot;
              </Text>{' '}
              on your root ThemeProvider — it applies both data-nb-theme and data-nb-style
              before paint.
            </Text>
            <pre className="migration-code">
              <code>{THEME_BRIDGE_SNIPPET}</code>
            </pre>
          </div>
        </Panel>
      </section>

      {/* 4. Breaking Removals & Unified Panel */}
      <section
        id="mig-panels"
        className="landing-section"
        aria-labelledby="mig-panels-heading"
      >
        <div className="landing-section-head">
          <span className="landing-eyebrow">
            <Text component="span" variant="caption">
              03 · BREAKING REMOVALS &amp; PANELS
            </Text>
          </span>
          <Text component="h2" variant="header2" id="mig-panels-heading">
            FramePanel &amp; FrameConnector → Unified Panel.
          </Text>
          <Text component="p" variant="body2" className="landing-muted">
            One unified Panel component now handles both flat CSS hierarchy cards and
            continuous, ResizeObserver-measured SVG hulls with carved action bays.
          </Text>
        </div>

        <Panel flat surface="default" outline="200" title="Removed or Renamed APIs">
          <div className="landing-console-stack">
            {visibleRemovals.map((entry) => (
              <div key={entry.symbol} className="migration-row">
                <div className="landing-preset-head">
                  <Text component="span" variant="caption">
                    {entry.symbol}
                  </Text>
                  <span className="migration-badge migration-badge--breaking">
                    <Text component="span" variant="caption">
                      Breaking
                    </Text>
                  </span>
                </div>
                <Text component="p" variant="body3" className="landing-muted">
                  {entry.replacement}
                </Text>
              </div>
            ))}
          </div>
        </Panel>

        <Panel flat surface="default" outline="200" title="FramePanel → Panel Prop Mapping">
          <Grid columns={{ base: 1, md: 2 }} gap={4}>
            {PROP_MAPPINGS.map((row) => (
              <Panel key={row.oldProp} flat surface="subtle" outline="200">
                <div className="landing-pillar-copy">
                  <Text component="span" variant="caption" className="landing-muted">
                    {row.oldProp}
                  </Text>
                  <Text component="h3" variant="header6">
                    {row.newProp}
                  </Text>
                  <Text component="p" variant="body3" className="landing-muted">
                    {row.notes}
                  </Text>
                </div>
              </Panel>
            ))}
          </Grid>
        </Panel>

        <div className="migration-compare-pair">
          <Panel flat surface="default" outline="200" title="Before (0.X.X)">
            <pre className="migration-code">
              <code>{BEFORE_FRAME_PANEL}</code>
            </pre>
          </Panel>
          <Panel flat surface="default" outline="500" title="After (Nebula 2.0)">
            <pre className="migration-code">
              <code>{AFTER_PANEL}</code>
            </pre>
          </Panel>
        </div>
      </section>

      {/* 5. Corners & Button Stacking */}
      <section className="landing-section" aria-labelledby="mig-corners-heading">
        <div className="landing-section-head">
          <span className="landing-eyebrow">
            <Text component="span" variant="caption">
              04 · CORNERS &amp; STACKING
            </Text>
          </span>
          <Text component="h2" variant="header2" id="mig-corners-heading">
            Streamlined rounded caps &amp; pill stacking.
          </Text>
          <Text component="p" variant="body2" className="landing-muted">
            Corner props simplify from four directional corners plus Default down to{' '}
            <Text component="span" variant="caption">
              Default | L | R
            </Text>
            . Checkbox is always a molded square and RadioGroup is always a molded circle.
            Adjacent horizontal buttons must form either a full pill or a half-pill —
            never pointing caps inward.
          </Text>
        </div>

        <Grid columns={{ base: 1, md: 2 }} gap={5}>
          <Panel flat surface="default" outline="200" title="Full Pill (< - - >)">
            <div className="landing-console-stack">
              <Text component="p" variant="body3" className="landing-muted">
                Outer controls carry L and R caps; middle siblings stay Default.
              </Text>
              <div className="landing-cta-bar">
                <Button variant="standard" size="S" rounded="L" text="Overview" />
                <Button variant="outlined" size="S" rounded="Default" text="Logs" />
                <Button variant="filled" size="S" rounded="R" text="Deploy" />
              </div>
            </div>
          </Panel>
          <Panel flat surface="default" outline="200" title="Half-Pill (- - >)">
            <div className="landing-console-stack">
              <Text component="p" variant="body3" className="landing-muted">
                Secondary actions stay flat; the single filled primary caps the right edge.
              </Text>
              <div className="landing-cta-bar">
                <Button variant="standard" size="S" rounded="Default" text="Discard" />
                <Button variant="standard" size="S" rounded="Default" text="Reset" />
                <Button variant="filled" size="S" rounded="R" text="Commit" />
              </div>
            </div>
          </Panel>
        </Grid>
      </section>

      {/* 6. Upgraded & New Components */}
      <section
        id="mig-components"
        className="landing-section"
        aria-labelledby="mig-components-heading"
      >
        <div className="landing-section-head">
          <span className="landing-eyebrow">
            <Text component="span" variant="caption">
              05 · UPGRADED &amp; NEW COMPONENTS
            </Text>
          </span>
          <Text component="h2" variant="header2" id="mig-components-heading">
            New hardware controls, upgraded overlays, and Horizon modes.
          </Text>
          <Text component="p" variant="body2" className="landing-muted">
            Every existing interactive component gained polish or responsive behavior,
            and Nebula 2.0 adds six new layout and tactile hardware primitives.
          </Text>
        </div>

        <Grid columns={{ base: 1, md: 2 }} gap={5}>
          {UPGRADED_COMPONENTS.map((comp) => (
            <Panel key={comp.name} flat surface="default" outline="200">
              <div className="landing-pillar-copy">
                <div className="landing-preset-head">
                  <Text component="h3" variant="header6">
                    {comp.name}
                  </Text>
                  <span
                    className={`migration-badge ${
                      comp.kind === 'breaking'
                        ? 'migration-badge--breaking'
                        : 'migration-badge--accent'
                    }`}
                  >
                    <Text component="span" variant="caption">
                      {comp.badge}
                    </Text>
                  </span>
                </div>
                <Text component="p" variant="body3" className="landing-muted">
                  {comp.details}
                </Text>
              </div>
            </Panel>
          ))}
        </Grid>

        <Grid columns={{ base: 1, md: 2 }} gap={5}>
          <Panel flat surface="subtle" outline="200" title="Added in 0.1.x–0.2.x (new vs 0.0.x)">
            <Text component="p" variant="body3" className="landing-muted">
              Menu, Sheet, Select, Dialog, Input, Checkbox, RadioGroup, FlashProvider /
              useFlash, ToastProvider / Toaster / useToast / createToastStore, and
              useBreakpoint.
            </Text>
          </Panel>
          <Panel flat surface="subtle" outline="200" title="Added in 2.0 (1.0.0–1.0.1)">
            <Text component="p" variant="body3" className="landing-muted">
              PanelActionGroup, Switch (detent rocker), SegmentedControl (gliding rail),
              Slider (vernier fader), Grid, and GridItem (container-query + subgrid layout).
            </Text>
          </Panel>
        </Grid>

        <Grid columns={{ base: 1, lg: 12 }} gap={5} align="start">
          <GridItem colSpan={{ base: 1, lg: 6 }}>
            <Panel
              surface="default"
              title="Live 2.0 Controls"
              as="form"
              onSubmit={handleDemoSubmit}
              footerActions={
                <PanelActionGroup
                  items={[
                    {
                      id: 'open-dialog',
                      label: 'Preview Dialog',
                      variant: 'outlined',
                      icon: <SparklesIcon />,
                      onClick: () => setDialogOpen(true),
                    },
                  ]}
                />
              }
            >
              <div className="landing-console-stack">
                <Switch
                  label="Detent rocker Switch"
                  description="New Braun/LCARS boolean control with tactile track readouts."
                  checked={demoSwitch}
                  onCheckedChange={setDemoSwitch}
                />
                <Slider
                  label="Vernier detent Slider"
                  value={demoSlider}
                  stops={[0, 25, 50, 75, 100]}
                  onValueChange={setDemoSlider}
                />
                <Input
                  label="Stacked Input + action end-cap"
                  value={demoCommand}
                  clearable
                  fullWidth
                  onClear={() => setDemoCommand('')}
                  onChange={(event) => setDemoCommand(event.target.value)}
                  action={
                    <Button
                      type="submit"
                      size="M"
                      variant="filled"
                      rounded="R"
                      leftIcon={<PaperAirplaneIcon />}
                      text="Send"
                    />
                  }
                />

                <Dialog
                  open={dialogOpen}
                  onOpenChange={setDialogOpen}
                  title="Frosted Sculpted Dialog"
                  description="2.0 modals float a Panel hull over a center-luminous frosted backdrop."
                  footerActions={
                    <PanelActionGroup
                      compactMax={2}
                      items={[
                        {
                          id: 'mig-dialog-close',
                          label: 'Close',
                          variant: 'standard',
                          onClick: () => setDialogOpen(false),
                        },
                        {
                          id: 'mig-dialog-ok',
                          label: 'Acknowledge',
                          variant: 'filled',
                          onClick: () => {
                            setDialogOpen(false);
                            flash('success');
                            toast.success({
                              title: 'Dialog verified',
                              description: 'Focus returned to the trigger button.',
                            });
                          },
                        },
                      ]}
                    />
                  }
                >
                  <Text component="p" variant="body3" className="landing-muted">
                    Move previous inline action rows into the new footerActions prop so
                    buttons dock inside the bottom-right sculpted cutout.
                  </Text>
                </Dialog>
              </div>
            </Panel>
          </GridItem>

          <GridItem colSpan={{ base: 1, lg: 6 }}>
            <Panel surface="default" title="Horizon Default Comparator">
              <div className="landing-console-stack">
                <SegmentedControl
                  label="Compare Horizon mode"
                  value={horizonCompare}
                  onValueChange={(value) => setHorizonCompare(value as HorizonMode)}
                  options={[
                    { value: 'classic', label: '0.X.X Classic' },
                    { value: 'orbital', label: '2.0 Orbital' },
                    { value: 'solar', label: 'Solar' },
                    { value: 'telemetry', label: 'Telemetry' },
                  ]}
                />
                <Text component="p" variant="body3" className="landing-muted">
                  Toggle between flat monochrome 0.X.X stripes and the new default orbital
                  arc.
                </Text>
                <div className="landing-horizon-wrap">
                  <Horizon
                    mode={horizonCompare}
                    curvature={42}
                    numLines={12}
                    lineThickness={9}
                    height={140}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Panel>
          </GridItem>
        </Grid>
      </section>

      {/* 7. Accessibility & AI-Agent Layer */}
      <section className="landing-section" aria-labelledby="mig-a11y-heading">
        <div className="landing-section-head">
          <span className="landing-eyebrow">
            <Text component="span" variant="caption">
              06 · ACCESSIBILITY &amp; AGENT LAYER
            </Text>
          </span>
          <Text component="h2" variant="header2" id="mig-a11y-heading">
            WCAG 2.1 / 2.2 AA &amp; built-in AI docs.
          </Text>
        </div>

        <Grid columns={{ base: 1, md: 2 }} gap={5}>
          <Panel flat surface="default" outline="200" title="Contrast, Keyboard & Reduced Motion">
            <div className="landing-console-stack">
              <Text component="p" variant="body3" className="landing-muted">
                Fixed Classic dark placeholders (1.00:1 → ≥4.5:1) and muted text (2.07:1 →
                ≥4.5:1), darkened Bauhaus &apos;74 light filled button ink, and added
                --nb-primary-accessible for orange labels on light surfaces.
              </Text>
              <Text component="p" variant="body3" className="landing-muted">
                SegmentedControl uses roving tabindex with Arrow/Home/End navigation, Input
                wires aria-describedby + role=&quot;alert&quot;, Switch binds label htmlFor,
                and FlashProvider/Toast/Horizon honor prefers-reduced-motion.
              </Text>
            </div>
          </Panel>

          <Panel flat surface="default" outline="200" title="Automated Gates & Agent Skill">
            <div className="landing-console-stack">
              <Text component="p" variant="body3" className="landing-muted">
                Verified with vitest-axe unit assertions and @storybook/addon-a11y checks
                across light and dark themes.
              </Text>
              <Text component="p" variant="body3" className="landing-muted">
                Added in 0.3.0 and updated for 2.0: the package ships skills/nebula-ds
                consumer rules plus llms.txt index generation so coding assistants stay
                strictly on-system.
              </Text>
            </div>
          </Panel>
        </Grid>
      </section>

      {/* 8. Interactive Migration Checklist */}
      <section
        id="mig-checklist"
        className="landing-section"
        aria-labelledby="mig-checklist-heading"
      >
        <Panel
          surface="elevated"
          accentBorder
          title="Upgrade Checklist"
          headerActions={
            <PanelActionGroup
              items={[
                {
                  id: 'progress-reset',
                  label: `${completedCount} / ${visibleChecklist.length} Done`,
                  variant: 'standard',
                  disabled: true,
                },
              ]}
            />
          }
          footerActions={
            <PanelActionGroup
              items={[
                {
                  id: 'reset-checklist',
                  label: 'Reset Checklist',
                  variant: 'standard',
                  onClick: () => {
                    setCheckedIds({});
                    toast.info({
                      title: 'Checklist cleared',
                      description: 'All migration items reset.',
                    });
                  },
                },
                {
                  id: 'verify-checklist',
                  label: 'Verify Readiness',
                  variant: 'filled',
                  onClick: handleVerifyChecklist,
                },
              ]}
            />
          }
        >
          <div className="landing-console-stack">
            <Text component="h2" variant="header4" id="mig-checklist-heading">
              Track your {scope === 'all' ? '0.X.X' : scope} → 1.0.1 rollout
            </Text>
            <Grid columns={{ base: 1, md: 2 }} gap={3}>
              {visibleChecklist.map((item) => (
                <div key={item.id} className="migration-checklist-item">
                  <div className="migration-checklist-meta">
                    <Checkbox
                      label={item.title}
                      checked={Boolean(checkedIds[item.id])}
                      onCheckedChange={(checked) =>
                        setCheckedIds((prev) => ({
                          ...prev,
                          [item.id]: checked === true,
                        }))
                      }
                    />
                    <Text component="p" variant="body4" className="landing-muted">
                      {item.detail}
                    </Text>
                  </div>
                  <span className="migration-badge">
                    <Text component="span" variant="caption">
                      {item.scope === 'all' ? 'All' : item.scope}
                    </Text>
                  </span>
                </div>
              ))}
            </Grid>
          </div>
        </Panel>

        <div className="landing-horizon-wrap">
          <Horizon
            mode="solar"
            numLines={10}
            lineThickness={8}
            height={100}
            aria-hidden="true"
          />
        </div>

        <footer className="landing-footer">
          <Text component="span" variant="caption" className="landing-muted">
            NEBULA DESIGN SYSTEM 2.0 · MIGRATION GUIDE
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
      </section>
    </main>
  );
}
