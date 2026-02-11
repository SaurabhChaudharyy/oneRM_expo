/**
 * WorkoutCalendar - Full month calendar grid with workout indicators
 * Migrated from Swift DatePicker(.graphical) with workoutDates overlay
 *
 * Shows a month view with dots on dates that have workouts,
 * allows date selection, and shows workout info for the selected date.
 */

import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing, Radius } from '@/constants/theme';
import { WorkoutSession, getWorkoutDisplayName, getWorkoutExerciseCount } from '@/models/types';
import { haptics } from '@/utils/haptics';

interface Props {
    selectedDate: Date;
    onDateSelect: (date: Date) => void;
    workoutDates: Record<string, WorkoutSession[]>;
    theme: any;
    onViewHistory?: () => void;
}

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

/** Normalize a date to midnight for consistent key comparison */
function toDateKey(date: Date): string {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
}

function isSameDay(a: Date, b: Date): boolean {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

export const WorkoutCalendar: React.FC<Props> = ({
    selectedDate,
    onDateSelect,
    workoutDates,
    theme,
    onViewHistory,
}) => {
    const [viewMonth, setViewMonth] = useState(selectedDate.getMonth());
    const [viewYear, setViewYear] = useState(selectedDate.getFullYear());

    const today = useMemo(() => new Date(), []);

    // Build the grid for the current month
    const calendarDays = useMemo(() => {
        const firstDay = new Date(viewYear, viewMonth, 1);
        const lastDay = new Date(viewYear, viewMonth + 1, 0);
        const startPad = firstDay.getDay(); // 0=Sun
        const totalDays = lastDay.getDate();

        const days: (Date | null)[] = [];

        // Padding before the 1st
        for (let i = 0; i < startPad; i++) {
            days.push(null);
        }

        // Actual days
        for (let d = 1; d <= totalDays; d++) {
            days.push(new Date(viewYear, viewMonth, d));
        }

        // Padding after to fill the last week row
        while (days.length % 7 !== 0) {
            days.push(null);
        }

        return days;
    }, [viewMonth, viewYear]);

    // Check if a date has workouts
    const getWorkoutsForDate = useCallback(
        (date: Date): WorkoutSession[] => {
            const key = toDateKey(date);
            return workoutDates[key] || [];
        },
        [workoutDates]
    );

    const workoutsOnSelected = useMemo(
        () => getWorkoutsForDate(selectedDate),
        [selectedDate, getWorkoutsForDate]
    );

    const goToPrevMonth = () => {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear(viewYear - 1);
        } else {
            setViewMonth(viewMonth - 1);
        }
        haptics.selection();
    };

    const goToNextMonth = () => {
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear(viewYear + 1);
        } else {
            setViewMonth(viewMonth + 1);
        }
        haptics.selection();
    };

    const goToToday = () => {
        const now = new Date();
        setViewMonth(now.getMonth());
        setViewYear(now.getFullYear());
        onDateSelect(now);
        haptics.light();
    };

    const handleDayPress = (date: Date) => {
        onDateSelect(date);
        haptics.selection();
    };

    const isSelected = (date: Date) => isSameDay(date, selectedDate);
    const isCurrentDay = (date: Date) => isSameDay(date, today);
    const isCurrentMonth =
        viewMonth === today.getMonth() && viewYear === today.getFullYear();

    return (
        <View>
            {/* Calendar Card */}
            <View style={[styles.calendarCard, { backgroundColor: theme.surface }]}>
                {/* Header: Month Year Left, Arrows Right */}
                <View style={styles.headerRow}>
                    <TouchableOpacity onPress={goToToday} activeOpacity={0.7}>
                        <Text style={[styles.headerTitle, { color: theme.text }]}>
                            {MONTH_NAMES[viewMonth]} {viewYear}
                        </Text>
                    </TouchableOpacity>

                    <View style={styles.navGroup}>
                        <TouchableOpacity onPress={goToPrevMonth} hitSlop={12} style={styles.navBtn}>
                            <Ionicons name="chevron-back" size={20} color={Colors.accent} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={goToNextMonth} hitSlop={12} style={styles.navBtn}>
                            <Ionicons name="chevron-forward" size={20} color={Colors.accent} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Weekday Headers */}
                <View style={styles.weekdayRow}>
                    {WEEKDAYS.map(day => (
                        <Text key={day} style={[styles.weekdayLabel, { color: theme.textTertiary }]}>
                            {day}
                        </Text>
                    ))}
                </View>

                {/* Day Grid */}
                <View style={styles.dayGrid}>
                    {calendarDays.map((date, idx) => {
                        if (!date) {
                            return <View key={`pad-${idx}`} style={styles.dayCell} />;
                        }

                        const selected = isSelected(date);
                        const isToday = isCurrentDay(date);
                        const hasWorkouts = getWorkoutsForDate(date).length > 0;

                        return (
                            <View key={date.toISOString()} style={styles.dayCell}>
                                <TouchableOpacity
                                    onPress={() => handleDayPress(date)}
                                    style={[
                                        styles.dayTouchArea,
                                        selected && { backgroundColor: Colors.accent },
                                    ]}
                                    activeOpacity={0.7}
                                >
                                    <Text
                                        style={[
                                            styles.dayText,
                                            { color: theme.text },
                                            // Today but NOT selected -> Accent color text
                                            isToday && !selected && { color: Colors.accent, fontWeight: '700' },
                                            // Selected -> White/Background text
                                            selected && { color: '#FFFFFF', fontWeight: '700' },
                                        ]}
                                    >
                                        {date.getDate()}
                                    </Text>

                                    {/* Dots */}
                                    {hasWorkouts && (
                                        <View
                                            style={[
                                                styles.dot,
                                                {
                                                    backgroundColor: selected
                                                        ? '#FFFFFF' // White dot on selected
                                                        : theme.textSecondary, // Gray dot normally
                                                },
                                            ]}
                                        />
                                    )}
                                </TouchableOpacity>
                            </View>
                        );
                    })}
                </View>

                {/* Today shortcut */}
                {!isCurrentMonth && (
                    <TouchableOpacity onPress={goToToday} style={styles.todayBtn}>
                        <Ionicons name="today-outline" size={14} color={Colors.accent} />
                        <Text style={{ color: Colors.accent, fontSize: FontSize.caption, fontWeight: '600' }}>
                            Go to Today
                        </Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Selected Date Workout Info */}
            {workoutsOnSelected.length > 0 && (
                <View style={[styles.workoutInfo, { backgroundColor: Colors.successBg }]}>
                    <View style={styles.workoutInfoHeader}>
                        <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
                        <Text style={[styles.workoutInfoTitle, { color: theme.text }]}>
                            {workoutsOnSelected.length} workout
                            {workoutsOnSelected.length > 1 ? 's' : ''} on this date
                        </Text>
                    </View>

                    {workoutsOnSelected.slice(0, 3).map(w => (
                        <View key={w.id} style={styles.workoutInfoRow}>
                            <Text
                                style={[styles.workoutInfoName, { color: theme.textSecondary }]}
                                numberOfLines={1}
                            >
                                • {getWorkoutDisplayName(w)}
                            </Text>
                            <Text style={[styles.workoutInfoDetail, { color: theme.textTertiary }]}>
                                {getWorkoutExerciseCount(w)} exercises
                            </Text>
                        </View>
                    ))}

                    {workoutsOnSelected.length > 3 && (
                        <Text style={[styles.workoutInfoMore, { color: theme.textTertiary }]}>
                            and {workoutsOnSelected.length - 3} more...
                        </Text>
                    )}

                    {onViewHistory && (
                        <TouchableOpacity onPress={onViewHistory} style={styles.viewHistoryBtn}>
                            <Text style={{ color: Colors.accent, fontWeight: '600', fontSize: FontSize.caption }}>
                                View in History
                            </Text>
                            <Ionicons name="arrow-forward-circle" size={16} color={Colors.accent} />
                        </TouchableOpacity>
                    )}
                </View>
            )}
        </View>
    );
};

