import InfoContentScreen from '../../components/InfoContentScreen';

export default function AboutResQ() {
  return (
    <InfoContentScreen
      title="About RESQ"
      intro="RESQ closes the gap between the moment someone needs help and the moment help arrives — online or off."
      sections={[
        { icon: 'flag-outline', heading: 'Our Mission', body: 'Make emergency assistance faster and more reliable, even with poor connectivity, by connecting victims, rescuers, and communities in real time.' },
        { icon: 'git-branch-outline', heading: 'How It Works', body: 'RESQ pairs GPS, Bluetooth mesh connectivity, and a verified rescuer network so requests reach help through multiple paths at once.' },
        { icon: 'information-circle-outline', heading: 'App Version', body: 'RESQ v1.0.0 — Victim App' },
      ]}
    />
  );
}