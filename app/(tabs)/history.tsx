/**
 * Workout History Screen (Tab 2)
 * Migrated from Swift WorkoutHistoryView.swift + WorkoutHistoryViewModel.swift
 *
 * Displays workout history, personal records, and search/filter functionality.
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    RefreshControl,
    Alert,
    Share,
    StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '@/context/AppContext';
import { WorkoutCard } from '@/components/WorkoutCard';
import { SkeletonWorkoutCard } from '@/components/SkeletonWorkoutCard';
import { EmptyState } from '@/components/EmptyState';
import {
    getWorkoutDisplayName,
    formatDateMedium,
    formatPRWeight,
    PersonalRecord,
} from '@/models/types';
import { Colors, FontSize, Spacing, Radius } from '@/constants/theme';
import { haptics } from '@/utils/haptics';
import { router } from 'expo-router';

export default function HistoryScreen() {
    const {
        theme,
        workouts,
        personalRecords,
        preferences,
        refreshWorkouts,
        deleteWorkout,
        isInitialized,
    } = useApp();

    const [searchText, setSearchText] = useState('');
    const [isRefreshing, setIsRefreshing] = useState(false);
    const unit = preferences.defaultWeightUnit;

    // Filter workouts by search
    const filteredWorkouts = useMemo(() => {
        if (!searchText.trim()) return workouts;
        const q = searchText.trim().toLowerCase();
        return workouts.filter(w => {
            const nameMatch = getWorkoutDisplayName(w).toLowerCase().includes(q);
            const bodyPartMatch = w.bodyParts.some(bp => bp.name.toLowerCase().includes(q));
            const exerciseMatch = w.exercises.some(ex => ex.exerciseName.toLowerCase().includes(q));
            return nameMatch || bodyPartMatch || exerciseMatch;
        });
    }, [workouts, searchText]);

    const handleRefresh = useCallback(async () => {
        setIsRefreshing(true);
        await refreshWorkouts();
        setIsRefreshing(false);
    }, [refreshWorkouts]);

    const handleDelete = useCallback(
        (id: string) => {
            Alert.alert('Delete Workout', 'Are you sure you want to delete this workout?', [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        await deleteWorkout(id);
                        haptics.light();
                    },
                },
            ]);
        },
        [deleteWorkout]
    );

    const handleExport = useCallback(async () => {
        if (workouts.length === 0) {
            Alert.alert('No Data', 'There are no workouts to export.');
            return;
        }

        const rows = ['Date,Name,Body Parts,Exercise,Weight,Reps,Unit'];
        for (const w of workouts) {
            const date = formatDateMedium(w.date);
            const name = getWorkoutDisplayName(w);
            const parts = w.bodyParts.map(bp => bp.name).join('; ');
            for (const ex of w.exercises) {
                if (ex.exerciseName.trim()) {
                    rows.push(`${date},"${name}","${parts}","${ex.exerciseName}",${ex.weight},${ex.reps},${ex.unit}`);
                }
            }
        }

        try {
            await Share.share({
                message: rows.join('\n'),
                title: 'OneRM Workout Export',
            });
        } catch (e) {
            console.error('Export failed:', e);
        }
    }, [workouts]);

    // Loading State
    if (!isInitialized) {
        return (
            <ScrollView
                style={[styles.screen, { backgroundColor: theme.background }]}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Search Skeleton */}
                <View style={[styles.searchBox, { backgroundColor: theme.surface, opacity: 0.5 }]}>
                    <Ionicons name="search" size={16} color={theme.textSecondary} />
                    <Text style={{ color: theme.textTertiary }}>Search...</Text>
                </View>

                {/* Cards Skeleton */}
                {[1, 2, 3, 4, 5].map(i => (
                    <SkeletonWorkoutCard key={i} />
                ))}
            </ScrollView>
        );
    }

    return (
        <ScrollView
            style={[styles.screen, { backgroundColor: theme.background }]}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl
                    refreshing={isRefreshing}
                    onRefresh={handleRefresh}
                    tintColor={Colors.accent}
                />
            }
        >
            {/* Search */}
            <View style={[styles.searchBox, { backgroundColor: theme.surface }]}>
                <Ionicons name="search" size={16} color={theme.textSecondary} />
                <TextInput
                    style={[styles.searchInput, { color: theme.text }]}
                    placeholder="Search workouts, exercises, body parts..."
                    placeholderTextColor={theme.textTertiary}
                    value={searchText}
                    onChangeText={setSearchText}
                    returnKeyType="search"
                />
                {searchText.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchText('')}>
                        <Ionicons name="close-circle" size={18} color={theme.textTertiary} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Personal Records */}
            {personalRecords.length > 0 && (
                <View style={styles.prSection}>
                    <View style={styles.prHeader}>
                        <Ionicons name="trophy" size={18} color={Colors.prGold} />
                        <Text style={[styles.prTitle, { color: theme.text }]}>Personal Records</Text>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {personalRecords.slice(0, 10).map(pr => (
                            <PRCard key={pr.id} pr={pr} unit={unit} theme={theme} />
                        ))}
                    </ScrollView>
                </View>
            )}

            {/* Workout List */}
            <View style={styles.listHeader}>
                <Text style={[styles.listTitle, { color: theme.text }]}>
                    {searchText ? `Results (${filteredWorkouts.length})` : `All Workouts (${workouts.length})`}
                </Text>
                <TouchableOpacity onPress={handleExport} style={styles.exportBtn}>
                    <Ionicons name="share-outline" size={16} color={Colors.accent} />
                    <Text style={{ color: Colors.accent, fontWeight: '500', fontSize: FontSize.caption }}>Export</Text>
                </TouchableOpacity>
            </View>

            {filteredWorkouts.length === 0 ? (
                <EmptyState
                    icon="calendar-outline"
                    title={searchText ? 'No Results' : 'No Workouts Yet'}
                    subtitle={
                        searchText
                            ? 'Try a different search term.'
                            : 'Start tracking your workouts to see your history here.'
                    }
                    actionTitle={searchText ? undefined : 'Start First Workout'}
                    onAction={searchText ? undefined : () => router.push('/')}
                />
            ) : (
                filteredWorkouts.map(w => (
                    <WorkoutCard key={w.id} workout={w} onDelete={() => handleDelete(w.id)} />
                ))
            )}
        </ScrollView>
    );
}

