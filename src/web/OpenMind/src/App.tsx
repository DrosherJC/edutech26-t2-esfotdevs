import OrbitalSphere from './presentation/components/OrbitalSphere';

export default function Home() {
  return (
    <main>
      <OrbitalSphere
        text="TUS IDEAS JUNTAS  •  "
        rows={13}
        speed={0.0005}
        frontColor="#38bdf8"
        backOpacity={0.2}
      />
    </main>
  );
}
