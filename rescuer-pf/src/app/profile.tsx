import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Fonts } from '@/constants/theme';

// Prevent a native header from stacking on top of our custom one.
export const options = {
  headerShown: false,
};

const COLORS = {
  primary: '#17233C',
  accent: '#12A88A',
  background: '#F6F8F8',
  card: '#FFFFFF',
  text: '#17233C',
  textSecondary: '#6B7280',
  border: '#E5E8EC',
  badgeBg: '#E7F7F3',
};

type ProfileData = {
  fullName: string;
  phoneNumber: string;
  email: string;
  location: string;
  rescuerId: string;
  experience: string;
  organization: string;
};

const initialProfile: ProfileData = {
  fullName: 'Ayesha',
  phoneNumber: '+91 91234567890',
  email: 'ayesha@gmail.com',
  location: 'Hyderabad, Telangana',
  rescuerId: 'RESQ-10482',
  experience: '2 Years',
  organization: 'RESQ Volunteer Network',
};

export default function RescuerProfileScreen() {
  const [profile, setProfile] = useState<ProfileData>(initialProfile);
  const [isEditing, setIsEditing] = useState(false);
  const canGoBack = router.canGoBack();

  const updateField = (key: keyof ProfileData, value: string) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const handleButtonPress = () => {
    // Toggling out of edit mode "saves" — state is already updated live via updateField.
    setIsEditing((prev) => !prev);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.header}>
        {canGoBack ? (
          <TouchableOpacity onPress={() => router.back()} hitSlop={12} style={styles.backButton}>
            <Ionicons name="chevron-back" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backButton} />
        )}
        <Text style={styles.headerTitle}>Rescuer Profile</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            <Ionicons name="person" size={44} color="#FFFFFF" />
          </View>
          <Text style={styles.fullName}>{profile.fullName}</Text>
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={14} color={COLORS.accent} />
            <Text style={styles.verifiedText}>Verified Rescuer</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Personal Information</Text>

          <ProfileField
            icon="person-outline"
            label="Full Name"
            value={profile.fullName}
            editable={isEditing}
            onChangeText={(v) => updateField('fullName', v)}
          />
          <ProfileField
            icon="call-outline"
            label="Phone Number"
            value={profile.phoneNumber}
            editable={isEditing}
            onChangeText={(v) => updateField('phoneNumber', v)}
            keyboardType="phone-pad"
          />
          <ProfileField
            icon="mail-outline"
            label="Email"
            value={profile.email}
            editable={isEditing}
            onChangeText={(v) => updateField('email', v)}
            keyboardType="email-address"
          />
          <ProfileField
            icon="location-outline"
            label="Location"
            value={profile.location}
            editable={isEditing}
            onChangeText={(v) => updateField('location', v)}
            isLast
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Rescuer Information</Text>

          <ProfileField
            icon="card-outline"
            label="Rescuer ID"
            value={profile.rescuerId}
            editable={false}
          />
          <ProfileField
            icon="time-outline"
            label="Experience"
            value={profile.experience}
            editable={isEditing}
            onChangeText={(v) => updateField('experience', v)}
          />
          <ProfileField
            icon="business-outline"
            label="Organization"
            value={profile.organization}
            editable={isEditing}
            onChangeText={(v) => updateField('organization', v)}
            isLast
          />
        </View>

        <TouchableOpacity
          style={styles.editButton}
          onPress={handleButtonPress}
          activeOpacity={0.85}
        >
          <Ionicons
            name={isEditing ? 'checkmark-outline' : 'create-outline'}
            size={20}
            color="#FFFFFF"
          />
          <Text style={styles.editButtonText}>
            {isEditing ? 'Save Changes' : 'Edit Profile'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function ProfileField({
  icon,
  label,
  value,
  editable,
  onChangeText,
  keyboardType,
  isLast,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  editable: boolean;
  onChangeText?: (text: string) => void;
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
  isLast?: boolean;
}) {
  return (
    <View style={[styles.fieldRow, !isLast && styles.fieldDivider]}>
      <View style={styles.fieldIconWrapper}>
        <Ionicons name={icon} size={18} color={COLORS.accent} />
      </View>
      <View style={styles.fieldTextWrapper}>
        <Text style={styles.fieldLabel}>{label}</Text>
        {editable ? (
          <TextInput
            style={styles.fieldInput}
            value={value}
            onChangeText={onChangeText}
            keyboardType={keyboardType ?? 'default'}
            placeholderTextColor={COLORS.textSecondary}
          />
        ) : (
          <Text style={styles.fieldValue}>{value}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 56 : 24,
    paddingBottom: 12,
    backgroundColor: COLORS.background,
  },
  backButton: {
    width: 24,
  },
  headerSpacer: {
    width: 24,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.primary,
    fontFamily: Fonts?.sans,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  avatarSection: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  avatarWrapper: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  fullName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    fontFamily: Fonts?.sans,
    marginBottom: 6,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.badgeBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.accent,
    fontFamily: Fonts?.sans,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    fontFamily: Fonts?.sans,
    marginBottom: 12,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  fieldDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  fieldIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.badgeBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  fieldTextWrapper: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontFamily: Fonts?.sans,
    marginBottom: 2,
  },
  fieldValue: {
    fontSize: 15,
    color: COLORS.text,
    fontFamily: Fonts?.sans,
    fontWeight: '500',
  },
  fieldInput: {
    fontSize: 15,
    color: COLORS.text,
    fontFamily: Fonts?.sans,
    fontWeight: '500',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.accent,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: 28,
    paddingVertical: 16,
    marginTop: 8,
    gap: 8,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Fonts?.sans,
  },
});