/**
 * StorageManager - Persistent local storage using AsyncStorage
 * Migrated from Swift StorageManager.swift + DataController.swift
 *
 * Replaces SwiftData with JSON-based AsyncStorage persistence.
 * All CRUD operations for workouts, exercises, and personal records.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateId } from '@/utils/id';
import {
    WorkoutSession,
    ExerciseRow,
    PersonalRecord,
    BodyPart,
    WeightUnit,
    isExerciseValid,
    normalizeExerciseName,
    DEFAULT_BODY_PARTS,
} from '@/models/types';

// ─── Storage Keys ─────────────────────────────────────────
const KEYS = {
    WORKOUTS: '@onerm/workouts',
    PERSONAL_RECORDS: '@onerm/personal_records',
    CUSTOM_BODY_PARTS: '@onerm/custom_body_parts',
    USER_PREFERENCES: '@onerm/user_preferences',
    AUTH_USER: '@onerm/auth_user',
};

// ─── Preferences ──────────────────────────────────────────
export interface UserPreferences {
    defaultWeightUnit: WeightUnit;
    hasCompletedOnboarding: boolean;
}

const DEFAULT_PREFERENCES: UserPreferences = {
    defaultWeightUnit: 'kg',
    hasCompletedOnboarding: false,
};

// ─── Storage Manager ──────────────────────────────────────

class StorageManager {
    // ── Preferences ───────────────────────────────────────
    async getPreferences(): Promise<UserPreferences> {
        try {
            const json = await AsyncStorage.getItem(KEYS.USER_PREFERENCES);
            if (json) return { ...DEFAULT_PREFERENCES, ...JSON.parse(json) };
        } catch (e) {
            console.error('❌ Storage: Failed to load preferences:', e);
        }
        return DEFAULT_PREFERENCES;
    }

    async savePreferences(prefs: UserPreferences): Promise<void> {
        try {
            await AsyncStorage.setItem(KEYS.USER_PREFERENCES, JSON.stringify(prefs));
        } catch (e) {
            console.error('❌ Storage: Failed to save preferences:', e);
        }
    }

    // ── Body Parts ────────────────────────────────────────
    async getBodyParts(): Promise<BodyPart[]> {
        try {
            const json = await AsyncStorage.getItem(KEYS.CUSTOM_BODY_PARTS);
            const customs: BodyPart[] = json ? JSON.parse(json) : [];
            return [...DEFAULT_BODY_PARTS, ...customs];
        } catch (e) {
            console.error('❌ Storage: Failed to load body parts:', e);
            return DEFAULT_BODY_PARTS;
        }
    }

    async saveCustomBodyParts(customs: BodyPart[]): Promise<void> {
        try {
            await AsyncStorage.setItem(KEYS.CUSTOM_BODY_PARTS, JSON.stringify(customs));
        } catch (e) {
            console.error('❌ Storage: Failed to save custom body parts:', e);
        }
    }

    // ── Workouts ──────────────────────────────────────────
    async fetchWorkouts(): Promise<WorkoutSession[]> {
        try {
            const json = await AsyncStorage.getItem(KEYS.WORKOUTS);
            if (!json) return [];
            const workouts: WorkoutSession[] = JSON.parse(json);
            return workouts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        } catch (e) {
            console.error('❌ Storage: Failed to fetch workouts:', e);
            return [];
        }
    }

    async saveWorkout(workout: WorkoutSession): Promise<WorkoutSession> {
        try {
            const workouts = await this.fetchWorkouts();

            // Normalize exercise names
            const normalized: WorkoutSession = {
                ...workout,
                updatedAt: new Date().toISOString(),
                exercises: workout.exercises.map(ex => ({
                    ...ex,
                    exerciseName: normalizeExerciseName(ex.exerciseName),
                })),
            };

            const existingIdx = workouts.findIndex(w => w.id === normalized.id);
            if (existingIdx >= 0) {
                workouts[existingIdx] = normalized;
                console.log('✏️ Storage: Updated workout:', normalized.id);
            } else {
                workouts.push(normalized);
                console.log('➕ Storage: Created workout:', normalized.id);
            }

            await AsyncStorage.setItem(KEYS.WORKOUTS, JSON.stringify(workouts));

            // Update personal records
            await this.updatePersonalRecords(normalized);

            return normalized;
        } catch (e) {
            console.error('❌ Storage: Failed to save workout:', e);
            return workout;
        }
    }

    async deleteWorkout(id: string): Promise<void> {
        try {
            const workouts = await this.fetchWorkouts();
            const filtered = workouts.filter(w => w.id !== id);
            await AsyncStorage.setItem(KEYS.WORKOUTS, JSON.stringify(filtered));
            console.log('🗑️ Storage: Deleted workout:', id);
        } catch (e) {
            console.error('❌ Storage: Failed to delete workout:', e);
        }
    }

    async fetchWorkoutsForDate(date: Date): Promise<WorkoutSession[]> {
        const workouts = await this.fetchWorkouts();
        const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const end = new Date(start.getTime() + 86400000);
        return workouts.filter(w => {
            const d = new Date(w.date);
            return d >= start && d < end;
        });
    }

    async fetchWorkoutDates(): Promise<Record<string, WorkoutSession[]>> {
        const workouts = await this.fetchWorkouts();
        const groups: Record<string, WorkoutSession[]> = {};
        for (const w of workouts) {
            const d = new Date(w.date);
            const key = new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString();
            if (!groups[key]) groups[key] = [];
            groups[key].push(w);
        }
        return groups;
    }

    // ── Personal Records ──────────────────────────────────
    async fetchPersonalRecords(): Promise<PersonalRecord[]> {
        try {
            const json = await AsyncStorage.getItem(KEYS.PERSONAL_RECORDS);
            if (!json) return [];
            const records: PersonalRecord[] = JSON.parse(json);
            return records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        } catch (e) {
            console.error('❌ Storage: Failed to fetch personal records:', e);
            return [];
        }
    }

    async fetchBestPersonalRecords(): Promise<PersonalRecord[]> {
        const all = await this.fetchPersonalRecords();
        const best: Record<string, PersonalRecord> = {};

        for (const pr of all) {
            const key = normalizeExerciseName(pr.exerciseName);
            const volume = pr.weight * pr.reps;
            const existing = best[key];
            if (!existing || volume > existing.weight * existing.reps) {
                best[key] = pr;
            }
        }

        return Object.values(best).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }

    async fetchBestPRForExercise(exerciseName: string): Promise<PersonalRecord | null> {
        const all = await this.fetchPersonalRecords();
        const normalized = normalizeExerciseName(exerciseName);
        const matching = all.filter(pr => normalizeExerciseName(pr.exerciseName) === normalized);
        if (matching.length === 0) return null;
        return matching.reduce((best, pr) =>
            pr.weight * pr.reps > best.weight * best.reps ? pr : best
        );
    }

    async fetchPreviousExerciseData(exerciseName: string, bodyPartNames: string[]): Promise<ExerciseRow[]> {
        if (!exerciseName) return [];
        const normalized = normalizeExerciseName(exerciseName);
        const normalizedParts = new Set(bodyPartNames.map(n => n.toLowerCase().trim()));
        const workouts = await this.fetchWorkouts();

        const matching: ExerciseRow[] = [];
        for (const w of workouts) {
            const wParts = new Set(w.bodyParts.map(bp => bp.name.toLowerCase().trim()));
            const hasMatch = [...normalizedParts].some(p => wParts.has(p));
            if (hasMatch) {
                for (const ex of w.exercises) {
                    if (isExerciseValid(ex) && normalizeExerciseName(ex.exerciseName) === normalized) {
                        matching.push(ex);
                    }
                }
            }
        }

        return matching.sort((a, b) => (b.weight * b.reps) - (a.weight * a.reps));
    }

    private async updatePersonalRecords(workout: WorkoutSession): Promise<void> {
        try {
            const records = await this.fetchPersonalRecords();

            for (const ex of workout.exercises.filter(isExerciseValid)) {
                const name = normalizeExerciseName(ex.exerciseName);
                const volume = ex.weight * ex.reps;
                const existing = records.filter(pr => normalizeExerciseName(pr.exerciseName) === name);
                const isBetter = existing.length === 0 || existing.every(pr => volume > pr.weight * pr.reps);

                if (isBetter) {
                    records.push({
                        id: generateId(),
                        exerciseName: ex.exerciseName,
                        weight: ex.weight,
                        reps: ex.reps,
                        unit: ex.unit,
                        date: workout.date,
                        workoutSessionId: workout.id,
                    });
                    console.log('🏆 Storage: New PR for', ex.exerciseName);
                }
            }

            await AsyncStorage.setItem(KEYS.PERSONAL_RECORDS, JSON.stringify(records));
        } catch (e) {
            console.error('❌ Storage: Failed to update personal records:', e);
        }
    }

    // ── Clear All Data ────────────────────────────────────
    async clearAllData(): Promise<void> {
        try {
            await AsyncStorage.multiRemove([
                KEYS.WORKOUTS,
                KEYS.PERSONAL_RECORDS,
                KEYS.CUSTOM_BODY_PARTS,
            ]);
            console.log('🧹 Storage: All data cleared');
        } catch (e) {
            console.error('❌ Storage: Failed to clear data:', e);
        }
    }

    async resetAll(): Promise<void> {
        try {
            await AsyncStorage.multiRemove(Object.values(KEYS));
            console.log('🧹 Storage: Full reset');
        } catch (e) {
            console.error('❌ Storage: Failed to reset:', e);
        }
    }
}

export const storageManager = new StorageManager();
