/**
 * LoadingOverlay - Full-screen loading with spinning indicator
 * Migrated from Swift LoadingView.swift
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    Easing,
} from 'react-native-reanimated';
import { Colors, FontSize, Spacing, Radius } from '@/constants/theme';

interface Props {
    message?: string;
}

export const LoadingOverlay: React.FC<Props> = ({ message = 'Loading...' }) => {
    const rotation = useSharedValue(0);

    useEffect(() => {
        rotation.value = withRepeat(
            withTiming(360, { duration: 1000, easing: Easing.linear }),
            -1,
            false
        );
    }, []);

    const spinStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${rotation.value}deg` }],
    }));

    return (
        <View style={styles.overlay}>
            <View style={styles.card}>
                <View style={styles.spinnerContainer}>
                    <View style={styles.spinnerTrack} />
                    <Animated.View style={[styles.spinner, spinStyle]} />
                </View>
                <Text style={styles.message}>{message}</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 999,
    },
    card: {
        backgroundColor: 'rgba(44,44,46,0.95)',
        padding: Spacing.xxxl,
        borderRadius: Radius.xl,
        alignItems: 'center',
        gap: Spacing.xl,
    },
    spinnerContainer: {
        width: 50,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
    },
    spinnerTrack: {
        position: 'absolute',
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 4,
        borderColor: 'rgba(255,149,0,0.3)',
    },
    spinner: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 4,
        borderColor: 'transparent',
        borderTopColor: '#FFFFFF',
        borderRightColor: '#FFFFFF',
    },
    message: {
        fontSize: FontSize.subheadline,
        fontWeight: '500',
        color: '#8E8E93',
    },
});
