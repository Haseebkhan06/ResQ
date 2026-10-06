import InfoContentScreen from '../../components/InfoContentScreen';

export default function SafetyGuide() {
  return (
    <InfoContentScreen
      title="Safety Guide"
      intro="Practical steps to stay safer before, during, and after an emergency."
      sections={[
        { icon: 'shield-checkmark-outline', heading: 'Before an Emergency', body: 'Keep your emergency contacts updated, ensure location sharing is on, and test your SOS button when you install the app.' },
        { icon: 'alert-circle-outline', heading: 'During an Emergency', body: 'Stay calm, use the SOS button to alert your contacts and nearby responders, and share your live location if safe to do so.' },
        { icon: 'people-outline', heading: 'After an Emergency', body: 'Confirm your safety with your emergency contacts, and report the incident through the app if further assistance is needed.' },
        { icon: 'bluetooth-outline', heading: 'When Offline', body: 'RESQ can connect to nearby devices via Bluetooth to relay your request even without internet access.' },
      ]}
    />
  );
}