'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRightIcon,
  ArrowTopRightOnSquareIcon,
  BookOpenIcon,
  CheckIcon,
  ClipboardDocumentIcon,
  CodeBracketIcon,
  CubeIcon,
  DocumentTextIcon,
  MoonIcon,
  PaperAirplaneIcon,
  QueueListIcon,
  RocketLaunchIcon,
  SparklesIcon,
  Squares2X2Icon,
  SunIcon,
  SwatchIcon,
  WalletIcon,
} from '@heroicons/react/24/solid';
import {
  Button,
  Dialog,
  Grid,
  GridItem,
  Horizon,
  Input,
  Panel,
  PanelActionGroup,
  SegmentedControl,
  Select,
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
  getStylePresetMeta,
  GITHUB_URL,
  SITE_URL,
  STYLE_PRESETS,
} from '../lib/stylePresets';

type PackageManager = 'pnpm' | 'npm' | 'yarn';

const INSTALL_COMMANDS: Record<PackageManager, string> = {
  pnpm: 'pnpm add nebula-ds-react-library @heroicons/react class-variance-authority clsx',
  npm: 'npm install nebula-ds-react-library @heroicons/react class-variance-authority clsx',
  yarn: 'yarn add nebula-ds-react-library @heroicons/react class-variance-authority clsx',
};

const STARTER_SNIPPET = `import {
  ThemeProvider, FlashProvider, ToastProvider,
  Panel, PanelActionGroup, Button, Text,
} from 'nebula-ds-react-library';
import 'nebula-ds-react-library/style';

export function Console() {
  return (
    <ThemeProvider theme="light" stylePreset="gemini-orbital" target="document">
      <FlashProvider>
        <ToastProvider>
          <Panel
            surface="elevated"
            title="Mission Control"
            footerActions={
              <PanelActionGroup
                items={[{ id: 'launch', label: 'Launch', variant: 'filled' }]}
              />
            }
          >
            <Text component="p" variant="body2">
              Zero literal colors. Pure sculpted geometry.
            </Text>
          </Panel>
        </ToastProvider>
      </FlashProvider>
    </ThemeProvider>
  );
}`;

const ORBIT_OPTIONS = [
  { label: 'Low Earth Orbit (LEO · 400 km)', value: 'leo' },
  { label: 'Geostationary Transfer (GTO)', value: 'gto' },
  { label: 'Lunar Gateway (NRHO)', value: 'lunar' },
  { label: 'Mars Insertion (TMI)', value: 'mars' },
];

const HERO_STATS = [
  { value: '18+', label: 'Components' },
  { value: '4', label: 'Style Presets' },
  { value: '100%', label: 'Tokenized CSS' },
  { value: 'WCAG AA', label: 'Contrast Checked' },
];

const APP_EXAMPLES = [
  {
    id: 'app-shell',
    title: 'Viewport App Shell',
    tag: 'Layout & Horizon',
    description:
      'Pinned sculpted header, flanks, and footer bays over an internally scrolling workspace with an orbital backdrop.',
    url: `${GITHUB_URL}/tree/main/examples/app-shell`,
    icon: Squares2X2Icon,
  },
  {
    id: 'todo-app',
    title: 'Mission Tasks',
    tag: 'Forms & Lists',
    description:
      'Interactive task triage with stacked LCARS input caps, priority filters, and dual-channel flash/toast feedback.',
    url: `${GITHUB_URL}/tree/main/examples/todo-app`,
    icon: QueueListIcon,
  },
  {
    id: 'expense-tracker',
    title: 'Crew Budget',
    tag: 'Telemetry & Data',
    description:
      'Responsive grid dashboard combining recessed metric wells, category selects, and budget allocation controls.',
    url: `${GITHUB_URL}/tree/main/examples/expense-tracker`,
    icon: WalletIcon,
  },
  {
    id: 'notes-app',
    title: 'Subspace Notes',
    tag: 'Split Workspace',
    description:
      'Selectable interactive cards, structured note editing, and adaptive mobile bottom sheets for bay actions.',
    url: `${GITHUB_URL}/tree/main/examples/notes-app`,
    icon: DocumentTextIcon,
  },
];

