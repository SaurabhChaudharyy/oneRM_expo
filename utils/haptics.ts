/**
 * HapticManager - Cross-platform haptic feedback
 * Migrated from Swift HapticManager.swift
 *
 * Uses expo-haptics on native, silently no-ops on web.
 */

import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

class HapticManager {
    private isNative = Platform.OS === 'ios' || Platform.OS === 'android';

    light() {
        if (this.isNative) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    medium() {
        if (this.isNative) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    heavy() {
        if (this.isNative) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }

    selection() {
        if (this.isNative) Haptics.selectionAsync();
    }

    success() {
        if (this.isNative) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    warning() {
        if (this.isNative) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }

    error() {
        if (this.isNative) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
}

export const haptics = new HapticManager();
