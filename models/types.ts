/**
 * OneRM - Core Type Definitions
 * Migrated from Swift WorkoutModels.swift & UserModel.swift
 */

// ─── Weight Unit ──────────────────────────────────────────
export type WeightUnit = 'lbs' | 'kg';

export const convertWeight = (weight: number, from: WeightUnit, to: WeightUnit): number => {
    if (from === to) return weight;
    if (from === 'lbs' && to === 'kg') return weight * 0.453592;
    if (from === 'kg' && to === 'lbs') return weight * 2.20462;
    return weight;
};

// ─── Body Part ────────────────────────────────────────────
export interface BodyPart {
    id: string;
    name: string;
    isCustom: boolean;
}

export const DEFAULT_BODY_PARTS: BodyPart[] = [
    { id: 'bp-chest', name: 'Chest', isCustom: false },
    { id: 'bp-back', name: 'Back', isCustom: false },
    { id: 'bp-shoulders', name: 'Shoulders', isCustom: false },
    { id: 'bp-biceps', name: 'Biceps', isCustom: false },
    { id: 'bp-triceps', name: 'Triceps', isCustom: false },
    { id: 'bp-legs', name: 'Legs', isCustom: false },
    { id: 'bp-core', name: 'Core/Abs', isCustom: false },
    { id: 'bp-fullbody', name: 'Full Body', isCustom: false },
];

// ─── Effort Level ─────────────────────────────────────────
export type EffortLevel = 'Easy' | 'Moderate' | 'Hard' | 'Max Effort';

export const EFFORT_LEVELS: EffortLevel[] = ['Easy', 'Moderate', 'Hard', 'Max Effort'];

export const getEffortColor = (effort: EffortLevel): string => {
    switch (effort) {
        case 'Easy': return '#34C759';
        case 'Moderate': return '#FFD60A';
        case 'Hard': return '#FF9500';
        case 'Max Effort': return '#FF3B30';
    }
};

// ─── Exercise Row ─────────────────────────────────────────
export interface ExerciseRow {
    id: string;
    exerciseName: string;
    weight: number;
    reps: number;
    unit: WeightUnit;
    effortLevel?: EffortLevel;
}

export const getTotalVolume = (ex: ExerciseRow): number => ex.weight * ex.reps;

export const isExerciseValid = (ex: ExerciseRow): boolean =>
    ex.exerciseName.trim().length > 0 && ex.weight > 0 && ex.reps > 0;

export const formatWeight = (weight: number): string =>
    weight % 1 === 0 ? `${Math.round(weight)}` : weight.toFixed(1);

export const displayWeight = (ex: ExerciseRow, displayUnit: WeightUnit): number =>
    convertWeight(ex.weight, ex.unit, displayUnit);

export const formatTotal = (ex: ExerciseRow, displayUnit: WeightUnit): string => {
    const total = convertWeight(getTotalVolume(ex), ex.unit, displayUnit);
    if (total === 0) return '-';
    return `${total % 1 === 0 ? Math.round(total) : total.toFixed(1)} ${displayUnit}`;
};

// ─── Workout Session ──────────────────────────────────────
export interface WorkoutSession {
    id: string;
    name?: string;
    date: string; // ISO string
    bodyParts: BodyPart[];
    exercises: ExerciseRow[];
    createdAt: string;
    updatedAt: string;
}

export const getWorkoutExerciseCount = (w: WorkoutSession): number =>
    w.exercises.filter(isExerciseValid).length;

export const getWorkoutDisplayVolume = (w: WorkoutSession, unit: WeightUnit): number =>
    w.exercises.reduce((s, ex) => s + convertWeight(getTotalVolume(ex), ex.unit, unit), 0);

export const getWorkoutDisplayName = (w: WorkoutSession): string => {
    if (w.name?.trim()) return w.name;
    return new Date(w.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// ─── Personal Record ──────────────────────────────────────
export interface PersonalRecord {
    id: string;
    exerciseName: string;
    weight: number;
    reps: number;
    unit: WeightUnit;
    date: string;
    workoutSessionId: string;
}

export const estimatedOneRepMax = (pr: PersonalRecord): number => {
    if (pr.reps <= 0 || pr.reps >= 37) return pr.weight;
    return pr.weight * (36.0 / (37.0 - pr.reps));
};

export const formatPRWeight = (pr: PersonalRecord, displayUnit: WeightUnit): string => {
    const converted = convertWeight(pr.weight, pr.unit, displayUnit);
    return converted % 1 === 0 ? `${Math.round(converted)}` : converted.toFixed(1);
};

// ─── Date Helpers ─────────────────────────────────────────
export const formatDateMedium = (d: string): string =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const formatDateRelative = (d: string): string => {
    const date = new Date(d);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const diff = Math.floor((today.getTime() - target.getTime()) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const getStartOfDay = (date: Date): string =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).toISOString();

// ─── Exercise Suggestions ─────────────────────────────────
export const EXERCISE_SUGGESTIONS: string[] = [
    'Bench Press', 'Incline Bench Press', 'Decline Bench Press', 'Dumbbell Fly',
    'Deadlift', 'Romanian Deadlift', 'Barbell Row', 'Lat Pulldown', 'Pull-ups',
    'Overhead Press', 'Lateral Raise', 'Front Raise', 'Face Pull',
    'Bicep Curl', 'Hammer Curl', 'Tricep Pushdown', 'Skull Crusher',
    'Squat', 'Leg Press', 'Lunges', 'Leg Curl', 'Leg Extension', 'Calf Raise',
    'Plank', 'Crunches', 'Russian Twist', 'Hanging Leg Raise',
];

export const getExerciseSuggestions = (query: string): string[] => {
    if (!query.trim()) return [];
    return EXERCISE_SUGGESTIONS.filter(e => e.toLowerCase().includes(query.toLowerCase()));
};

export const normalizeExerciseName = (name: string): string => name.trim().toLowerCase();