const CELL_SIZE = `${100 / 7}%` as const;

const styles = StyleSheet.create({
    calendarCard: {
        borderRadius: Radius.xl, // More rounded like iOS modules
        padding: Spacing.md,
        paddingBottom: Spacing.lg,
    },

    // Header
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.md,
        paddingHorizontal: Spacing.sm,
    },
    headerTitle: {
        fontSize: FontSize.title3, // Slightly larger
        fontWeight: '700',
    },
    navGroup: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    navBtn: {
        padding: 8,
    },

    // Weekdays
    weekdayRow: {
        flexDirection: 'row',
        marginBottom: Spacing.xs,
        paddingHorizontal: 0,
    },
    weekdayLabel: {
        width: CELL_SIZE,
        textAlign: 'center',
        fontSize: 11,
        fontWeight: '600',
        letterSpacing: 0.5,
    },

    // Grid
    dayGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    dayCell: {
        width: CELL_SIZE,
        aspectRatio: 1, // Keep cells square
        justifyContent: 'center',
        alignItems: 'center',
    },
    dayTouchArea: {
        width: 32, // Fixed circle size
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dayText: {
        fontSize: 15,
        fontWeight: '400',
    },
    dot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        position: 'absolute',
        bottom: 2, // Tucked inside the circle
    },

    // Today button
    todayBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        paddingTop: Spacing.md,
        marginTop: Spacing.sm,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: 'rgba(128,128,128,0.2)',
    },

    // Info Card
    workoutInfo: {
        padding: Spacing.lg,
        borderRadius: Radius.lg,
        marginTop: Spacing.md,
    },
    workoutInfoHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginBottom: Spacing.sm,
    },
    workoutInfoTitle: {
        fontSize: FontSize.subheadline,
        fontWeight: '600',
    },
    workoutInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
        marginLeft: Spacing.xl,
    },
    workoutInfoName: {
        fontSize: FontSize.caption,
        fontWeight: '500',
        flex: 1,
        marginRight: 8,
    },
    workoutInfoDetail: {
        fontSize: FontSize.caption2,
        fontVariant: ['tabular-nums'],
    },
    workoutInfoMore: {
        fontSize: FontSize.caption2,
        marginLeft: Spacing.xl,
        marginTop: 6,
    },
    viewHistoryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: Spacing.md,
        alignSelf: 'flex-start',
    },
});
