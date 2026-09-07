'use client'
import { useState, useEffect } from "react";
import {
    Button,
    IconButton,
    Text,
    Horizon,
    ThemeProvider
} from "nebula-ds-react-library";
import dynamic from "next/dynamic";
import {
    SunIcon,
    MoonIcon,
    CodeBracketIcon,
    ArrowTopRightOnSquareIcon,
    SparklesIcon
} from "@heroicons/react/24/outline";

const FramePanel = dynamic(() => import('nebula-ds-react-library').then(l => l.FramePanel), {
    ssr: false,
})

function useSafeBreakpoint() {
    const [breakpoint, setBreakpoint] = useState(() => {
        if (typeof window === 'undefined') {
            return { current: 'xl', isDesktop: true, isMobile: false, isTablet: false };
        }
        const width = window.innerWidth;
        const current = width < 640 ? 'xs' : width < 768 ? 'sm' : width < 1024 ? 'md' : width < 1280 ? 'lg' : width < 1536 ? 'xl' : '2xl';
        return {
            current,
            isDesktop: ['lg', 'xl', '2xl'].includes(current),
            isMobile: ['xs', 'sm'].includes(current),
            isTablet: current === 'md',
        };
    });

    useEffect(() => {
        const handleResize = () => {
            const width = window.innerWidth;
            const current = width < 640 ? 'xs' : width < 768 ? 'sm' : width < 1024 ? 'md' : width < 1280 ? 'lg' : width < 1536 ? 'xl' : '2xl';
            setBreakpoint({
                current,
                isDesktop: ['lg', 'xl', '2xl'].includes(current),
                isMobile: ['xs', 'sm'].includes(current),
                isTablet: current === 'md',
            });
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return breakpoint;
}

export default function Home() {
    const { isMobile, isTablet, isDesktop } = useSafeBreakpoint();
    const [theme, setTheme] = useState<'light' | 'dark'>('dark');

    const toggleTheme = () => {
        setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
    };

    const getTitleClass = () => {
        switch (true) {
            case isMobile:
                return 'header1';
            case isTablet:
                return 'display2';
            case isDesktop:
            default:
                return 'display1';
        }
    };

    const getContentParagraphClass = () => {
        switch (true) {
            case isMobile:
                return 'body3';
            case isTablet:
                return 'body2';
            case isDesktop:
            default:
                return 'body1';
        }
    };

    const getCtaButtonSizeClass = () => {
        switch (true) {
            case isMobile:
                return 'S';
            case isTablet:
                return 'M';
            case isDesktop:
            default:
                return 'L';
        }
    };

    return (
        <ThemeProvider theme={theme} className="landing-theme-wrapper">
            <div className="landing-wrapper">
                <main className="landing-container">
                    <FramePanel
                        className="landing-frame"
                        renderSideHeader={
                            <IconButton
                                size={isDesktop ? 'M' : 'S'}
                                rounded="LTop"
                                variant="standard"
                                icon={<SparklesIcon />}
                                title="Nebula LCARS"
                            />
                        }
                        renderSide={
                            isDesktop && (
                                <>
                                    <a
                                        href="https://github.com/mattyx96/nebula-ds-react-library"
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="GitHub Repository"
                                    >
                                        <IconButton
                                            size="M"
                                            variant="standard"
                                            icon={<CodeBracketIcon />}
                                            title="GitHub"
                                        />
                                    </a>
                                    <a
                                        href="https://nebula-ds-react-library.irongalaxy.space"
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label="Storybook Documentation"
                                    >
                                        <IconButton
                                            size="M"
                                            variant="standard"
                                            icon={<ArrowTopRightOnSquareIcon />}
                                            title="Documentation"
                                        />
                                    </a>
                                </>
                            )
                        }
                        title="Welcome"
                        renderHeader={
                            <>
                                <IconButton
                                    size={isDesktop ? 'M' : 'S'}
                                    variant="standard"
                                    onClick={toggleTheme}
                                    icon={theme === 'dark' ? <SunIcon /> : <MoonIcon />}
                                    title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                                    aria-label="Toggle theme"
                                />
                                <Button
                                    size={isDesktop ? 'M' : 'S'}
                                    variant="standard"
                                    rounded="R"
                                    className="button-header-large"
                                    text="v0.2.0"
                                />
                            </>
                        }
                        renderFooter={
                            <>
                                <Button
                                    size={isDesktop ? 'M' : 'S'}
                                    variant="standard"
                                    className={isDesktop ? 'button-footer-large' : 'button-hidden'}
                                    text="ONLINE"
                                />
                                <Button
                                    size={isDesktop ? 'M' : 'S'}
                                    rounded="R"
                                    variant="standard"
                                    className="button-footer-large"
                                    text="REACT 19"
                                />
                            </>
                        }
                    >
                        <div className={`hero-content ${isDesktop ? 'hero-content--desktop' : 'hero-content--mobile'}`}>
                            <div className="hero-text-block">
                                <Text variant={getTitleClass()} className="hero-title">
                                    Nebula Design-System
                                </Text>
                                <Text variant={getContentParagraphClass()} className="hero-description">
                                    A retro-futuristic design system inspired by 1970s space age style, Bauhaus principles,
                                    and Star Trek&apos;s LCARS interface.
                                </Text>
                                <Text variant={getContentParagraphClass()} className="hero-subtitle">
                                    A component library engineered for modern React.js.
                                </Text>
                                <div className="hero-actions">
                                    <a href="https://github.com/mattyx96/nebula-ds-react-library" target="_blank" rel="noreferrer">
                                        <Button
                                            size={getCtaButtonSizeClass()}
                                            variant="standard"
                                            leftIcon={<CodeBracketIcon className="cta-icon" />}
                                            text="GitHub"
                                        />
                                    </a>
                                    <a href="https://nebula-ds-react-library.irongalaxy.space" target="_blank" rel="noreferrer">
                                        <Button
                                            size={getCtaButtonSizeClass()}
                                            rounded="R"
                                            leftIcon={<ArrowTopRightOnSquareIcon className="cta-icon" />}
                                            text="Explore UI Components"
                                        />
                                    </a>
                                </div>
                            </div>
                        </div>
                    </FramePanel>

                    <div className="horizon-container">
                        <Horizon
                            inverse
                            numLines={7}
                            lineThickness={5}
                            thicknessDecayFactor={0.82}
                            distance={6}
                            distanceGrowthFactor={0.6}
                            height={48}
                            color={theme === 'dark' ? 'var(--nb-primary-500)' : 'var(--nb-background-contrast-primary-200)'}
                            className="landing-horizon"
                        />
                    </div>

                    <footer className="landing-footer">
                        <div className="footer-status-pill">
                            <span className="status-dot"></span>
                            <Text variant="caption" className="footer-text">
                                LCARS INTERFACE SPEC // RETRO-FUTURISTIC UI KIT // REACT 19
                            </Text>
                        </div>
                    </footer>
                </main>
            </div>
        </ThemeProvider>
    );
}
