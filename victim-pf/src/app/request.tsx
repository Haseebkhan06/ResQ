// Replaces the existing Request screen (request.tsx) only. Mock/local state only.
// Voice and photo are placeholders (no recorder/camera packages are installed yet).
import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import * as ImagePicker from 'expo-image-picker';
import { setActiveRequest } from '@/components/requestStore';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type Priority = 'HIGH' | 'MEDIUM' | 'LOW';

const C = {
  bg: '#F6F8F8', card: '#FFFFFF', navy: '#17233C', sub: '#6B7280', line: '#E5E8EC',
  teal: '#12A88A', tealSoft: '#E1F5F1', navySoft: '#E8ECF3',
  red: '#E02020', redSoft: '#FDECEC', redDark: '#B91C1C',
  orange: '#F59E0B', orangeSoft: '#FEF3DC',
};

// Mock device values
const mock = { battery: 82, ble: 'Connected', internet: false };

const PRIORITIES: { key: Priority; title: string; line1: string; line2: string; color: string; soft: string }[] = [
  { key: 'HIGH', title: 'HIGH PRIORITY', line1: 'Life-threatening emergency', line2: 'Rescue needed ASAP', color: C.red, soft: C.redSoft },
  { key: 'MEDIUM', title: 'MEDIUM PRIORITY', line1: 'Urgent assistance needed', line2: 'Not immediately life-threatening', color: C.orange, soft: C.orangeSoft },
  { key: 'LOW', title: 'LOW PRIORITY', line1: 'General assistance', line2: 'Help or information needed', color: C.teal, soft: C.tealSoft },
];

const TYPES: { label: string; icon: IconName }[] = [
  { label: 'Medical', icon: 'medkit-outline' },
  { label: 'Rescue', icon: 'boat-outline' },
  { label: 'Food & Water', icon: 'water-outline' },
  { label: 'Shelter', icon: 'home-outline' },
  { label: 'Other', icon: 'ellipsis-horizontal-circle-outline' },
];

const QUICK = ['Need rescue ASAP', 'Trapped / Injured', 'Need medical help', 'Need evacuation', 'No time, help now'];

const STEPS = ['Request encrypted', 'Location attached', 'Searching for relay', 'Store-and-forward active'];

