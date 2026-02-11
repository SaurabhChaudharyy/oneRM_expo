/**
 * Exercise Tracking Screen
 * Migrated from Swift ExerciseTrackingView.swift + ExerciseTrackingViewModel.swift
 *
 * Log exercises with name, weight, reps, effort level, and calculated totals.
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    Keyboard,
    StyleSheet,
    FlatList,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { generateId } from '@/utils/id';
import { useApp } from '@/context/AppContext';
import { LoadingOverlay } from '@/components/LoadingOverlay';
import {
    WorkoutSession,
    ExerciseRow,
    EffortLevel,
    EFFORT_LEVELS,
    getEffortColor,
    isExerciseValid,
    formatTotal,
    getWorkoutDisplayName,
    formatDateMedium,
    getExerciseSuggestions,
    PersonalRecord,
} from '@/models/types';
import { Colors, FontSize, Spacing, Radius } from '@/constants/theme';
import { haptics } from '@/utils/haptics';

export default function ExerciseTrackingScreen() {
    const params = useLocalSearchParams<{ session: string }>();
    const { theme, preferences, saveWorkout, fetchBestPR } = useApp();
    const unit = preferences.defaultWeightUnit;

    const [session, setSession] = useState<WorkoutSession>(() => {
        if (params.session) return JSON.parse(params.session);
        return {
            id: generateId(),
            date: new Date().toISOString(),
            bodyParts: [],
            exercises: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
    });

    const [rows, setRows] = useState<ExerciseRow[]>(() => {
        if (session.exercises.length > 0) return session.exercises;
        return Array.from({ length: 5 }, () => ({
            id: generateId(),
            exerciseName: '',
            weight: 0,
            reps: 0,
            unit: preferences.defaultWeightUnit,
        }));
    });

    const [isSaving, setIsSaving] = useState(false);
    const [hasUnsaved, setHasUnsaved] = useState(false);
    const [prCache, setPrCache] = useState<Record<string, PersonalRecord>>({});
    const [effortPickerRow, setEffortPickerRow] = useState<string | null>(null);

    const validCount = rows.filter(isExerciseValid).length;
    const totalVolume = rows.reduce((s, r) => s + r.weight * r.reps, 0);
    const canSave = validCount > 0 && !isSaving;

    // Fetch PR when exercise name changes
    const fetchPR = useCallback(async (name: string) => {
        if (!name.trim()) return;
        const key = name.trim().toLowerCase();
        if (prCache[key]) return;
        const pr = await fetchBestPR(name);
        if (pr) setPrCache(prev => ({ ...prev, [key]: pr }));
    }, [prCache, fetchBestPR]);

    const addRow = () => {
        setRows(prev => [...prev, {
            id: generateId(),
            exerciseName: '',
            weight: 0,
            reps: 0,
            unit: preferences.defaultWeightUnit,
        }]);
        setHasUnsaved(true);
        haptics.light();
    };

    const deleteRow = (id: string) => {
        setRows(prev => {
            const updated = prev.filter(r => r.id !== id);
            if (updated.length === 0) return [{
                id: generateId(), exerciseName: '', weight: 0, reps: 0,
                unit: preferences.defaultWeightUnit,
            }];
            return updated;
        });
        setHasUnsaved(true);
        haptics.light();
    };

    const updateRow = (id: string, field: Partial<ExerciseRow>) => {
        setRows(prev => prev.map(r => r.id === id ? { ...r, ...field } : r));
        setHasUnsaved(true);
    };

    const handleSave = async () => {
        if (!canSave) return;
        setIsSaving(true);
        haptics.light();

        try {
            const updatedSession: WorkoutSession = {
                ...session,
                exercises: rows.filter(isExerciseValid),
                updatedAt: new Date().toISOString(),
            };

            await saveWorkout(updatedSession);
            setHasUnsaved(false);
            haptics.success();

            // Navigate immediately to avoid stuck state
            if (router.canGoBack()) {
                router.back();
            } else {
                router.replace('/(tabs)/history');
            }
        } catch (e) {
            haptics.error();
            Alert.alert('Save Failed', 'Something went wrong. Try again.', [
                { text: 'Try Again', onPress: handleSave },
                { text: 'Cancel', style: 'cancel' },
            ]);
        } finally {
            setIsSaving(false);
        }
    };

    const handleBack = () => {
        if (hasUnsaved) {
            Alert.alert('Discard Changes?', 'You have unsaved changes. Are you sure you want to leave?', [
                { text: 'Discard', style: 'destructive', onPress: () => router.back() },
                { text: 'Keep Editing', style: 'cancel' },
            ]);
        } else {
            router.back();
        }
    };

    return (
        <>
            <Stack.Screen
                options={{
                    headerTitle: getWorkoutDisplayName(session),
                    headerLeft: () => (
                        <TouchableOpacity onPress={handleBack} style={{ marginRight: 8 }}>
                            <Ionicons name="chevron-back" size={24} color={theme.text} />
                        </TouchableOpacity>
                    ),
                    headerRight: () => (
                        <TouchableOpacity onPress={handleSave} disabled={!canSave}>
                            <Text style={{
                                color: canSave ? Colors.accent : theme.textTertiary,
                                fontSize: FontSize.body,
                                fontWeight: '600',
                            }}>
                                Save
                            </Text>
                        </TouchableOpacity>
                    ),
                    headerBackVisible: false,
                }}
            />

            <KeyboardAvoidingView
                style={{ flex: 1, backgroundColor: theme.background }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={100}
            >
                <ScrollView
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    keyboardDismissMode="on-drag"
                >
                    {/* Header Info */}
                    <View style={[styles.headerInfo, { backgroundColor: theme.surface }]}>
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.headerDate, { color: theme.textSecondary }]}>
                                {formatDateMedium(session.date)}
                            </Text>
                            <View style={styles.bodyPartRow}>
                                {session.bodyParts.slice(0, 3).map(bp => (
                                    <View key={bp.id} style={[styles.bpBadge, { backgroundColor: `${theme.text}15` }]}>
                                        <Text style={[styles.bpLabel, { color: theme.text }]}>{bp.name}</Text>
                                    </View>
                                ))}
                                {session.bodyParts.length > 3 && (
                                    <Text style={[styles.bpMore, { color: theme.textSecondary }]}>
                                        +{session.bodyParts.length - 3}
                                    </Text>
                                )}
                            </View>
                        </View>
                    </View>

                    {/* Column Headers */}
                    <View style={[styles.colHeaders, { backgroundColor: theme.surfaceTertiary }]}>
                        <Text style={[styles.colH, { flex: 1, color: theme.textSecondary }]}>Exercise</Text>
                        <Text style={[styles.colH, { width: 70, textAlign: 'center', color: theme.textSecondary }]}>Weight</Text>
                        <Text style={[styles.colH, { width: 45, textAlign: 'center', color: theme.textSecondary }]}>Reps</Text>
                        <Text style={[styles.colH, { width: 50, textAlign: 'center', color: theme.textSecondary }]}>Effort</Text>
                        <View style={{ width: 30 }} />
                    </View>

                    {/* Exercise Rows */}
                    {rows.map((row) => (
                        <ExerciseInputRow
                            key={row.id}
                            row={row}
                            unit={unit}
                            theme={theme}
                            pr={prCache[row.exerciseName.trim().toLowerCase()]}
                            onUpdate={(field) => updateRow(row.id, field)}
                            onDelete={() => deleteRow(row.id)}
                            onFetchPR={fetchPR}
                            effortPickerRow={effortPickerRow}
                            setEffortPickerRow={setEffortPickerRow}
                        />
                    ))}

                    {/* Add Row */}
                    <TouchableOpacity
                        onPress={addRow}
                        style={[styles.addRowBtn, { backgroundColor: theme.surface }]}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="add-circle" size={18} color={Colors.accent} />
                        <Text style={{ color: Colors.accent, fontWeight: '500', fontSize: FontSize.subheadline }}>
                            Add Exercise Row
                        </Text>
                    </TouchableOpacity>

                    {/* Summary */}
                    <View style={[styles.summary, { backgroundColor: theme.surfaceTertiary, borderColor: theme.border }]}>
                        <View>
                            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Total Volume</Text>
                            <Text style={[styles.summaryValue, { color: theme.text }]}>
                                {Math.round(totalVolume)} {unit}
                            </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Exercises</Text>
                            <Text style={[styles.summaryValue, { color: theme.text }]}>{validCount}</Text>
                        </View>
                    </View>
                </ScrollView>

                {isSaving && <LoadingOverlay message="Saving workout..." />}
            </KeyboardAvoidingView>

            {/* Effort Picker Bottom Sheet */}
            {effortPickerRow && (
                <View style={styles.effortOverlay}>
                    <TouchableOpacity
                        style={styles.effortBackdrop}
                        activeOpacity={1}
                        onPress={() => setEffortPickerRow(null)}
                    />
                    <View style={[styles.effortSheet, { backgroundColor: theme.surface }]}>
                        <Text style={[styles.effortTitle, { color: theme.text }]}>How hard was this set?</Text>
                        {EFFORT_LEVELS.map(level => (
                            <TouchableOpacity
                                key={level}
                                onPress={() => {
                                    updateRow(effortPickerRow, { effortLevel: level });
                                    setEffortPickerRow(null);
                                    haptics.selection();
                                }}
                                style={[styles.effortOption, { borderBottomColor: theme.border }]}
                            >
                                <View style={[styles.effortDot, { backgroundColor: getEffortColor(level) }]} />
                                <Text style={[styles.effortOptionLabel, { color: theme.text }]}>{level}</Text>
                            </TouchableOpacity>
                        ))}
                        <TouchableOpacity
                            onPress={() => {
                                updateRow(effortPickerRow, { effortLevel: undefined });
                                setEffortPickerRow(null);
                            }}
                            style={styles.effortOption}
                        >
                            <Text style={{ color: Colors.error, fontWeight: '500' }}>Clear</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </>
    );
}

