/**
 * EmptyState - Placeholder with animated icon
 * Migrated from Swift EmptyStateView.swift
 */

import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '@/context/AppContext';
import { FontSize, Spacing, Radius } from '@/constants/theme';

interface Props {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle: string;
    actionTitle?: string;
    onAction?: () => void;
}

export const EmptyState: React.FC<Props> = ({ icon, title, subtitle, actionTitle, onAction }) => {
    const { theme } = useApp();
    const scale = useSharedValue(1);

    useEffect(() => {
        scale.value = withRepeat(
            withTiming(1.05, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
            -1,
            true
        );
    }, []);

    const circleStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    return (
        <View style={styles.container}>
            <Animated.View
                style={[
                    styles.iconCircle,
                    { backgroundColor: `${theme.text}15` },
                    circleStyle,
                ]}
            >
                <Ionicons name={icon} size={48} color={theme.text} />
            </Animated.View>

            <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{subtitle}</Text>

            {actionTitle && onAction && (
                <TouchableOpacity
                    onPress={onAction}
                    style={[styles.actionBtn, { backgroundColor: theme.text }]}
                    activeOpacity={0.8}
                >
                    <Text style={[styles.actionLabel, { color: theme.background }]}>{actionTitle}</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: Spacing.xxxl,
        paddingVertical: 60,
    },
    iconCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.xxl,
    },
    title: {
        fontSize: FontSize.title2,
        fontWeight: 'bold',
        marginBottom: Spacing.sm,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: FontSize.subheadline,
        textAlign: 'center',
        lineHeight: 22,
    },
    actionBtn: {
        marginTop: Spacing.xxl,
        paddingHorizontal: Spacing.xxxl,
        paddingVertical: 14,
        borderRadius: Radius.pill,
    },
    actionLabel: {
        fontSize: FontSize.body,
        fontWeight: '600',
    },
});
