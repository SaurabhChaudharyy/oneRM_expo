/**
 * Settings Screen (Tab 3)
 * Migrated from Swift SettingsView.swift
 *
 * Weight unit preference, data management, app info.
 */

import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Alert,
    StyleSheet,
    Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '@/context/AppContext';
import { WeightUnit } from '@/models/types';
import { Colors, FontSize, Spacing, Radius } from '@/constants/theme';
import { haptics } from '@/utils/haptics';

export default function SettingsScreen() {
    const { theme, preferences, setDefaultUnit, workouts, personalRecords, resetAllData } = useApp();
    const unit = preferences.defaultWeightUnit;

    const handleResetData = () => {
        Alert.alert(
            'Reset All Data',
            'This will delete all workouts, personal records, and custom muscle groups. This cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Reset',
                    style: 'destructive',
                    onPress: async () => {
                        await resetAllData();
                        haptics.success();
                        Alert.alert('Done', 'All data has been reset.');
                    },
                },
            ]
        );
    };

    return (
        <ScrollView
            style={[styles.screen, { backgroundColor: theme.background }]}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >
            {/* Weight Unit */}
            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>PREFERENCES</Text>
                <View style={[styles.card, { backgroundColor: theme.surface }]}>
                    <View style={styles.row}>
                        <Ionicons name="scale-outline" size={20} color={Colors.accent} />
                        <Text style={[styles.rowLabel, { color: theme.text }]}>Default Weight Unit</Text>
                    </View>
                    <View style={styles.unitToggle}>
                        <TouchableOpacity
                            onPress={() => { setDefaultUnit('lbs'); haptics.selection(); }}
                            style={[
                                styles.unitBtn,
                                {
                                    backgroundColor: unit === 'lbs' ? theme.text : 'transparent',
                                },
                            ]}
                        >
                            <Text
                                style={[
                                    styles.unitBtnLabel,
                                    { color: unit === 'lbs' ? theme.background : theme.textSecondary },
                                ]}
                            >
                                lbs
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => { setDefaultUnit('kg'); haptics.selection(); }}
                            style={[
                                styles.unitBtn,
                                {
                                    backgroundColor: unit === 'kg' ? theme.text : 'transparent',
                                },
                            ]}
                        >
                            <Text
                                style={[
                                    styles.unitBtnLabel,
                                    { color: unit === 'kg' ? theme.background : theme.textSecondary },
                                ]}
                            >
                                kg
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* Stats */}
            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>YOUR DATA</Text>
                <View style={[styles.card, { backgroundColor: theme.surface }]}>
                    <View style={[styles.row, styles.statRow]}>
                        <View style={styles.statItem}>
                            <Ionicons name="barbell-outline" size={24} color={Colors.accent} />
                            <Text style={[styles.statValue, { color: theme.text }]}>{workouts.length}</Text>
                            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Workouts</Text>
                        </View>
                        <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
                        <View style={styles.statItem}>
                            <Ionicons name="trophy-outline" size={24} color={Colors.prGold} />
                            <Text style={[styles.statValue, { color: theme.text }]}>{personalRecords.length}</Text>
                            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Records</Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Data Management */}
            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>DATA MANAGEMENT</Text>
                <View style={[styles.card, { backgroundColor: theme.surface }]}>
                    <TouchableOpacity onPress={handleResetData} style={styles.destructiveRow}>
                        <Ionicons name="trash-outline" size={20} color={Colors.error} />
                        <Text style={[styles.destructiveLabel]}>Reset All Data</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* About */}
            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>ABOUT</Text>
                <View style={[styles.card, { backgroundColor: theme.surface }]}>
                    <View style={styles.row}>
                        <Ionicons name="information-circle-outline" size={20} color={theme.textSecondary} />
                        <Text style={[styles.rowLabel, { color: theme.text }]}>Version</Text>
                        <Text style={[styles.rowValue, { color: theme.textSecondary }]}>1.0.0</Text>
                    </View>
                    <View style={[styles.separator, { backgroundColor: theme.borderLight }]} />
                    <View style={styles.row}>
                        <Ionicons name="logo-react" size={20} color="#61DAFB" />
                        <Text style={[styles.rowLabel, { color: theme.text }]}>Built with</Text>
                        <Text style={[styles.rowValue, { color: theme.textSecondary }]}>Expo + React Native</Text>
                    </View>
                </View>
            </View>

            {/* Footer Branding */}
            <View style={styles.footer}>
                <Ionicons name="fitness" size={28} color={theme.textTertiary} />
                <Text style={[styles.footerLabel, { color: theme.textTertiary }]}>OneRM</Text>
                <Text style={[styles.footerSub, { color: theme.textTertiary }]}>Track every rep. Break every record.</Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1 },
    content: { padding: Spacing.lg, paddingBottom: 60 },

    section: { marginBottom: Spacing.xxl },
    sectionTitle: {
        fontSize: FontSize.caption,
        fontWeight: '600',
        letterSpacing: 0.5,
        marginBottom: Spacing.sm,
        marginLeft: Spacing.xs,
    },
    card: {
        borderRadius: Radius.md,
        padding: Spacing.lg,
        gap: Spacing.md,
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    rowLabel: { flex: 1, fontSize: FontSize.body, fontWeight: '500' },
    rowValue: { fontSize: FontSize.subheadline },

    unitToggle: {
        flexDirection: 'row',
        borderRadius: Radius.sm,
        overflow: 'hidden',
        gap: 2,
    },
    unitBtn: {
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.sm,
        borderRadius: Radius.sm,
    },
    unitBtnLabel: {
        fontSize: FontSize.subheadline,
        fontWeight: '600',
    },

    statRow: { justifyContent: 'space-around' },
    statItem: { alignItems: 'center', gap: Spacing.sm },
    statValue: { fontSize: FontSize.title, fontWeight: 'bold' },
    statLabel: { fontSize: FontSize.caption },
    statDivider: { width: StyleSheet.hairlineWidth, height: 60 },

    separator: { height: StyleSheet.hairlineWidth },

    destructiveRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    destructiveLabel: {
        fontSize: FontSize.body,
        color: Colors.error,
        fontWeight: '500',
    },

    footer: {
        alignItems: 'center',
        paddingTop: Spacing.xxl,
        gap: Spacing.xs,
    },
    footerLabel: { fontSize: FontSize.title3, fontWeight: '700' },
    footerSub: { fontSize: FontSize.caption },
});
