import React, { useState } from 'react';
import {
View,
Text,
TextInput,
StyleSheet,
TouchableOpacity,
ScrollView,
KeyboardTypeOptions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Ionicons as Icon } from '@expo/vector-icons';

// ============================================================
// TYPES
// ============================================================

type IconName = keyof typeof Icon.glyphMap;

type Profile = {
fullName: string;
phone: string;
email: string;
dob: string;
bloodGroup: string;
address: string;
idProof: string;

status: 'Safe' | 'Trapped' | 'Rescued';

familyMembers: string;

currentLevel: string;

landmark: string;

emergencyContactName: string;
emergencyContactPhone: string;

medicalConditions: string;
allergies: string;
};

// ============================================================
// INFO ROW
// This component is OUTSIDE VictimProfileScreen.
// Therefore, React does not recreate the component every time
// the user types a character.
// ============================================================

function InfoRow({
icon,
label,
keyboardType,
isEditing,
value,
onChangeValue,
}: {
icon: IconName;
label: string;
keyboardType?: KeyboardTypeOptions;
isEditing: boolean;
value: string;
onChangeValue: (text: string) => void;
}) {
return (
<View style={styles.row}>

  {/* Icon circle */}
  <View style={styles.iconCircle}>
    <Icon
      name={icon}
      size={18}
      color="#1abc9c"
    />
  </View>

  {/* Label + value/input */}
  <View style={styles.rowTextWrap}>

    <Text style={styles.label}>
      {label}
    </Text>

    {isEditing ? (
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeValue}
        keyboardType={keyboardType || 'default'}
      />
    ) : (
      <Text style={styles.value}>
        {value}
      </Text>
    )}

  </View>
</View>

);
}

// ============================================================
// MAIN SCREEN
// ============================================================

