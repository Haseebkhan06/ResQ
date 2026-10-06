import InfoContentScreen from '../../components/InfoContentScreen';

export default function EmergencyInformation() {
  return (
    <InfoContentScreen
      title="Emergency Information"
      intro="How RESQ handles your request the moment you need help."
      sections={[
        { icon: 'flash-outline', heading: 'How SOS Works', body: 'Pressing SOS immediately sends your location and profile details to your emergency contacts and nearby verified rescuers, online or offline.' },
        { icon: 'navigate-outline', heading: 'Location Accuracy', body: 'RESQ uses GPS for the most accurate location, falling back to network-based location if GPS is weak.' },
        { icon: 'call-outline', heading: 'What Responders See', body: 'Responders see your name, emergency type, and last known location — never unrelated personal data.' },
      ]}
    />
  );
}