import { useState } from 'react';
import {
View,
Text,
FlatList,
TouchableOpacity,
StyleSheet,
Alert,
TextInput,
KeyboardAvoidingView,
Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import SubPageHeader from '../../components/SubPageHeader';

const RESQ_COLORS = {
navy: '#17233C',
teal: '#12A88A',
background: '#F6F8F8',
white: '#FFFFFF',
inactive: '#8A93A6',
border: '#E5E8EC',
danger: '#E02020',
};

type Contact = {
id: string;
name: string;
relation: string;
phone: string;
};

export default function EmergencyContacts() {
const [contacts, setContacts] = useState<Contact[]>([
{
id: '1',
name: 'Sukaina',
relation: 'Sister',
phone: '+92 300 1234567',
},
{
id: '2',
name: 'Bilal Ahmed',
relation: 'Father',
phone: '+92 321 7654321',
},
]);

const [showForm, setShowForm] = useState(false);

const [editingId, setEditingId] = useState<string | null>(null);

const [name, setName] = useState('');
const [relation, setRelation] = useState('');
const [phone, setPhone] = useState('');

// ==========================================================
// OPEN ADD FORM
// ==========================================================

const openAddForm = () => {
setEditingId(null);
setName('');
setRelation('');
setPhone('');
setShowForm(true);
};

// ==========================================================
// OPEN EDIT FORM
// ==========================================================

const openEditForm = (contact: Contact) => {
setEditingId(contact.id);
setName(contact.name);
setRelation(contact.relation);
setPhone(contact.phone);
setShowForm(true);
};

// ==========================================================
// CLOSE FORM
// ==========================================================

const closeForm = () => {
setShowForm(false);
setEditingId(null);
setName('');
setRelation('');
setPhone('');
};

// ==========================================================
// SAVE CONTACT
// ==========================================================

const saveContact = () => {
if (!name.trim() || !relation.trim() || !phone.trim()) {
Alert.alert(
'Missing Information',
'Please enter the name, relation, and phone number.'
);
return;
}

if (editingId) {
  // Update existing contact
  setContacts((prev) =>
    prev.map((contact) =>
      contact.id === editingId
        ? {
            ...contact,
            name: name.trim(),
            relation: relation.trim(),
            phone: phone.trim(),
          }
        : contact
    )
  );
} else {
  // Add new contact
  const newContact: Contact = {
    id: Date.now().toString(),
    name: name.trim(),
    relation: relation.trim(),
    phone: phone.trim(),
  };

  setContacts((prev) => [...prev, newContact]);
}

closeForm();

};

// ==========================================================
// REMOVE CONTACT
// ==========================================================

const removeContact = (id: string) => {
Alert.alert(
'Remove Contact',
'Remove this emergency contact?',
[
{
text: 'Cancel',
style: 'cancel',
},
{
text: 'Remove',
style: 'destructive',
onPress: () =>
setContacts((prev) =>
prev.filter((contact) => contact.id !== id)
),
},
]
);
};

return (
<SafeAreaView style={styles.safeArea}>
<KeyboardAvoidingView
style={styles.keyboardContainer}
behavior={Platform.OS === 'ios' ? 'padding' : undefined}
>
<SubPageHeader title="Emergency Contacts" />

    <FlatList
      data={contacts}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <Text style={styles.helperText}>
          These contacts are notified immediately when you
          send an SOS request.
        </Text>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>

          {/* Contact Icon */}
          <View style={styles.avatarWrap}>
            <Ionicons
              name="person"
              size={20}
              color={RESQ_COLORS.teal}
            />
          </View>

          {/* Contact Information */}
          <TouchableOpacity
            style={styles.contactInfo}
            onPress={() => openEditForm(item)}
            activeOpacity={0.7}
          >
            <Text style={styles.name}>
              {item.name}
            </Text>

            <Text style={styles.meta}>
              {item.relation} · {item.phone}
            </Text>
          </TouchableOpacity>

          {/* Edit Button */}
          <TouchableOpacity
            onPress={() => openEditForm(item)}
            hitSlop={{
              top: 8,
              bottom: 8,
              left: 8,
              right: 8,
            }}
            style={styles.iconButton}
          >
            <Ionicons
              name="create-outline"
              size={20}
              color={RESQ_COLORS.teal}
            />
          </TouchableOpacity>

          {/* Delete Button */}
          <TouchableOpacity
            onPress={() => removeContact(item.id)}
            hitSlop={{
              top: 8,
              bottom: 8,
              left: 8,
              right: 8,
            }}
            style={styles.iconButton}
          >
            <Ionicons
              name="trash-outline"
              size={20}
              color={RESQ_COLORS.inactive}
            />
          </TouchableOpacity>
        </View>
      )}
      ListFooterComponent={
        <TouchableOpacity
          style={styles.addBtn}
          onPress={openAddForm}
          activeOpacity={0.7}
        >
          <Ionicons
            name="add-circle"
            size={22}
            color={RESQ_COLORS.teal}
          />

          <Text style={styles.addBtnText}>
            Add Emergency Contact
          </Text>
        </TouchableOpacity>
      }
    />

    {/* ====================================================
        ADD / EDIT FORM
        ==================================================== */}

    {showForm && (
      <View style={styles.formOverlay}>
        <View style={styles.formCard}>

          {/* Form Header */}
          <View style={styles.formHeader}>
            <Text style={styles.formTitle}>
              {editingId
                ? 'Edit Emergency Contact'
                : 'Add Emergency Contact'}
            </Text>

            <TouchableOpacity
              onPress={closeForm}
              hitSlop={{
                top: 10,
                bottom: 10,
                left: 10,
                right: 10,
              }}
            >
              <Ionicons
                name="close"
                size={24}
                color={RESQ_COLORS.inactive}
              />
            </TouchableOpacity>
          </View>

          {/* Name */}
          <Text style={styles.inputLabel}>
            Name
          </Text>

          <TextInput
            style={styles.textInput}
            placeholder="Enter contact name"
            placeholderTextColor="#AAB1BE"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          {/* Relation */}
          <Text style={styles.inputLabel}>
            Relation
          </Text>

          <TextInput
            style={styles.textInput}
            placeholder="e.g. Father, Sister, Friend"
            placeholderTextColor="#AAB1BE"
            value={relation}
            onChangeText={setRelation}
            autoCapitalize="words"
          />

          {/* Phone */}
          <Text style={styles.inputLabel}>
            Phone Number
          </Text>

          <TextInput
            style={styles.textInput}
            placeholder="Enter phone number"
            placeholderTextColor="#AAB1BE"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          {/* Buttons */}
          <View style={styles.formButtons}>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={closeForm}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelButtonText}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={saveContact}
              activeOpacity={0.7}
            >
              <Text style={styles.saveButtonText}>
                {editingId ? 'Save Changes' : 'Add Contact'}
              </Text>
            </TouchableOpacity>

          </View>
        </View>
      </View>
    )}
  </KeyboardAvoidingView>
