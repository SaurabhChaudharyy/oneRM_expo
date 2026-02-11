/**
 * WorkoutCard - Card view for workout history items
 * Migrated from Swift WorkoutCardView.swift + ExerciseRowView.swift
 */

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WorkoutSession, ExerciseRow, isExerciseValid, formatWeight, formatTotal, getWorkoutDisplayName, getWorkoutExerciseCount, getWorkoutDisplayVolume, formatDateMedium } from '@/models/types';
import { useApp } from '@/context/AppContext';
import { Colors, FontSize, Spacing, Radius } from '@/constants/theme';
import { haptics } from '@/utils/haptics';

interface Props {
    workout: WorkoutSession;
    onDelete?: () => void;
}

export const WorkoutCard: React.FC<Props> = ({ workout, onDelete }) => {
    const { theme, preferences } = useApp();
    const [isExpanded, setIsExpanded] = useState(false);
    const unit = preferences.defaultWeightUnit;

    return (
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
            {/* Header */}
            <View style={styles.header}>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
                        {getWorkoutDisplayName(workout)}
                    </Text>
                    <Text style={[styles.date, { color: theme.textSecondary }]}>
                        {formatDateMedium(workout.date)}
                    </Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    {onDelete && (
                        <TouchableOpacity onPress={onDelete} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <Ionicons name="trash-outline" size={18} color={Colors.error} style={{ marginBottom: 4 }} />
                        </TouchableOpacity>
                    )}
                    <View style={{ alignItems: 'flex-end' }}>
                        <Text style={[styles.date, { color: theme.textSecondary }]}>
                            {getWorkoutExerciseCount(workout)} exercises
                        </Text>
                        <Text style={[styles.volume, { color: theme.text }]}>
                            {Math.round(getWorkoutDisplayVolume(workout, unit))} {unit}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Body Parts */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: Spacing.sm }}>
                {workout.bodyParts.map(bp => (
                    <View key={bp.id} style={[styles.bodyPartBadge, { backgroundColor: `${theme.text}15` }]}>
                        <Text style={[styles.bodyPartLabel, { color: theme.text }]}>{bp.name}</Text>
                    </View>
                ))}
            </ScrollView>

            {/* Expandable Exercises */}
            {isExpanded && workout.exercises.filter(isExerciseValid).length > 0 && (
                <View style={[styles.divider, { backgroundColor: theme.border }]} />
            )}
            {isExpanded &&
                workout.exercises
                    .filter(isExerciseValid)
                    .map(ex => (
                        <ExerciseRowDisplay key={ex.id} exercise={ex} displayUnit={unit} theme={theme} />
                    ))}

            {/* Expand / Collapse */}
            {workout.exercises.filter(isExerciseValid).length > 0 && (
                <TouchableOpacity
                    onPress={() => {
                        setIsExpanded(!isExpanded);
                        haptics.light();
                    }}
                    style={[styles.expandBtn, { backgroundColor: Colors.accentLight }]}
                    activeOpacity={0.7}
                >
                    <Text style={[styles.expandLabel, { color: Colors.accent }]}>
                        {isExpanded ? 'Show Less' : 'Show Exercises'}
                    </Text>
                    <Ionicons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={12}
                        color={Colors.accent}
                    />
                </TouchableOpacity>
            )}
        </View>
    );
};

// Exercise row for the expanded card
const ExerciseRowDisplay: React.FC<{
    exercise: ExerciseRow;
    displayUnit: string;
    theme: any;
}> = ({ exercise, displayUnit, theme }) => (
    <View style={styles.exerciseRow}>
        <Text style={[styles.exName, { color: theme.text }]} numberOfLines={1}>
            {exercise.exerciseName}
        </Text>
        <Text style={[styles.exDetail, { color: theme.text }]}>
            {formatWeight(exercise.weight)}{' '}
            <Text style={{ color: theme.textSecondary, fontSize: FontSize.caption2 }}>{displayUnit}</Text>
        </Text>
        <Text style={[styles.exDetail, { color: theme.text }]}>
            {exercise.reps}{' '}
            <Text style={{ color: theme.textSecondary, fontSize: FontSize.caption2 }}>reps</Text>
        </Text>
        <Text style={[styles.exTotal, { color: Colors.accent }]}>
            {formatTotal(exercise, displayUnit as any)}
        </Text>
    </View>
);

const styles = StyleSheet.create({
    card: {
        borderRadius: Radius.lg,
        padding: Spacing.lg,
        marginBottom: Spacing.md,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    name: {
        fontSize: FontSize.headline,
        fontWeight: '600',
    },
    date: {
        fontSize: FontSize.caption,
        marginTop: 2,
    },
    volume: {
        fontSize: FontSize.subheadline,
        fontWeight: 'bold',
        marginTop: 2,
    },
    bodyPartBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: Radius.pill,
        marginRight: 6,
    },
    bodyPartLabel: {
        fontSize: FontSize.caption2,
        fontWeight: '500',
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        marginVertical: Spacing.md,
    },
    exerciseRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
    },
    exName: {
        flex: 1,
        fontSize: FontSize.subheadline,
        fontWeight: '500',
    },
    exDetail: {
        width: 65,
        textAlign: 'right',
        fontSize: FontSize.subheadline,
        fontWeight: '600',
    },
    exTotal: {
        width: 70,
        textAlign: 'right',
        fontSize: FontSize.subheadline,
        fontWeight: 'bold',
    },
    expandBtn: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 4,
        paddingVertical: Spacing.sm,
        borderRadius: Radius.sm,
        marginTop: Spacing.sm,
    },
    expandLabel: {
        fontSize: FontSize.caption,
        fontWeight: '500',
    },
});
