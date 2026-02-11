/**
 * Workout Setup Screen (Tab 1)
 * Migrated from Swift WorkoutSetupView.swift + WorkoutSetupViewModel.swift
 *
 * Select body parts, set date/name, then continue to exercise tracking.
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Keyboard,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { generateId } from '@/utils/id';
import { useApp } from '@/context/AppContext';
import { BodyPartChip } from '@/components/BodyPartChip';
import { WorkoutCalendar } from '@/components/WorkoutCalendar';
import { WorkoutSession, BodyPart, getWorkoutDisplayName, getWorkoutExerciseCount } from '@/models/types';
import { Colors, FontSize, Spacing, Radius } from '@/constants/theme';
import { haptics } from '@/utils/haptics';

export default function WorkoutSetupScreen() {
  const {
    theme,
    bodyParts,
    addCustomBodyPart,
    deleteCustomBodyPart,
    workoutDates,
    preferences,
  } = useApp();

  const [workoutName, setWorkoutName] = useState('');
  const [workoutDate, setWorkoutDate] = useState(new Date());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customName, setCustomName] = useState('');

  const selectedBodyParts = bodyParts.filter(bp => selectedIds.has(bp.id));
  const canContinue = selectedIds.size > 0;

  const toggleBodyPart = useCallback((bp: BodyPart) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(bp.id)) next.delete(bp.id);
      else next.add(bp.id);
      return next;
    });
  }, []);

  const handleContinue = () => {
    haptics.medium();
    const session: WorkoutSession = {
      id: generateId(),
      name: workoutName.trim() || undefined,
      date: workoutDate.toISOString(),
      bodyParts: selectedBodyParts,
      exercises: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    router.push({
      pathname: '/exercise-tracking',
      params: { session: JSON.stringify(session) },
    });
  };

  const handleAddCustom = () => {
    const trimmed = customName.trim();
    if (!trimmed) return;
    addCustomBodyPart(trimmed);
    // Auto-select the new one
    const newId = `custom-${Date.now()}`;
    setSelectedIds(prev => new Set([...prev, newId]));
    setCustomName('');
    setShowCustomModal(false);
    haptics.success();
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="fitness" size={48} color={theme.text} />
        <Text style={[styles.headerTitle, { color: theme.text }]}>Let's Get Started</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
          Configure your workout session
        </Text>
      </View>

      {/* Date Section — Full Calendar */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="calendar" size={18} color={theme.text} />
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Workout Date</Text>
        </View>
        <WorkoutCalendar
          selectedDate={workoutDate}
          onDateSelect={setWorkoutDate}
          workoutDates={workoutDates}
          theme={theme}
          onViewHistory={() => router.push('/history')}
        />
      </View>

      {/* Name Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="pencil" size={18} color={theme.text} />
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Workout Name (Optional)</Text>
        </View>
        <TextInput
          style={[styles.textInput, { backgroundColor: theme.surface, color: theme.text }]}
          placeholder="e.g., Push Day, Leg Day"
          placeholderTextColor={theme.textTertiary}
          value={workoutName}
          onChangeText={setWorkoutName}
          returnKeyType="done"
          onSubmitEditing={Keyboard.dismiss}
        />
      </View>

      {/* Body Parts Grid */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="body" size={18} color={theme.text} />
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Target Muscle Groups</Text>
          <View style={{ flex: 1 }} />
          <TouchableOpacity
            onPress={() => setShowCustomModal(true)}
            style={styles.addCustomBtn}
          >
            <Ionicons name="add-circle" size={18} color={Colors.accent} />
            <Text style={[styles.addCustomLabel, { color: Colors.accent }]}>Add Custom</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.chipGrid}>
          {bodyParts.map(bp => (
            <BodyPartChip
              key={bp.id}
              bodyPart={bp}
              isSelected={selectedIds.has(bp.id)}
              onToggle={() => toggleBodyPart(bp)}
              onDelete={bp.isCustom ? () => {
                selectedIds.delete(bp.id);
                setSelectedIds(new Set(selectedIds));
                deleteCustomBodyPart(bp.id);
                haptics.light();
              } : undefined}
              style={{ flexGrow: 1, flexBasis: 100 }}
            />
          ))}
        </View>
      </View>

      {/* Selected Summary */}
      {selectedBodyParts.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
            <Text style={[styles.sectionTitle, { color: Colors.success }]}>
              Selected ({selectedBodyParts.length})
            </Text>
          </View>
          <View style={styles.selectedChips}>
            {selectedBodyParts.map(bp => (
              <View key={bp.id} style={[styles.selectedChip, { backgroundColor: Colors.successBg }]}>
                <Text style={[styles.selectedChipLabel, { color: Colors.success }]}>{bp.name}</Text>
                <TouchableOpacity onPress={() => toggleBodyPart(bp)}>
                  <Ionicons name="close-circle" size={14} color={Colors.success} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Continue Button */}
      <TouchableOpacity
        onPress={handleContinue}
        disabled={!canContinue}
        activeOpacity={0.8}
        style={[
          styles.continueBtn,
          {
            backgroundColor: canContinue ? theme.text : theme.surfaceTertiary,
          },
        ]}
      >
        <Text
          style={[
            styles.continueBtnLabel,
            { color: canContinue ? theme.background : theme.textSecondary },
          ]}
        >
          Continue to Exercises
        </Text>
        <Ionicons
          name="arrow-forward"
          size={18}
          color={canContinue ? theme.background : theme.textSecondary}
        />
      </TouchableOpacity>

      {/* Custom Body Part Modal */}
      {showCustomModal && (
        <View style={[styles.modalOverlay]}>
          <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
            <Ionicons name="add-circle" size={48} color={theme.text} />
            <Text style={[styles.modalTitle, { color: theme.text }]}>Add Custom Muscle Group</Text>
            <TextInput
              style={[styles.textInput, { backgroundColor: theme.surfaceSecondary, color: theme.text }]}
              placeholder="Enter muscle group name"
              placeholderTextColor={theme.textTertiary}
              value={customName}
              onChangeText={setCustomName}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleAddCustom}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => { setShowCustomModal(false); setCustomName(''); }}
                style={[styles.modalBtn, { backgroundColor: theme.surfaceSecondary }]}
              >
                <Text style={{ color: theme.text, fontWeight: '500' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAddCustom}
                disabled={!customName.trim()}
                style={[
                  styles.modalBtn,
                  {
                    backgroundColor: customName.trim() ? theme.text : theme.surfaceTertiary,
                    flex: 1,
                  },
                ]}
              >
                <Text
                  style={{
                    color: customName.trim() ? theme.background : theme.textSecondary,
                    fontWeight: '600',
                  }}
                >
                  Add Muscle Group
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: 40 },

  header: { alignItems: 'center', paddingVertical: Spacing.xl, gap: Spacing.sm },
  headerTitle: { fontSize: FontSize.title2, fontWeight: '600' },
  headerSubtitle: { fontSize: FontSize.subheadline },

  section: { marginTop: Spacing.xxl },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  sectionTitle: { fontSize: FontSize.headline, fontWeight: '600' },



  textInput: {
    padding: Spacing.lg,
    borderRadius: Radius.md,
    fontSize: FontSize.body,
  },

  addCustomBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  addCustomLabel: { fontSize: FontSize.subheadline, fontWeight: '500' },

  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },

  selectedChips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
  },
  selectedChipLabel: { fontSize: FontSize.subheadline, fontWeight: '500' },

  continueBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    marginTop: Spacing.xxxl,
  },
  continueBtnLabel: { fontSize: FontSize.body, fontWeight: '600' },

  modalOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  modalContent: {
    width: '85%',
    padding: Spacing.xxl,
    borderRadius: Radius.xl,
    alignItems: 'center',
    gap: Spacing.lg,
  },
  modalTitle: { fontSize: FontSize.title3, fontWeight: '600' },
  modalActions: { flexDirection: 'row', gap: Spacing.md, width: '100%', marginTop: Spacing.sm },
  modalBtn: {
    paddingVertical: 14,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
    alignItems: 'center',
  },
});