export default function VictimRequestScreen() {
  const [priority, setPriority] = useState<Priority | null>(null);
  const [type, setType] = useState<string | null>(null);
  const [panel, setPanel] = useState<null | 'voice' | 'photo' | 'text' | 'quick'>(null);
  const [text, setText] = useState('');
  const [quick, setQuick] = useState<string | null>(null);
  const [voiceUri, setVoiceUri] = useState<string | null>(null);
  const [voiceSecs, setVoiceSecs] = useState(0);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [mediaErr, setMediaErr] = useState<string | null>(null);

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const rec = useAudioRecorderState(recorder);
  const fmt = (ms: number) => {
    const sec = Math.floor(ms / 1000);
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  };

  const startRec = async () => {
    try {
      setMediaErr(null);
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) return setMediaErr('Allow microphone access to record a voice note.');
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      setVoiceUri(null);
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch {
      setMediaErr('Could not start recording.');
    }
  };
  const stopRec = async () => {
    try {
      const ms = rec.durationMillis;
      await recorder.stop();
      setVoiceUri(recorder.uri ?? 'recorded');
      setVoiceSecs(ms);
      await setAudioModeAsync({ allowsRecording: false });
    } catch {
      setMediaErr('Could not save the recording.');
    }
  };
  const takePhoto = async () => {
    setMediaErr(null);
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return setMediaErr('Allow camera access to take a photo.');
    const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.5 });
    if (!r.canceled) setPhotoUri(r.assets[0].uri);
  };
  const pickPhoto = async () => {
    setMediaErr(null);
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.5 });
    if (!r.canceled) setPhotoUri(r.assets[0].uri);
  };
  const toggle = (k: 'voice' | 'photo' | 'text' | 'quick') => {
    setMediaErr(null);
    setPanel((cur) => (cur === k ? null : k));
  };

  const [sent, setSent] = useState<null | { id: string; priority: Priority; need: string }>(null);
  const [step, setStep] = useState(0);

  // Animate the transmission checklist after sending
  useEffect(() => {
    if (!sent) return;
    setStep(0);
    const t = setInterval(() => setStep((n) => (n < STEPS.length ? n + 1 : n)), 700);
    return () => clearInterval(t);
  }, [sent]);

  // Zero-information send: anything missing falls back to a safe default.
  const send = (p?: Priority | null, need?: string | null) => {
    const req = {
      id: `RQ-${Math.floor(10000 + Math.random() * 89999)}`,
      priority: p ?? 'HIGH',
      need: need ?? 'Other',
    };
    setSent(req);
    setActiveRequest({ ...req, sentAt: Date.now() }); // shows up on Home
  };

  const reset = () => {
    setSent(null); setPriority(null); setType(null); setVoiceUri(null); setPhotoUri(null);
    setPanel(null); setText(''); setQuick(null); setMediaErr(null);
  };

  // ---------- Sent state ----------
  if (sent) {
    const pc = PRIORITIES.find((x) => x.key === sent.priority)!;
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <ScrollView contentContainerStyle={s.scroll}>
          <View style={s.sentHead}>
            <View style={[s.sentIcon, { backgroundColor: C.tealSoft }]}>
              <Ionicons name="checkmark" size={44} color={C.teal} />
            </View>
            <Text style={s.sentTitle}>Emergency Request Sent</Text>
            <Text style={s.sub}>Searching for nearby RESQ devices...</Text>
          </View>

          <View style={s.card}>
            {STEPS.map((label, i) => {
              const done = i < step;
              return (
                <View key={label} style={s.stepRow}>
                  <Ionicons
                    name={done ? 'checkmark-circle' : 'ellipse-outline'}
                    size={24}
                    color={done ? C.teal : C.line}
                  />
                  <Text style={[s.stepText, !done && { color: C.sub }]}>{label}</Text>
                </View>
              );
            })}
          </View>

          <View style={s.card}>
            <Line label="Request ID" value={sent.id} />
            <Line label="Priority" value={sent.priority} color={pc.color} />
            <Line label="Need" value={sent.need} />
          </View>

          {!mock.internet && (
            <View style={s.notice}>
              <Ionicons name="cloud-offline-outline" size={20} color={C.navy} />
              <Text style={s.noticeText}>No internet connection required.</Text>
            </View>
          )}

          <Pressable style={s.outlineBtn} accessibilityRole="button" onPress={reset}>
            <Text style={s.outlineBtnText}>Done</Text>
          </Pressable>
          <Pressable
            style={s.cancelBtn}
            accessibilityRole="button"
            onPress={() => { setActiveRequest(null); reset(); }}
          >
            <Text style={s.cancelBtnText}>Cancel this request</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const pc = PRIORITIES.find((x) => x.key === priority);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={s.h1}>Request Help</Text>

        {/* Quick send: always works with zero input */}
        <View style={s.noTime}>
          <Text style={s.noTimeTitle}>NO TIME?</Text>
          <Text style={s.noTimeSub}>Send your priority and location immediately.</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send help now"
            style={({ pressed }) => [s.sosBtn, pressed && { opacity: 0.85 }]}
            onPress={() => send(priority, type)}
          >
            <Ionicons name="alert-circle" size={26} color={C.red} />
            <Text style={s.sosBtnText}>NO TIME — SEND HELP NOW</Text>
          </Pressable>
        </View>

        {/* Priority */}
        <Text style={s.h2}>How urgent is your situation?</Text>
        {PRIORITIES.map((p) => {
          const on = priority === p.key;
          return (
            <Pressable
              key={p.key}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => setPriority(p.key)}
              style={[s.pCard, on && { borderColor: p.color, backgroundColor: p.soft, borderWidth: 2.5 }]}
            >
              <View style={[s.dot, { backgroundColor: p.color }]} />
              <View style={{ flex: 1 }}>
                <Text style={[s.pTitle, { color: p.color }]}>{p.title}</Text>
                <Text style={s.pLine}>{p.line1}</Text>
                <Text style={s.pLine2}>{p.line2}</Text>
              </View>
              <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={28} color={on ? p.color : C.line} />
            </Pressable>
          );
        })}

        {/* Type */}
        <Text style={s.h2}>What do you need help with?</Text>
        <View style={s.grid}>
          {TYPES.map((t) => {
            const on = type === t.label;
            return (
              <Pressable
                key={t.label}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => setType(t.label)}
                style={[s.tile, on && { borderColor: C.navy, backgroundColor: C.navySoft, borderWidth: 2 }]}
              >
                <Ionicons name={t.icon} size={28} color={C.navy} />
                <Text style={s.tileText}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Optional details */}
        <Text style={s.h2}>Add details (Optional)</Text>
        <View style={s.grid}>
          <Opt icon="mic-outline" title="Record Voice" sub={voiceUri ? `Voice note ${fmt(voiceSecs)}` : 'Describe what happened'} on={!!voiceUri} active={panel === 'voice'} onPress={() => toggle('voice')} />
          <Opt icon="camera-outline" title="Add Photo" sub={photoUri ? 'Photo added' : 'Show the situation'} on={!!photoUri} active={panel === 'photo'} onPress={() => toggle('photo')} />
          <Opt icon="chatbubble-outline" title="Type Message" sub={text.trim() ? 'Message added' : 'Write additional details'} on={!!text.trim()} active={panel === 'text'} onPress={() => toggle('text')} />
          <Opt icon="flash-outline" title="Quick Message" sub={quick ?? 'Choose a phrase'} on={!!quick} active={panel === 'quick'} onPress={() => toggle('quick')} />
        </View>

        {panel && (
          <View style={s.panel}>
            {panel === 'voice' && (
              <>
                <Text style={s.panelTitle}>Voice note</Text>
                {rec.isRecording ? (
                  <>
                    <Text style={s.timer}>● {fmt(rec.durationMillis)}</Text>
                    <PBtn icon="stop-circle" label="Stop recording" color={C.red} onPress={stopRec} />
                  </>
                ) : (
                  <>
                    {voiceUri && <Text style={s.panelOk}>Voice note saved ({fmt(voiceSecs)})</Text>}
                    <PBtn icon="mic" label={voiceUri ? 'Record again' : 'Start recording'} color={C.navy} onPress={startRec} />
                    {voiceUri && <PBtn icon="trash-outline" label="Remove" color={C.sub} outline onPress={() => setVoiceUri(null)} />}
                  </>
                )}
              </>
            )}
            {panel === 'photo' && (
              <>
                <Text style={s.panelTitle}>Photo</Text>
                {photoUri && <Image source={{ uri: photoUri }} style={s.thumb} />}
                <PBtn icon="camera" label="Take photo" color={C.navy} onPress={takePhoto} />
                <PBtn icon="images-outline" label="Choose from gallery" color={C.navy} outline onPress={pickPhoto} />
                {photoUri && <PBtn icon="trash-outline" label="Remove" color={C.sub} outline onPress={() => setPhotoUri(null)} />}
              </>
            )}
            {panel === 'text' && (
              <>
                <Text style={s.panelTitle}>Message</Text>
                <TextInput
                  style={s.input}
                  value={text}
                  onChangeText={setText}
                  placeholder="Write additional details"
                  placeholderTextColor="#AAB1BE"
                  multiline
                  autoFocus
                />
              </>
            )}
            {panel === 'quick' && (
              <>
                <Text style={s.panelTitle}>Quick message</Text>
                <View style={s.chips}>
                  {QUICK.map((q) => {
                    const on = quick === q;
                    return (
                      <Pressable key={q} onPress={() => setQuick(on ? null : q)} style={[s.chip, on && { backgroundColor: C.navy, borderColor: C.navy }]}>
                        <Text style={[s.chipText, on && { color: '#fff' }]}>{q}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}
            {mediaErr && <Text style={s.err}>{mediaErr}</Text>}
          </View>
        )}

        {/* Summary */}
        <Text style={s.h2}>Request summary</Text>
        <View style={s.card}>
          <Line label="Priority" value={priority ?? 'HIGH (default)'} color={(pc ?? PRIORITIES[0]).color} />
          <Line label="Need" value={type ?? 'Other (default)'} />
          <Line label="Voice" value={voiceUri ? 'Added' : 'Not added'} />
          <Line label="Photo" value={photoUri ? 'Added' : 'Not added'} />
          <Line label="Message" value={text.trim() || quick ? 'Added' : 'Not added'} />
          <Line label="Location" value="Sharing" color={C.teal} />
          <Line label="Battery" value={`${mock.battery}%`} />
          <Line label="BLE" value={mock.ble} color={C.teal} />
          <View style={s.secure}>
            <Ionicons name="lock-closed" size={16} color={C.navy} />
            <Text style={s.secureText}>Encrypted & sent through nearby RESQ devices</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [s.submit, { backgroundColor: (pc ?? PRIORITIES[0]).color }, pressed && { opacity: 0.85 }]}
          onPress={() => send(priority, type)}
        >
          <Text style={s.submitText}>SEND REQUEST</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Line({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={s.line}>
      <Text style={s.lineLabel}>{label}</Text>
      <Text style={[s.lineValue, color ? { color } : null]}>{value}</Text>
    </View>
  );
}

function PBtn({ icon, label, color, outline, onPress }: { icon: IconName; label: string; color: string; outline?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[s.pBtn, outline ? { borderWidth: 1.5, borderColor: color } : { backgroundColor: color }]}
    >
      <Ionicons name={icon} size={22} color={outline ? color : '#fff'} />
      <Text style={[s.pBtnText, { color: outline ? color : '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

function Opt({ icon, title, sub, on, active, onPress }: { icon: IconName; title: string; sub: string; on: boolean; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[s.opt, active && { borderColor: C.navy }, on && { borderColor: C.teal, backgroundColor: C.tealSoft }]}
    >
      <Ionicons name={on ? 'checkmark-circle' : icon} size={24} color={on ? C.teal : C.navy} />
      <Text style={s.optTitle}>{title}</Text>
      <Text style={s.optSub} numberOfLines={2}>{sub}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 20, paddingBottom: 40, gap: 12 },
  h1: { fontSize: 26, fontWeight: '800', color: C.navy },
  h2: { fontSize: 18, fontWeight: '700', color: C.navy, marginTop: 10 },
  sub: { fontSize: 14, color: C.sub, textAlign: 'center' },

  noTime: { backgroundColor: C.red, borderRadius: 22, padding: 18, gap: 6 },
  noTimeTitle: { fontSize: 22, fontWeight: '900', color: '#fff' },
  noTimeSub: { fontSize: 14, color: 'rgba(255,255,255,0.9)' },
  sosBtn: { marginTop: 10, minHeight: 60, borderRadius: 16, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 12 },
  sosBtnText: { fontSize: 16, fontWeight: '900', color: C.red },

  pCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: 18, padding: 16, minHeight: 88, borderWidth: 1.5, borderColor: C.line },
  dot: { width: 14, height: 14, borderRadius: 7 },
  pTitle: { fontSize: 15, fontWeight: '800' },
  pLine: { fontSize: 15, fontWeight: '600', color: C.navy, marginTop: 2 },
  pLine2: { fontSize: 13, color: C.sub },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { width: '48%', flexGrow: 1, minHeight: 84, backgroundColor: C.card, borderRadius: 16, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 10 },
  tileText: { fontSize: 15, fontWeight: '700', color: C.navy },

  opt: { width: '48%', flexGrow: 1, minHeight: 104, backgroundColor: C.card, borderRadius: 16, borderWidth: 1.5, borderColor: C.line, padding: 14, gap: 3 },
  optTitle: { fontSize: 15, fontWeight: '700', color: C.navy, marginTop: 4 },
  optSub: { fontSize: 12, color: C.sub },

  panel: { backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 14, gap: 10 },
  panelTitle: { fontSize: 15, fontWeight: '700', color: C.navy },
  panelOk: { fontSize: 14, fontWeight: '600', color: C.teal },
  timer: { fontSize: 28, fontWeight: '800', color: C.red, textAlign: 'center' },
  pBtn: { minHeight: 52, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  pBtnText: { fontSize: 15, fontWeight: '700' },
  thumb: { width: '100%', height: 180, borderRadius: 12, backgroundColor: C.navySoft },
  err: { fontSize: 13, color: C.red },
  input: { minHeight: 90, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 12, fontSize: 15, color: C.navy, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 11, borderRadius: 999, borderWidth: 1, borderColor: C.line, backgroundColor: C.card },
  chipText: { fontSize: 14, fontWeight: '600', color: C.navy },

  card: { backgroundColor: C.card, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.line },
  line: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  lineLabel: { fontSize: 14, color: C.sub },
  lineValue: { fontSize: 14, fontWeight: '700', color: C.navy },
  secure: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.line },
  secureText: { fontSize: 13, color: C.navy, flex: 1 },

  submit: { minHeight: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  submitText: { color: '#fff', fontSize: 17, fontWeight: '900', letterSpacing: 0.5 },

  sentHead: { alignItems: 'center', gap: 8, paddingVertical: 16 },
  sentIcon: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
  sentTitle: { fontSize: 24, fontWeight: '800', color: C.navy, textAlign: 'center' },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  stepText: { fontSize: 16, fontWeight: '600', color: C.navy },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.navySoft, borderRadius: 14, padding: 14 },
  noticeText: { fontSize: 14, fontWeight: '600', color: C.navy },
  outlineBtn: { minHeight: 54, borderRadius: 16, borderWidth: 1.5, borderColor: C.navy, alignItems: 'center', justifyContent: 'center' },
  cancelBtn: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: C.red },
  outlineBtnText: { fontSize: 16, fontWeight: '700', color: C.navy },
});