// ─── Exercise Input Row ─────────────────────────────────
interface RowProps {
    row: ExerciseRow;
    unit: string;
    theme: any;
    pr?: PersonalRecord;
    onUpdate: (field: Partial<ExerciseRow>) => void;
    onDelete: () => void;
    onFetchPR: (name: string) => void;
    effortPickerRow: string | null;
    setEffortPickerRow: (id: string | null) => void;
}

const ExerciseInputRow: React.FC<RowProps> = React.memo(({
    row, unit, theme, pr, onUpdate, onDelete, onFetchPR, effortPickerRow, setEffortPickerRow,
}) => {
    const [nameText, setNameText] = useState(row.exerciseName);
    const [weightText, setWeightText] = useState(row.weight > 0 ? String(Math.round(row.weight)) : '');
    const [repsText, setRepsText] = useState(row.reps > 0 ? String(row.reps) : '');

    const handleNameChange = (text: string) => {
        // Only letters and spaces, max 15 chars
        const filtered = text.replace(/[^a-zA-Z ]/g, '').slice(0, 15);
        setNameText(filtered);
        onUpdate({ exerciseName: filtered });
        if (filtered.length > 2) onFetchPR(filtered);
    };

    const handleWeightChange = (text: string) => {
        const filtered = text.replace(/\D/g, '').slice(0, 3);
        setWeightText(filtered);
        onUpdate({ weight: filtered ? Number(filtered) : 0 });
    };

    const handleRepsChange = (text: string) => {
        const filtered = text.replace(/\D/g, '').slice(0, 2);
        setRepsText(filtered);
        onUpdate({ reps: filtered ? Number(filtered) : 0 });
    };

    return (
        <View style={[styles.exerciseRow, { backgroundColor: theme.surface }]}>
            <View style={styles.exerciseRowMain}>
                {/* Exercise Name */}
                <TextInput
                    style={[styles.inputName, { color: theme.text }]}
                    placeholder="Exercise"
                    placeholderTextColor={theme.textTertiary}
                    value={nameText}
                    onChangeText={handleNameChange}
                />

                {/* Weight */}
                <View style={styles.weightCol}>
                    <TextInput
                        style={[styles.inputNum, { color: theme.text }]}
                        placeholder="0"
                        placeholderTextColor={theme.textTertiary}
                        value={weightText}
                        onChangeText={handleWeightChange}
                        keyboardType="number-pad"
                    />
                    <Text style={[styles.unitLabel, { color: theme.textSecondary }]}>{unit}</Text>
                </View>

                {/* Reps */}
                <TextInput
                    style={[styles.inputReps, { color: theme.text }]}
                    placeholder="0"
                    placeholderTextColor={theme.textTertiary}
                    value={repsText}
                    onChangeText={handleRepsChange}
                    keyboardType="number-pad"
                />

                {/* Effort */}
                <TouchableOpacity
                    onPress={() => setEffortPickerRow(row.id)}
                    style={styles.effortBtn}
                >
                    {row.effortLevel ? (
                        <View style={[styles.effortIndicator, { backgroundColor: getEffortColor(row.effortLevel) }]}>
                            <Text style={styles.effortNum}>
                                {row.effortLevel === 'Easy' ? '1' : row.effortLevel === 'Moderate' ? '2' : row.effortLevel === 'Hard' ? '3' : '4'}
                            </Text>
                        </View>
                    ) : (
                        <Ionicons name="add-circle-outline" size={18} color={theme.textTertiary} />
                    )}
                </TouchableOpacity>

                {/* Delete */}
                <TouchableOpacity onPress={onDelete} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Ionicons name="trash-outline" size={14} color={`${Colors.error}CC`} />
                </TouchableOpacity>
            </View>

            {/* PR Badge */}
            {pr && (
                <View style={styles.prBadge}>
                    <Ionicons name="trophy" size={12} color={Colors.accent} />
                    <Text style={[styles.prText, { color: theme.textSecondary }]}>
                        PR: {Math.round(pr.weight)}{unit} × {pr.reps} reps
                    </Text>
                </View>
            )}
        </View>
    );
});