export default function VictimProfileScreen() {

// ----------------------------------------------------------
// EDITING STATE
// false = viewing profile
// true = editing profile
// ----------------------------------------------------------

const [isEditing, setIsEditing] = useState<boolean>(false);

// ----------------------------------------------------------
// PROFILE DATA
// ----------------------------------------------------------

const [profile, setProfile] = useState<Profile>({
fullName: 'XYZ',
phone: '+91 1234567890',
email: 'aynab18@gmail.com',
dob: '16 Nov 2036',
bloodGroup: 'B+',
address: 'Banjara Hills, Hyd',
idProof: 'XXXX-XXXX-1234',

status: 'Safe',

familyMembers:
  'Ramesh (Father), Lata (Mother), Aarav (Son)',

currentLevel: 'Rooftop / Terrace',

landmark: 'Banjara Hills, Hyd',

emergencyContactName:
  'Ravi Kumar',

emergencyContactPhone:
  '+91 9876543210',

medicalConditions:
  'Asthma',

allergies:
  'None known',

});

// ----------------------------------------------------------
// UPDATE ONE PROFILE FIELD
// ----------------------------------------------------------

const updateField = <K extends keyof Profile>(
key: K,
value: Profile[K],
): void => {
setProfile((prev) => ({
...prev,
[key]: value,
}));
};

// ----------------------------------------------------------
// STATUS COLOR
// ----------------------------------------------------------

const getStatusColor = (): string => {
if (profile.status === 'Trapped') {
return '#e02020';
}

if (profile.status === 'Rescued') {
  return '#1abc9c';
}

return '#3498db';

};

// ==========================================================
// SCREEN UI
// ==========================================================

return (
<SafeAreaView style={styles.safeArea}>

  {/* ======================================================
      HEADER
      ====================================================== */}

  <View style={styles.header}>

    <Text style={styles.headerTitle}>
      Victim Profile
    </Text>

    <TouchableOpacity style={styles.settingsBtn}>

      <Icon
        name="settings-outline"
        size={20}
        color="#888"
      />

      <Text style={styles.toolsLabel}>
        Tools
      </Text>

    </TouchableOpacity>

  </View>

  {/* ======================================================
      SCROLLABLE CONTENT
      ====================================================== */}

  <ScrollView
    contentContainerStyle={styles.container}
    showsVerticalScrollIndicator={false}
  >

    {/* ====================================================
        AVATAR + NAME + STATUS
        ==================================================== */}

    <View style={styles.avatarRow}>

      <View style={styles.avatarCircle}>

        <Text style={styles.avatarText}>
          XY
        </Text>

      </View>

      <View style={styles.nameContainer}>

        <Text style={styles.name}>
          {profile.fullName}
        </Text>

        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: getStatusColor(),
            },
          ]}
        >

          <Text style={styles.statusText}>
            {profile.status}
          </Text>

        </View>

      </View>

    </View>

    {/* ====================================================
        PERSONAL INFORMATION
        ==================================================== */}

    <View style={styles.card}>

      <Text style={styles.cardTitle}>
        Personal Information
      </Text>

      <InfoRow
        icon="person-outline"
        label="Full Name"
        isEditing={isEditing}
        value={profile.fullName}
        onChangeValue={(text) =>
          updateField('fullName', text)
        }
      />

      <InfoRow
        icon="call-outline"
        label="Phone Number"
        keyboardType="phone-pad"
        isEditing={isEditing}
        value={profile.phone}
        onChangeValue={(text) =>
          updateField('phone', text)
        }
      />

      <InfoRow
        icon="mail-outline"
        label="Email"
        keyboardType="email-address"
        isEditing={isEditing}
        value={profile.email}
        onChangeValue={(text) =>
          updateField('email', text)
        }
      />

      <InfoRow
        icon="calendar-outline"
        label="Date of Birth"
        isEditing={isEditing}
        value={profile.dob}
        onChangeValue={(text) =>
          updateField('dob', text)
        }
      />

      <InfoRow
        icon="water-outline"
        label="Blood Group"
        isEditing={isEditing}
        value={profile.bloodGroup}
        onChangeValue={(text) =>
          updateField('bloodGroup', text)
        }
      />

      <InfoRow
        icon="location-outline"
        label="Address"
        isEditing={isEditing}
        value={profile.address}
        onChangeValue={(text) =>
          updateField('address', text)
        }
      />

      <InfoRow
        icon="card-outline"
        label="ID Proof Number"
        isEditing={isEditing}
        value={profile.idProof}
        onChangeValue={(text) =>
          updateField('idProof', text)
        }
      />

    </View>

    {/* ====================================================
        FAMILY MEMBERS
        ==================================================== */}

    <View style={styles.card}>

      <Text style={styles.cardTitle}>
        Family Members
      </Text>

      <InfoRow
        icon="people-outline"
        label="Names / Relations"
        isEditing={isEditing}
        value={profile.familyMembers}
        onChangeValue={(text) =>
          updateField('familyMembers', text)
        }
      />

    </View>

    {/* ====================================================
        OFF-GRID LOCATION
        ==================================================== */}

    <View style={styles.card}>

      <Text style={styles.cardTitle}>
        Off-Grid Location Info
      </Text>

      <InfoRow
        icon="layers-outline"
        label="Current Level"
        isEditing={isEditing}
        value={profile.currentLevel}
        onChangeValue={(text) =>
          updateField('currentLevel', text)
        }
      />

      <InfoRow
        icon="pin-outline"
        label="Landmark"
        isEditing={isEditing}
        value={profile.landmark}
        onChangeValue={(text) =>
          updateField('landmark', text)
        }
      />

    </View>

    {/* ====================================================
        EMERGENCY CONTACT
        ==================================================== */}

    <View style={styles.card}>

      <Text style={styles.cardTitle}>
        Emergency Contact
      </Text>

      <InfoRow
        icon="person-circle-outline"
        label="Contact Name"
        isEditing={isEditing}
        value={profile.emergencyContactName}
        onChangeValue={(text) =>
          updateField(
            'emergencyContactName',
            text
          )
        }
      />

      <InfoRow
        icon="call-outline"
        label="Contact Phone"
        keyboardType="phone-pad"
        isEditing={isEditing}
        value={profile.emergencyContactPhone}
        onChangeValue={(text) =>
          updateField(
            'emergencyContactPhone',
            text
          )
        }
      />

    </View>

    {/* ====================================================
        MEDICAL INFORMATION
        ==================================================== */}

    <View style={styles.card}>

      <Text style={styles.cardTitle}>
        Medical Information
      </Text>

      <InfoRow
        icon="fitness-outline"
        label="Medical Conditions"
        isEditing={isEditing}
        value={profile.medicalConditions}
        onChangeValue={(text) =>
          updateField(
            'medicalConditions',
            text
          )
        }
      />

      <InfoRow
        icon="heart-outline"
        label="Allergies"
        isEditing={isEditing}
        value={profile.allergies}
        onChangeValue={(text) =>
          updateField('allergies', text)
        }
      />

    </View>

    {/* ====================================================
        EDIT / SAVE BUTTON
        ==================================================== */}

    <TouchableOpacity
      style={styles.editButton}
      onPress={() =>
        setIsEditing((prev) => !prev)
      }
    >

      <Icon
        name={
          isEditing
            ? 'checkmark-outline'
            : 'create-outline'
        }
        size={18}
        color="#fff"
        style={styles.editIcon}
      />

      <Text style={styles.editButtonText}>
        {isEditing
          ? 'Save Profile'
          : 'Edit Profile'}
      </Text>

    </TouchableOpacity>

  </ScrollView>

  {/*
    No footer here.

    Your bottom tab navigator should provide:
    Home / Contacts / Profile / Settings
  */}

