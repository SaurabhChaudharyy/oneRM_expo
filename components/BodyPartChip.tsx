/**
 * BodyPartChip - Selectable chip for body part selection
 * Migrated from Swift BodyPartChip.swift
 */

import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BodyPart } from '@/models/types';
import { useApp } from '@/context/AppContext';
import { Radius, Spacing, FontSize } from '@/constants/theme';
import { haptics } from '@/utils/haptics';

interface Props {
    bodyPart: BodyPart;
    isSelected: boolean;
    onToggle: () => void;
    onDelete?: () => void;
    style?: any;
}

export const BodyPartChip: React.FC<Props> = ({ bodyPart, isSelected, onToggle, onDelete, style }) => {
    const { theme } = useApp();

    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => {
                haptics.selection();
                onToggle();
            }}
            style={[
                styles.chip,
                {
                    backgroundColor: isSelected ? theme.text : theme.surface,
                    borderColor: isSelected ? theme.text : theme.border,
                    transform: [{ scale: isSelected ? 1.02 : 1 }],
                },
                style
            ]}
            accessibilityLabel={`${bodyPart.name}, ${isSelected ? 'selected' : 'not selected'}`}
            accessibilityHint={`Double tap to ${isSelected ? 'deselect' : 'select'}`}
        >
            {bodyPart.isCustom && (
                <Ionicons
                    name="star"
                    size={10}
                    color={isSelected ? theme.background : theme.textSecondary}
                    style={{ marginRight: 4 }}
                />
            )}
            <Text
                style={[
                    styles.label,
                    { color: isSelected ? theme.background : theme.text },
                ]}
            >
                {bodyPart.name}
            </Text>
            {bodyPart.isCustom && onDelete && (
                <TouchableOpacity
                    onPress={(e) => {
                        e.stopPropagation?.();
                        onDelete();
                    }}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={{ marginLeft: 4 }}
                >
                    <Ionicons name="close-circle" size={16} color="#FF3B30" />
                </TouchableOpacity>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderRadius: Radius.md,
        borderWidth: 1,
        minHeight: 44,
    },
    label: {
        fontSize: FontSize.subheadline,
        fontWeight: '500',
    },
});