</SafeAreaView>

);
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
safeArea: {
flex: 1,
backgroundColor: RESQ_COLORS.background,
},

keyboardContainer: {
flex: 1,
},

listContent: {
padding: 16,
paddingBottom: 30,
},

helperText: {
fontSize: 13,
color: RESQ_COLORS.inactive,
marginBottom: 14,
lineHeight: 18,
},

// ==========================================================
// CONTACT CARD
// ==========================================================

card: {
flexDirection: 'row',
alignItems: 'center',
backgroundColor: RESQ_COLORS.white,
borderRadius: 14,
padding: 14,
marginBottom: 10,
borderWidth: StyleSheet.hairlineWidth,
borderColor: RESQ_COLORS.border,
},

avatarWrap: {
width: 40,
height: 40,
borderRadius: 20,
backgroundColor: '#E6F7F3',
alignItems: 'center',
justifyContent: 'center',
marginRight: 12,
},

contactInfo: {
flex: 1,
},

name: {
fontSize: 15,
fontWeight: '600',
color: RESQ_COLORS.navy,
},

meta: {
fontSize: 13,
color: RESQ_COLORS.inactive,
marginTop: 2,
},

iconButton: {
marginLeft: 12,
},

// ==========================================================
// ADD BUTTON
// ==========================================================

addBtn: {
flexDirection: 'row',
alignItems: 'center',
justifyContent: 'center',
paddingVertical: 14,
marginTop: 6,
},

addBtnText: {
color: RESQ_COLORS.teal,
fontWeight: '600',
fontSize: 15,
marginLeft: 8,
},

// ==========================================================
// FORM
// ==========================================================

formOverlay: {
position: 'absolute',
left: 0,
right: 0,
bottom: 0,
backgroundColor: 'rgba(0, 0, 0, 0.25)',
padding: 16,
},

formCard: {
backgroundColor: RESQ_COLORS.white,
borderRadius: 18,
padding: 20,

shadowColor: '#000000',
shadowOffset: {
  width: 0,
  height: -2,
},
shadowOpacity: 0.12,
shadowRadius: 8,

elevation: 5,

},

formHeader: {
flexDirection: 'row',
alignItems: 'center',
justifyContent: 'space-between',
marginBottom: 18,
},

formTitle: {
fontSize: 18,
fontWeight: '700',
color: RESQ_COLORS.navy,
flex: 1,
},

inputLabel: {
fontSize: 13,
fontWeight: '600',
color: RESQ_COLORS.navy,
marginBottom: 6,
marginTop: 10,
},

textInput: {
height: 46,
borderWidth: 1,
borderColor: RESQ_COLORS.border,
borderRadius: 10,
paddingHorizontal: 12,
fontSize: 14,
color: RESQ_COLORS.navy,
backgroundColor: '#FAFBFB',
},

// ==========================================================
// FORM BUTTONS
// ==========================================================

formButtons: {
flexDirection: 'row',
marginTop: 20,
gap: 10,
},

cancelButton: {
flex: 1,
height: 46,
borderRadius: 10,
borderWidth: 1,
borderColor: RESQ_COLORS.border,
alignItems: 'center',
justifyContent: 'center',
},

cancelButtonText: {
color: RESQ_COLORS.inactive,
fontSize: 14,
fontWeight: '600',
},

saveButton: {
flex: 1,
height: 46,
borderRadius: 10,
backgroundColor: RESQ_COLORS.teal,
alignItems: 'center',
justifyContent: 'center',
},

saveButtonText: {
color: RESQ_COLORS.white,
fontSize: 14,
fontWeight: '700',
},
});