// ─── PR Card ──────────────────────────────────────────────
const PRCard: React.FC<{ pr: PersonalRecord; unit: string; theme: any }> = ({ pr, unit, theme }) => (
    <View style={[prStyles.card, { backgroundColor: Colors.prGoldBg, borderColor: 'rgba(255,215,0,0.3)' }]}>
        <Ionicons name="trophy" size={24} color={Colors.prGold} />
        <Text style={[prStyles.name, { color: theme.text }]} numberOfLines={1}>{pr.exerciseName}</Text>
        <Text style={[prStyles.value, { color: theme.text }]}>
            {formatPRWeight(pr, unit as any)} {unit} × {pr.reps}
        </Text>
        <Text style={[prStyles.date, { color: theme.textSecondary }]}>{formatDateMedium(pr.date)}</Text>
    </View>
);

const prStyles = StyleSheet.create({
    card: {
        width: 150,
        padding: Spacing.lg,
        borderRadius: Radius.md,
        borderWidth: 1,
        marginRight: Spacing.md,
        alignItems: 'center',
        gap: Spacing.sm,
    },
    name: { fontSize: FontSize.subheadline, fontWeight: '600', textAlign: 'center' },
    value: { fontSize: FontSize.body, fontWeight: 'bold' },
    date: { fontSize: FontSize.caption2 },
});

const styles = StyleSheet.create({
    screen: { flex: 1 },
    content: { padding: Spacing.lg, paddingBottom: 40 },

    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        padding: Spacing.md,
        borderRadius: Radius.md,
        marginBottom: Spacing.lg,
    },
    searchInput: { flex: 1, fontSize: FontSize.subheadline },

    prSection: { marginBottom: Spacing.xxl },
    prHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
    prTitle: { fontSize: FontSize.headline, fontWeight: '600' },

    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    listTitle: { fontSize: FontSize.headline, fontWeight: '600' },
    exportBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
