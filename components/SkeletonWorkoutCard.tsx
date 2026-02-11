/**
 * SkeletonWorkoutCard - Loading placeholder for workout list items
 * Migrated from Swift SkeletonWorkoutCard.swift
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export const SkeletonWorkoutCard = () => {
    const { theme } = useApp();
    const opacity = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, {
                    toValue: 0.7,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0.3,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ])
        );
        loop.start();
        return () => loop.stop();
    }, []);

    // Skeleton color based on theme
    const skeletonColor = theme.surfaceTertiary;

    return (
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
            {/* Header placeholder */}
            <View style={styles.header}>
                <View style={styles.leftCol}>
                    <Animated.View style={[styles.titleBar, { opacity, backgroundColor: skeletonColor }]} />
                    <Animated.View style={[styles.subtitleBar, { opacity, backgroundColor: skeletonColor }]} />
                </View>
                <View style={styles.rightCol}>
                    <Animated.View style={[styles.statBarTop, { opacity, backgroundColor: skeletonColor }]} />
                    <Animated.View style={[styles.statBarBottom, { opacity, backgroundColor: skeletonColor }]} />
                </View>
            </View>

            {/* Chips placeholder */}
            <View style={styles.chipRow}>
                {[1, 2, 3].map(i => (
                    <Animated.View
                        key={i}
                        style={[styles.chip, { opacity, backgroundColor: skeletonColor }]}
                    />
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        padding: Spacing.lg,
        borderRadius: Radius.lg,
        marginBottom: Spacing.md,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: Spacing.md,
    },
    leftCol: { gap: 6 },
    rightCol: { alignItems: 'flex-end', gap: 6 },

    titleBar: { width: 120, height: 20, borderRadius: 4 },
    subtitleBar: { width: 80, height: 14, borderRadius: 4 },

    statBarTop: { width: 60, height: 14, borderRadius: 4 },
    statBarBottom: { width: 50, height: 18, borderRadius: 4 },

    chipRow: { flexDirection: 'row', gap: 8 },
    chip: { width: 60, height: 24, borderRadius: 12 },
});