const DX_CARDS = [
  {
    title: 'Zero-Config Design Tokens',
    description:
      'One CSS import ships light/dark palettes, 4 style presets, spacing scales, and concentric scoop geometry.',
  },
  {
    title: 'Zag.js State Machines',
    description:
      'Accessible keyboard navigation, focus management, and roving tabindex powered by pinned @zag-js/* machines.',
  },
  {
    title: 'AI-Ready Agent Skill',
    description:
      'Bundled llms.txt index and consumer skill docs teach coding assistants every Nebula rule automatically.',
  },
];

const openExternal = (url: string) => {
  window.open(url, '_blank', 'noopener,noreferrer');
};

const scrollToSection = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
};

/**
 * Full agency-style showcase landing page for Nebula Design System 2.0.
 * Built strictly with Nebula components and `--nb-*` semantic tokens.
 */
export function LandingPageClient() {
  const router = useRouter();
  const { theme, setTheme, stylePreset, setStylePreset } = useTheme();
  const { flash } = useFlash();
  const toast = useToast();

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [horizonMode, setHorizonMode] = useState<HorizonMode>('orbital');
  const [horizonCurvature, setHorizonCurvature] = useState(42);
  const [telemetryLock, setTelemetryLock] = useState(true);
  const [pillarSwitch, setPillarSwitch] = useState(true);

  const [callsign, setCallsign] = useState('AURORA-07');
  const [callsignError, setCallsignError] = useState<string[]>([]);
  const [orbit, setOrbit] = useState('leo');
  const [thruster, setThruster] = useState(75);
  const [dualChannel, setDualChannel] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [pkgManager, setPkgManager] = useState<PackageManager>('pnpm');
  const [copied, setCopied] = useState(false);

  const activeStyle = getStylePresetMeta(stylePreset);

  const goToMigration = () => {
    router.push('/migration');
  };

  const handleDispatchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = callsign.trim();
    if (!trimmed) {
      setCallsignError(['Enter a mission callsign before transmitting.']);
      if (dualChannel) flash('error');
      toast.error({
        title: 'Transmission blocked',
        description: 'Callsign field is required to route telemetry.',
      });
      return;
    }

    setCallsignError([]);
    const orbitLabel =
      ORBIT_OPTIONS.find((item) => item.value === orbit)?.label ?? orbit.toUpperCase();
    if (dualChannel) flash('success');
    toast.success({
      title: `Dispatch sent · ${trimmed}`,
      description: `${orbitLabel} at ${thruster}% thruster allocation.`,
    });
  };

  const handleDispatchReset = () => {
    setCallsign('AURORA-07');
    setCallsignError([]);
    setOrbit('leo');
    setThruster(75);
    setDualChannel(true);
    toast.info({
      title: 'Console reset',
      description: 'Mission Dispatch restored to nominal defaults.',
    });
  };

  const handleCopyInstall = async () => {
    const command = INSTALL_COMMANDS[pkgManager];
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
        title: 'Install command copied',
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

  return (
    <main className="landing-page">
      {/* 1. Hero Sculpted Console + Live Horizon */}
      <section className="landing-section" aria-label="Introduction">
        <Panel
          surface="elevated"
          title="Nebula 2.0"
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
                  id: 'migration',
                  label: '2.0 Migration',
                  icon: <BookOpenIcon />,
                  onClick: goToMigration,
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
                        id: 'presets',
                        label: 'Style Presets',
                        icon: <SwatchIcon />,
                        onClick: () => scrollToSection('nb-style-presets'),
                      },
                      {
                        id: 'docs',
                        label: 'Storybook Docs',
                        icon: <ArrowTopRightOnSquareIcon />,
                        onClick: () => openExternal(DOCS_URL),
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
                  id: 'rail-showcase',
                  label: 'Interactive Showcase',
                  icon: <CubeIcon />,
                  iconOnly: true,
                  variant: 'outlined',
                  rounded: 'L',
                  onClick: () => scrollToSection('nb-showcase'),
                },
                {
                  id: 'rail-presets',
                  label: 'Style Presets',
                  icon: <SwatchIcon />,
                  iconOnly: true,
                  rounded: 'L',
                  onClick: () => scrollToSection('nb-style-presets'),
                },
                {
                  id: 'rail-quickstart',
                  label: 'Quickstart',
                  icon: <RocketLaunchIcon />,
                  iconOnly: true,
                  rounded: 'L',
                  onClick: () => scrollToSection('nb-quickstart'),
                },
                {
                  id: 'rail-migration',
                  label: '2.0 Migration Guide',
                  icon: <BookOpenIcon />,
                  iconOnly: true,
                  rounded: 'L',
                  onClick: goToMigration,
                },
              ]}
            />
          }
          footerActions={
            <PanelActionGroup
              items={[
                {
                  id: 'footer-migration',
                  label: '2.0 Migration Guide',
                  variant: 'standard',
                  onClick: goToMigration,
                },
                {
                  id: 'footer-site',
                  label: 'irongalaxy.space',
                  variant: 'outlined',
                  rightIcon: <ArrowTopRightOnSquareIcon />,
                  onClick: () => openExternal(SITE_URL),
                },
              ]}
            />
          }
        >
          <Grid columns={{ base: 1, lg: 12 }} gap={6} align="center">
            <GridItem colSpan={{ base: 1, lg: 7 }}>
              <div className="landing-hero-copy">
                <span className="landing-eyebrow">
                  <span className="landing-eyebrow-dot" aria-hidden="true" />
                  <Text component="span" variant="caption">
                    IRONGALAXY · NEBULA DESIGN SYSTEM 2.0
                  </Text>
                </span>

                <Text component="h1" variant="display2">
                  Retro-futuristic UI. Engineered like flight hardware.
                </Text>

                <Text component="p" variant="body1" className="landing-lead">
                  1970s space-age optimism, Bauhaus geometric discipline, and LCARS
                  interface grammar — shipped as sculpted SVG hulls, tactile detent
                  controls, and four instant style presets for React 19.
                </Text>

                <div className="landing-cta-bar">
                  <Button
                    variant="outlined"
                    size="M"
                    rounded="L"
                    leftIcon={<RocketLaunchIcon />}
                    text="Quickstart"
                    onClick={() => scrollToSection('nb-quickstart')}
                  />
                  <Button
                    variant="filled"
                    size="M"
                    rounded="R"
                    rightIcon={<ArrowRightIcon />}
                    text="Explore Storybook"
                    onClick={() => openExternal(DOCS_URL)}
                  />
                </div>

                <Grid columns={{ base: 2, sm: 4 }} gap={3}>
                  {HERO_STATS.map((stat) => (
                    <div key={stat.label} className="landing-stat">
                      <Text
                        component="span"
                        variant="header5"
                        className="landing-stat-value"
                      >
                        {stat.value}
                      </Text>
                      <Text
                        component="span"
                        variant="caption"
                        className="landing-muted"
                      >
                        {stat.label}
                      </Text>
                    </div>
                  ))}
                </Grid>
              </div>
            </GridItem>

            <GridItem colSpan={{ base: 1, lg: 5 }}>
              <Panel
                surface="default"
                title="Live Flight Deck"
                titlePlacement="inside"
                footerActions={
                  <PanelActionGroup
                    items={[
                      {
                        id: 'test-signal',
                        label: 'Test Signal',
                        variant: 'outlined',
                        icon: <SparklesIcon />,
                        onClick: () => {
                          flash('success');
                          toast.success({
                            title: 'Flight Deck online',
                            description: `Horizon running in ${horizonMode} mode at ${horizonCurvature}px pitch.`,
                          });
                        },
                      },
                    ]}
                  />
                }
              >
                <div className="landing-console-stack">
                  <SegmentedControl
                    label="Horizon mode"
                    value={horizonMode}
                    onValueChange={(value) => setHorizonMode(value as HorizonMode)}
                    options={[
                      { value: 'orbital', label: 'Orbital' },
                      { value: 'solar', label: 'Solar' },
                      { value: 'telemetry', label: 'Telemetry' },
                    ]}
                  />

                  <Slider
                    label="Orbital curvature"
                    min={0}
                    max={84}
                    step={2}
                    unit="px"
                    value={horizonCurvature}
                    onValueChange={setHorizonCurvature}
                    stops={[0, 28, 56, 84]}
                    disabled={horizonMode !== 'orbital'}
                  />

                  <Switch
                    label="Telemetry scan lock"
                    description="Drives live animation when Horizon is in Telemetry mode."
                    checked={telemetryLock}
                    onCheckedChange={setTelemetryLock}
                  />
                </div>
              </Panel>
            </GridItem>
          </Grid>
        </Panel>

        <div className="landing-horizon-wrap">
          <Horizon
            mode={horizonMode}
            curvature={horizonCurvature}
            scanning={telemetryLock}
            numLines={14}
            lineThickness={10}
            height={160}
            aria-hidden="true"
          />
        </div>
      </section>

      {/* 2. Design Language Pillars */}
      <section className="landing-section" aria-labelledby="nb-pillars-heading">
        <div className="landing-section-head">
          <span className="landing-eyebrow">
            <Text component="span" variant="caption">
              01 · DESIGN LANGUAGE
            </Text>
          </span>
          <Text component="h2" variant="header2" id="nb-pillars-heading">
            Structure over decoration.
          </Text>
          <Text component="p" variant="body2" className="landing-muted">
            Every surface, corner, ring, and type scale follows a single canonical grammar —
            so teams move faster without drifting off-system.
          </Text>
        </div>

        <Grid columns={{ base: 1, md: 3 }} gap={5}>
          <Panel flat surface="default" outline="200">
            <div className="landing-pillar">
              <div className="landing-pillar-copy">
                <Text component="span" variant="caption" className="landing-muted">
                  PILLAR 01
                </Text>
                <Text component="h3" variant="header5">
                  Space-Age Hardware
                </Text>
                <Text component="p" variant="body3" className="landing-muted">
                  Detent rocker switches, gliding segmented rails, and vernier faders feel
                  machined rather than painted.
                </Text>
              </div>
              <div className="landing-specimen">
                <Switch
                  label="Auxiliary power"
                  checked={pillarSwitch}
                  onCheckedChange={setPillarSwitch}
                />
              </div>
            </div>
          </Panel>

          <Panel flat surface="default" outline="200">
            <div className="landing-pillar">
              <div className="landing-pillar-copy">
                <Text component="span" variant="caption" className="landing-muted">
                  PILLAR 02
                </Text>
                <Text component="h3" variant="header5">
                  Bauhaus Token Discipline
                </Text>
                <Text component="p" variant="body3" className="landing-muted">
                  Zero literal colors, spacings, or font sizes. Three-tier nested surfaces
                  step down automatically from elevated to subtle.
                </Text>
              </div>
              <div className="landing-specimen">
                <div className="landing-tiers">
                  <div className="landing-tier-chip landing-tier-chip--elevated">
                    <Text component="span" variant="caption">
                      Elevated
                    </Text>
                  </div>
                  <div className="landing-tier-chip landing-tier-chip--default">
                    <Text component="span" variant="caption">
                      Default
                    </Text>
                  </div>
                  <div className="landing-tier-chip landing-tier-chip--subtle">
                    <Text component="span" variant="caption">
                      Subtle
                    </Text>
                  </div>
                </div>
              </div>
            </div>
          </Panel>

          <Panel flat surface="default" outline="200">
            <div className="landing-pillar">
              <div className="landing-pillar-copy">
                <Text component="span" variant="caption" className="landing-muted">
                  PILLAR 03
                </Text>
                <Text component="h3" variant="header5">
                  LCARS Corner Grammar
                </Text>
                <Text component="p" variant="body3" className="landing-muted">
                  Streamlined Default, L, and R caps pair horizontally into pills and
                  half-pills that point outward from the hull.
                </Text>
              </div>
              <div className="landing-specimen">
                <div className="landing-cta-bar">
                  <Button variant="standard" size="S" rounded="L" text="Prev" />
                  <Button variant="standard" size="S" rounded="Default" text="Hold" />
                  <Button variant="outlined" size="S" rounded="R" text="Next" />
                </div>
              </div>
            </div>
          </Panel>
        </Grid>
      </section>

      {/* 3. Live Style Preset Switcher */}
      <section
        id="nb-style-presets"
        className="landing-section"
        aria-label="Style presets"
      >
        <Panel
          surface="elevated"
          title="Style Presets"
          headerActions={
            <PanelActionGroup
              items={[
                {
                  id: 'preset-theme',
                  label: theme === 'light' ? 'Switch to Dark' : 'Switch to Light',
                  icon: theme === 'light' ? <MoonIcon /> : <SunIcon />,
                  onClick: () => setTheme(theme === 'light' ? 'dark' : 'light'),
                },
              ]}
            />
          }
          footerActions={
            <PanelActionGroup
              items={[
                {
                  id: 'preset-migration',
                  label: '2.0 Migration',
                  variant: 'standard',
                  onClick: goToMigration,
                },
                {
                  id: 'preset-docs',
                  label: 'Storybook Docs',
                  variant: 'filled',
                  rightIcon: <ArrowRightIcon />,
                  onClick: () => openExternal(DOCS_URL),
                },
              ]}
            />
          }
        >
          <div className="landing-console-stack">
            <div className="landing-section-head">
              <Text component="h2" variant="header3">
                Four distinct eras. One component API.
              </Text>
              <Text component="p" variant="body2" className="landing-muted">
                Click any card to transform this entire page live — typography, ceramic
                surfaces, primary accents, and scoop radii swap cleanly through CSS variables.
              </Text>
            </div>

            <Grid columns={{ base: 1, sm: 2, lg: 4 }} gap={4}>
              {STYLE_PRESETS.map((prop) => {
                const selected = prop.id === stylePreset;
                return (
                  <Panel
                    key={prop.id}
                    flat
                    interactive
                    surface={selected ? 'default' : 'subtle'}
                    outline={selected ? '500' : '200'}
                    onClick={() => {
                      setStylePreset(prop.id);
                      toast.info({
                        title: `Preset · ${prop.name}`,
                        description: `${prop.fonts.display} + ${prop.fonts.mono}`,
                      });
                    }}
                  >
                    <div className="landing-preset-card">
                      <div className="landing-preset-head">
                        <Text component="h3" variant="header6">
                          {prop.shortLabel}
                        </Text>
                        {selected ? (
                          <span className="landing-active-tag">
                            <Text component="span" variant="caption">
                              Active
                            </Text>
                          </span>
                        ) : (
                          <Text
                            component="span"
                            variant="caption"
                            className="landing-muted"
                          >
                            {prop.delta}
                          </Text>
                        )}
                      </div>

                      <ThemeProvider theme={theme} stylePreset={prop.id} target="subtree">
                        <div className="landing-swatches" aria-hidden="true">
                          <span className="landing-swatch landing-swatch--bg" />
                          <span className="landing-swatch landing-swatch--secondary" />
                          <span className="landing-swatch landing-swatch--contrast" />
                          <span className="landing-swatch landing-swatch--primary" />
                          <span className="landing-swatch landing-swatch--accent" />
                        </div>
                      </ThemeProvider>

                      <div className="landing-pillar-copy">
                        <Text component="span" variant="caption">
                          {prop.fonts.display}
                        </Text>
                        <Text
                          component="p"
                          variant="body4"
                          className="landing-muted"
                        >
                          {prop.cornerSignature}
                        </Text>
                      </div>
                    </div>
                  </Panel>
                );
              })}
            </Grid>
          </div>
        </Panel>
      </section>

      {/* 4. Interactive Component Showcase */}
      <section
        id="nb-showcase"
        className="landing-section"
        aria-labelledby="nb-showcase-heading"
      >
        <div className="landing-section-head">
          <span className="landing-eyebrow">
            <Text component="span" variant="caption">
              02 · INTERACTIVE SHOWCASE
            </Text>
          </span>
          <Text component="h2" variant="header2" id="nb-showcase-heading">
            Every control feels engineered.
          </Text>
          <Text component="p" variant="body2" className="landing-muted">
            Forms dock directly into sculpted Panel bays, typography adapts to the active
            preset, and overlays respond cleanly on desktop and mobile.
          </Text>
        </div>

        <Grid columns={{ base: 1, lg: 12 }} gap={5} align="start">
          <GridItem colSpan={{ base: 1, lg: 7 }}>
            <Panel
              surface="default"
              title="Mission Dispatch"
              as="form"
              onSubmit={handleDispatchSubmit}
              footerActions={
                <PanelActionGroup
                  items={[
                    {
                      id: 'dispatch-reset',
                      label: 'Reset',
                      variant: 'standard',
                      onClick: handleDispatchReset,
                    },
                    {
                      id: 'dispatch-submit',
                      label: 'Transmit',
                      type: 'submit',
                      variant: 'filled',
                      icon: <PaperAirplaneIcon />,
                    },
                  ]}
                />
              }
            >
              <div className="landing-console-stack">
                <Input
                  label="Mission callsign"
                  placeholder="e.g. APOLLO-11"
                  value={callsign}
                  clearable
                  fullWidth
                  onClear={() => setCallsign('')}
                  onChange={(event) => {
                    setCallsign(event.target.value);
                    if (callsignError.length > 0) setCallsignError([]);
                  }}
                  errors={callsignError}
                  helperText="Clear the field and transmit to preview dual-channel error feedback."
                />

                {mounted && (
                  <Select
                    label="Target orbit"
                    placeholder="Select orbit profile"
                    variant="standard"
                    items={ORBIT_OPTIONS}
                    value={[orbit]}
                    onValueChange={(next) => {
                      if (next[0]) setOrbit(next[0]);
                    }}
                  />
                )}

                <Slider
                  label="Thruster allocation"
                  min={0}
                  max={100}
                  step={5}
                  value={thruster}
                  onValueChange={setThruster}
                  stops={[25, 50, 75, 100]}
                />

                <Switch
                  label="Dual-channel flash feedback"
                  description="Pairs whole-UI Flash blink with an LCARS elbow Toast notification."
                  checked={dualChannel}
                  onCheckedChange={setDualChannel}
                />
              </div>
            </Panel>
          </GridItem>

          <GridItem colSpan={{ base: 1, lg: 5 }}>
            <div className="landing-console-stack">
              <Panel flat surface="default" outline="200">
                <div className="landing-console-stack">
                  <Text component="span" variant="caption" className="landing-muted">
                    TYPOGRAPHY VOICES · {activeStyle.shortLabel.toUpperCase()}
                  </Text>

                  <div className="landing-type-row">
                    <Text component="span" variant="caption" className="landing-muted">
                      Display · {activeStyle.fonts.display}
                    </Text>
                    <Text component="p" variant="header3">
                      Flight Deck
                    </Text>
                  </div>

                  <div className="landing-type-row">
                    <Text component="span" variant="caption" className="landing-muted">
                      Body · {activeStyle.fonts.mono}
                    </Text>
                    <Text component="p" variant="body2">
                      High-clarity prose engineered for calm scanning across dense consoles.
                    </Text>
                  </div>

                  <div className="landing-type-row">
                    <Text component="span" variant="caption" className="landing-muted">
                      Telemetry · Caption
                    </Text>
                    <Text component="p" variant="caption">
                      ORBIT {orbit.toUpperCase()} · THRUSTER {thruster}% · NOMINAL
                    </Text>
                  </div>
                </div>
              </Panel>

              <Panel
                surface="default"
                outline="200"
                footerActions={
                  <PanelActionGroup
                    items={[
                      {
                        id: 'preview-dialog',
                        label: 'Preview Sculpted Dialog',
                        icon: <SparklesIcon />,
                        variant: 'outlined',
                        onClick: () => setDialogOpen(true),
                      },
                    ]}
                  />
                }
              >
                <div className="landing-console-stack">
                  <Text component="span" variant="caption" className="landing-muted">
                    OVERLAYS &amp; STACKING
                  </Text>
                  <Text component="p" variant="body3" className="landing-muted">
                    Full-pill stacking keeps inner buttons flat and pushes heavy caps to
                    the outer edges.
                  </Text>

                  <div className="landing-cta-bar">
                    <Button variant="standard" size="S" rounded="L" text="Draft" />
                    <Button variant="standard" size="S" rounded="Default" text="Stage" />
                    <Button variant="outlined" size="S" rounded="R" text="Verify" />
                  </div>

                  <Dialog
                    open={dialogOpen}
                    onOpenChange={setDialogOpen}
                    title="Orbital Confirmation"
                    description="Frosted backdrop veil paired with a neutral sculpted Panel hull."
                    footerActions={
                      <PanelActionGroup
                        compactMax={2}
                        items={[
                          {
                            id: 'dialog-close',
                            label: 'Close',
                            variant: 'standard',
                            onClick: () => setDialogOpen(false),
                          },
                          {
                            id: 'dialog-confirm',
                            label: 'Acknowledge',
                            variant: 'filled',
                            onClick: () => {
                              setDialogOpen(false);
                              flash('success');
                              toast.success({
                                title: 'Telemetry acknowledged',
                                description: 'Modal state machine returned focus cleanly.',
                              });
                            },
                          },
                        ]}
                      />
                    }
                  >
                    <Text component="p" variant="body3" className="landing-muted">
                      Built on @zag-js/dialog with Escape handling, outside-click
                      dismissal, and full theme inheritance through document portals.
                    </Text>
                  </Dialog>
                </div>
              </Panel>
            </div>
          </GridItem>
        </Grid>
      </section>

      {/* 5. Real-World App Examples Gallery */}
      <section className="landing-section" aria-labelledby="nb-examples-heading">
        <div className="landing-section-head">
          <span className="landing-eyebrow">
            <Text component="span" variant="caption">
              03 · FULL-PAGE RECIPES
            </Text>
          </span>
          <Text component="h2" variant="header2" id="nb-examples-heading">
            Ship complete apps, not just buttons.
          </Text>
          <Text component="p" variant="body2" className="landing-muted">
            Each upstream recipe demonstrates responsive grids, sculpted viewport shells,
            and adaptive mobile bottom sheets — inspect the source directly on GitHub.
          </Text>
        </div>

        <Grid columns={{ base: 1, sm: 2, lg: 4 }} gap={5}>
          {APP_EXAMPLES.map((example) => {
            const IconComponent = example.icon;
            return (
              <Panel
                key={example.id}
                flat
                interactive
                surface="default"
                outline="200"
                onClick={() => openExternal(example.url)}
              >
                <div className="landing-app-card">
                  <div className="landing-pillar-copy">
                    <div className="landing-app-head">
                      <IconComponent className="landing-app-icon" aria-hidden="true" />
                      <Text
                        component="span"
                        variant="caption"
                        className="landing-muted"
                      >
                        {example.tag}
                      </Text>
                    </div>
                    <Text component="h3" variant="header5">
                      {example.title}
                    </Text>
                    <Text
                      component="p"
                      variant="body3"
                      className="landing-muted"
                    >
                      {example.description}
                    </Text>
                  </div>

                  <div className="landing-preset-head">
                    <Text component="span" variant="caption">
                      Inspect recipe on GitHub
                    </Text>
                    <ArrowTopRightOnSquareIcon
                      className="landing-app-icon"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Panel>
            );
          })}
        </Grid>
      </section>

      {/* 6. Developer Experience & Quickstart */}
      <section
        id="nb-quickstart"
        className="landing-section"
        aria-label="Quickstart"
      >
        <Panel surface="elevated" title="Quickstart">
          <Grid columns={{ base: 1, lg: 12 }} gap={6} align="start">
            <GridItem colSpan={{ base: 1, lg: 5 }}>
              <div className="landing-console-stack">
                {DX_CARDS.map((card) => (
                  <Panel key={card.title} flat surface="subtle" outline="200">
                    <div className="landing-dx-item">
                      <Text component="h3" variant="header6">
                        {card.title}
                      </Text>
                      <Text
                        component="p"
                        variant="body3"
                        className="landing-muted"
                      >
                        {card.description}
                      </Text>
                    </div>
                  </Panel>
                ))}
              </div>
            </GridItem>

            <GridItem colSpan={{ base: 1, lg: 7 }}>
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
                  label="Install command"
                  readOnly
                  fullWidth
                  value={INSTALL_COMMANDS[pkgManager]}
                  action={
                    <Button
                      variant="filled"
                      size="M"
                      rounded="R"
                      leftIcon={copied ? <CheckIcon /> : <ClipboardDocumentIcon />}
                      text={copied ? 'Copied' : 'Copy'}
                      onClick={handleCopyInstall}
                    />
                  }
                />

                <pre className="landing-code">
                  <code>{STARTER_SNIPPET}</code>
                </pre>
              </div>
            </GridItem>
          </Grid>
        </Panel>
      </section>

      {/* 7. Closing Launch Banner + Signature Horizon & Footer */}
      <section className="landing-section" aria-label="Launch">
        <Panel surface="elevated" accentBorder title="Ready for Launch">
          <div className="landing-closing">
            <span className="landing-eyebrow">
              <Text component="span" variant="caption">
                MIT LICENSED · REACT 19
              </Text>
            </span>

            <Text component="h2" variant="header2">
              Build interfaces worth remembering.
            </Text>

            <Text component="p" variant="body1" className="landing-lead">
              Explore every component variant, upgrade an existing 0.X.X application with
              the step-by-step migration guide, or install Nebula 2.0 and ship your first
              sculpted shell in minutes.
            </Text>

            <div className="landing-cta-bar landing-cta-bar--center">
              <Button
                variant="standard"
                size="M"
                rounded="L"
                leftIcon={<BookOpenIcon />}
                text="Storybook Docs"
                onClick={() => openExternal(DOCS_URL)}
              />
              <Button
                variant="outlined"
                size="M"
                rounded="Default"
                leftIcon={<CodeBracketIcon />}
                text="GitHub"
                onClick={() => openExternal(GITHUB_URL)}
              />
              <Button
                variant="filled"
                size="M"
                rounded="R"
                rightIcon={<ArrowRightIcon />}
                text="2.0 Migration Guide"
                onClick={goToMigration}
              />
            </div>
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
            NEBULA DESIGN SYSTEM 2.0 · IRONGALAXY
          </Text>
          <div className="landing-cta-bar">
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
              text="Quickstart"
              onClick={() => scrollToSection('nb-quickstart')}
            />
            <Button
              variant="text"
              size="S"
              text="2.0 Migration"
              onClick={goToMigration}
            />
          </div>
        </footer>
      </section>
    </main>
  );
}
