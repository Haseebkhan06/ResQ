import InfoContentScreen from '../../components/InfoContentScreen';

export default function HelpSupport() {
  return (
    <InfoContentScreen
      title="Help & Support"
      intro="Common questions and ways to reach us."
      sections={[
        { icon: 'help-circle-outline', heading: 'App not sending SOS?', body: 'Check Location Sharing and Notifications are enabled, and location permission is granted in your phone settings.' },
        { icon: 'cloud-offline-outline', heading: 'Using RESQ without internet', body: 'Enable Offline Mode — nearby RESQ devices relay your request via Bluetooth, syncing automatically once back online.' },
        { icon: 'mail-outline', heading: 'Contact Support', body: 'Reach our team at support@resq.app — we typically respond within 24 hours.' },
      ]}
    />
  );
}