const styles = StyleSheet.create({
    content: { padding: Spacing.lg, paddingBottom: 60 },

    headerInfo: { padding: Spacing.lg, borderRadius: Radius.md, marginBottom: Spacing.lg },
    headerDate: { fontSize: FontSize.subheadline },
    bodyPartRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: Spacing.sm },
    bpBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.pill },
    bpLabel: { fontSize: FontSize.caption, fontWeight: '500' },
    bpMore: { fontSize: FontSize.caption, alignSelf: 'center' },

    colHeaders: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: Radius.sm,
        marginBottom: Spacing.sm,
    },
    colH: { fontSize: FontSize.caption, fontWeight: '600' },

    exerciseRow: {
        borderRadius: 10,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
        marginBottom: Spacing.sm,
    },
    exerciseRowMain: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    inputName: { flex: 1, fontSize: FontSize.subheadline, paddingVertical: 4 },
    weightCol: { flexDirection: 'row', alignItems: 'center', width: 70, gap: 2 },
    inputNum: { fontSize: FontSize.subheadline, textAlign: 'right', width: 40, paddingVertical: 4 },
    unitLabel: { fontSize: FontSize.caption2, fontWeight: '500' },
    inputReps: { fontSize: FontSize.subheadline, textAlign: 'center', width: 45, paddingVertical: 4 },
    effortBtn: { width: 50, alignItems: 'center' },
    effortIndicator: { width: 26, height: 26, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
    effortNum: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },

    prBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
    prText: { fontSize: FontSize.caption2 },

    addRowBtn: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: Spacing.sm,
        padding: Spacing.lg,
        borderRadius: Radius.md,
        marginTop: Spacing.sm,
    },

    summary: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: Spacing.lg,
        borderRadius: Radius.lg,
        borderWidth: 1,
        marginTop: Spacing.xl,
    },
    summaryLabel: { fontSize: FontSize.caption },
    summaryValue: { fontSize: FontSize.title2, fontWeight: 'bold', marginTop: 4 },

    effortOverlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        justifyContent: 'flex-end',
        zIndex: 200,
    },
    effortBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    effortSheet: {
        borderTopLeftRadius: Radius.xl,
        borderTopRightRadius: Radius.xl,
        padding: Spacing.xxl,
        paddingBottom: 40,
    },
    effortTitle: { fontSize: FontSize.headline, fontWeight: '600', marginBottom: Spacing.lg, textAlign: 'center' },
    effortOption: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        paddingVertical: 14,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    effortDot: { width: 12, height: 12, borderRadius: 6 },
    effortOptionLabel: { fontSize: FontSize.body, fontWeight: '500' },
});