</SafeAreaView>

);
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({

// ----------------------------------------------------------
// MAIN SCREEN
// ----------------------------------------------------------

safeArea: {
flex: 1,
backgroundColor: '#ffffff',
},

// ----------------------------------------------------------
// HEADER
// ----------------------------------------------------------

header: {
height: 60,
paddingHorizontal: 20,
flexDirection: 'row',
alignItems: 'center',
justifyContent: 'space-between',
backgroundColor: '#ffffff',
borderBottomWidth: 1,
borderBottomColor: '#eeeeee',
},

headerTitle: {
fontSize: 20,
fontWeight: '700',
color: '#222222',
},

settingsBtn: {
flexDirection: 'row',
alignItems: 'center',
},

toolsLabel: {
marginLeft: 5,
fontSize: 13,
color: '#888888',
},

// ----------------------------------------------------------
// SCROLL CONTAINER
// ----------------------------------------------------------

container: {
alignItems: 'center',
paddingTop: 25,
paddingBottom: 40,
width: '100%',
},

// ----------------------------------------------------------
// AVATAR
// ----------------------------------------------------------

avatarRow: {
width: '90%',
flexDirection: 'row',
alignItems: 'center',
marginBottom: 20,
},

avatarCircle: {
width: 70,
height: 70,
borderRadius: 35,
backgroundColor: '#1abc9c',
justifyContent: 'center',
alignItems: 'center',
},

avatarText: {
color: '#ffffff',
fontSize: 20,
fontWeight: '700',
},

nameContainer: {
marginLeft: 14,
},

name: {
fontSize: 18,
fontWeight: '600',
color: '#222222',
marginBottom: 6,
},

// ----------------------------------------------------------
// STATUS
// ----------------------------------------------------------

statusBadge: {
paddingHorizontal: 12,
paddingVertical: 5,
borderRadius: 12,
alignSelf: 'flex-start',
},

statusText: {
color: '#ffffff',
fontSize: 12,
fontWeight: '600',
},

// ----------------------------------------------------------
// CARDS
// ----------------------------------------------------------

card: {
width: '90%',
backgroundColor: '#ffffff',
borderRadius: 16,
paddingHorizontal: 18,
paddingVertical: 12,
marginBottom: 16,

// Android shadow
elevation: 2,

// iOS shadow
shadowColor: '#000000',
shadowOffset: {
  width: 0,
  height: 1,
},
shadowOpacity: 0.08,
shadowRadius: 4,

},

cardTitle: {
fontSize: 16,
fontWeight: '700',
color: '#222222',
marginBottom: 4,
paddingVertical: 6,
},

// ----------------------------------------------------------
// INFO ROW
// ----------------------------------------------------------

row: {
flexDirection: 'row',
alignItems: 'center',
paddingVertical: 12,
borderBottomWidth: 1,
borderBottomColor: '#e0e0e0',
},

// ----------------------------------------------------------
// ICON CIRCLE
// ----------------------------------------------------------

iconCircle: {
width: 34,
height: 34,
borderRadius: 17,
backgroundColor: '#e6f7f4',
justifyContent: 'center',
alignItems: 'center',
marginRight: 12,
},

// ----------------------------------------------------------
// TEXT AREA
// ----------------------------------------------------------

rowTextWrap: {
flex: 1,
},

label: {
fontSize: 12,
color: '#888888',
},

value: {
fontSize: 14,
color: '#222222',
fontWeight: '500',
marginTop: 2,
},

// ----------------------------------------------------------
// TEXT INPUT
// ----------------------------------------------------------

input: {
fontSize: 14,
color: '#222222',
paddingVertical: 2,
marginTop: 2,
},

// ----------------------------------------------------------
// EDIT BUTTON
// ----------------------------------------------------------

editButton: {
marginTop: 10,
flexDirection: 'row',
alignItems: 'center',
justifyContent: 'center',
backgroundColor: '#1abc9c',
paddingVertical: 14,
paddingHorizontal: 40,
borderRadius: 12,
},

editIcon: {
marginRight: 8,
},

editButtonText: {
color: '#ffffff',
fontSize: 15,
fontWeight: '700',
},

});  