/**
 * OneRM Theme - Design system colors & constants
 * Migrated from Swift Extensions.swift color palette
 */

export const Colors = {
    // Primary brand
    accent: '#FF9500',         // Orange accent (from Swift Color.appAccent)
    accentLight: 'rgba(255, 149, 0, 0.15)',

    prGold: '#FFD700',          // PR trophy gold
    prGoldBg: 'rgba(255, 215, 0, 0.08)',

    success: '#34C759',
    successBg: 'rgba(52, 199, 89, 0.15)',
    error: '#FF3B30',
    errorBg: 'rgba(255, 59, 48, 0.15)',
    warning: '#FFD60A',

    // Effort colors
    effortEasy: '#34C759',
    effortModerate: '#FFD60A',
    effortHard: '#FF9500',
    effortMax: '#FF3B30',

    // Dark theme (primary)
    dark: {
        background: '#000000',
        surface: '#1C1C1E',
        surfaceSecondary: '#2C2C2E',
        surfaceTertiary: '#3A3A3C',
        text: '#FFFFFF',
        textSecondary: '#8E8E93',
        textTertiary: '#636366',
        border: 'rgba(255, 255, 255, 0.15)',
        borderLight: 'rgba(255, 255, 255, 0.08)',
        tabBar: '#1C1C1E',
        tabBarBorder: '#2C2C2E',
    },

    // Light theme
    light: {
        background: '#F2F2F7',
        surface: '#FFFFFF',
        surfaceSecondary: '#F2F2F7',
        surfaceTertiary: '#E5E5EA',
        text: '#000000',
        textSecondary: '#8E8E93',
        textTertiary: '#AEAEB2',
        border: 'rgba(0, 0, 0, 0.15)',
        borderLight: 'rgba(0, 0, 0, 0.06)',
        tabBar: '#FFFFFF',
        tabBarBorder: '#E5E5EA',
    },
};

export type ThemeColors = typeof Colors.dark;

export const getThemeColors = (scheme: 'light' | 'dark'): ThemeColors =>
    scheme === 'dark' ? Colors.dark : Colors.light;

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
};

export const Radius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    pill: 999,
};

export const FontSize = {
    caption2: 11,
    caption: 12,
    footnote: 13,
    subheadline: 15,
    body: 17,
    headline: 17,
    title3: 20,
    title2: 22,
    title: 28,
    largeTitle: 34,
};
