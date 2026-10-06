import InfoContentScreen from '../../components/InfoContentScreen';

export default function DataPrivacy() {
  return (
    <InfoContentScreen
      title="Data & Privacy"
      intro="What we collect, why, and how it's protected."
      sections={[
        { icon: 'location-outline', heading: 'Location Data', body: 'Shared only during an active emergency or while Location Sharing is enabled. Never sold or used for advertising.' },
        { icon: 'lock-closed-outline', heading: 'Data Storage', body: 'Emergency and profile data is stored securely, with offline data kept on-device until it can sync.' },
        { icon: 'people-outline', heading: 'Who Can See Your Data', body: 'Only your designated emergency contacts and verified rescuers involved in your request.' },
      ]}
    />
  );
}