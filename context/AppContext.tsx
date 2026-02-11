/**
 * AppContext - Global state provider
 * Replaces Swift @EnvironmentObject pattern for UserPreferences & WorkoutRepository
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useColorScheme } from 'react-native';
import { storageManager, UserPreferences } from '@/data/storage';
import { WeightUnit, WorkoutSession, PersonalRecord, BodyPart, DEFAULT_BODY_PARTS } from '@/models/types';
import { getThemeColors, ThemeColors } from '@/constants/theme';

interface AppContextType {
    // Theme
    theme: ThemeColors;
    colorScheme: 'light' | 'dark';

    // Preferences
    preferences: UserPreferences;
    setDefaultUnit: (unit: WeightUnit) => void;

    // Body parts
    bodyParts: BodyPart[];
    addCustomBodyPart: (name: string) => void;
    deleteCustomBodyPart: (id: string) => void;

    // Workouts
    workouts: WorkoutSession[];
    workoutDates: Record<string, WorkoutSession[]>;
    personalRecords: PersonalRecord[];
    refreshWorkouts: () => Promise<void>;
    saveWorkout: (workout: WorkoutSession) => Promise<WorkoutSession>;
    deleteWorkout: (id: string) => Promise<void>;
    fetchBestPR: (exerciseName: string) => Promise<PersonalRecord | null>;
    isInitialized: boolean;

    // Reset
    resetAllData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export const useApp = (): AppContextType => {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useApp must be used within AppProvider');
    return ctx;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const systemScheme = useColorScheme();
    const colorScheme = systemScheme === 'light' ? 'light' : 'dark';
    const theme = getThemeColors(colorScheme);

    const [preferences, setPreferences] = useState<UserPreferences>({
        defaultWeightUnit: 'kg',
        hasCompletedOnboarding: false,
    });
    const [bodyParts, setBodyParts] = useState<BodyPart[]>(DEFAULT_BODY_PARTS);
    const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
    const [workoutDates, setWorkoutDates] = useState<Record<string, WorkoutSession[]>>({});
    const [personalRecords, setPersonalRecords] = useState<PersonalRecord[]>([]);
    const [isInitialized, setIsInitialized] = useState(false);

    // Load initial data
    useEffect(() => {
        (async () => {
            const prefs = await storageManager.getPreferences();
            setPreferences(prefs);

            const bps = await storageManager.getBodyParts();
            setBodyParts(bps);

            await refreshWorkouts();
            setIsInitialized(true);
        })();
    }, []);

    const refreshWorkouts = useCallback(async () => {
        const w = await storageManager.fetchWorkouts();
        setWorkouts(w);

        const dates = await storageManager.fetchWorkoutDates();
        setWorkoutDates(dates);

        const prs = await storageManager.fetchBestPersonalRecords();
        setPersonalRecords(prs);
    }, []);

    const setDefaultUnit = useCallback(
        (unit: WeightUnit) => {
            const updated = { ...preferences, defaultWeightUnit: unit };
            setPreferences(updated);
            storageManager.savePreferences(updated);
        },
        [preferences]
    );

    const addCustomBodyPart = useCallback(
        (name: string) => {
            const trimmed = name.trim();
            if (!trimmed) return;
            if (bodyParts.some(bp => bp.name.toLowerCase() === trimmed.toLowerCase())) return;

            const newBP: BodyPart = {
                id: `custom-${Date.now()}`,
                name: trimmed,
                isCustom: true,
            };
            const customs = [...bodyParts.filter(bp => bp.isCustom), newBP];
            setBodyParts([...DEFAULT_BODY_PARTS, ...customs]);
            storageManager.saveCustomBodyParts(customs);
        },
        [bodyParts]
    );

    const deleteCustomBodyPart = useCallback(
        (id: string) => {
            const updated = bodyParts.filter(bp => bp.id !== id);
            setBodyParts(updated);
            storageManager.saveCustomBodyParts(updated.filter(bp => bp.isCustom));
        },
        [bodyParts]
    );

    const saveWorkout = useCallback(
        async (workout: WorkoutSession): Promise<WorkoutSession> => {
            const saved = await storageManager.saveWorkout(workout);
            await refreshWorkouts();
            return saved;
        },
        [refreshWorkouts]
    );

    const deleteWorkout = useCallback(
        async (id: string) => {
            await storageManager.deleteWorkout(id);
            await refreshWorkouts();
        },
        [refreshWorkouts]
    );

    const fetchBestPR = useCallback(
        async (exerciseName: string) => storageManager.fetchBestPRForExercise(exerciseName),
        []
    );

    const resetAllData = useCallback(async () => {
        await storageManager.resetAll();
        setPreferences({ defaultWeightUnit: 'kg', hasCompletedOnboarding: false });
        setBodyParts(DEFAULT_BODY_PARTS);
        setWorkouts([]);
        setWorkoutDates({});
        setPersonalRecords([]);
    }, []);

    return (
        <AppContext.Provider
            value={{
                theme,
                colorScheme,
                preferences,
                setDefaultUnit,
                bodyParts,
                addCustomBodyPart,
                deleteCustomBodyPart,
                workouts,
                workoutDates,
                personalRecords,
                refreshWorkouts,
                saveWorkout,
                deleteWorkout,
                fetchBestPR,
                isInitialized,
                resetAllData,
            }}
        >
            {children}
        </AppContext.Provider>
    );
};
