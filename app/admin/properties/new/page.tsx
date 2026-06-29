import PropertyForm from '../_form';

export default function NewPropertyPage() {
  return (
    <div style={{ padding: '32px 40px' }}>
      <h1
        style={{
          font: '700 24px var(--font-jakarta)',
          color: '#15241c',
          marginTop: 0,
          marginBottom: 24,
        }}
      >
        Add Property
      </h1>
      <PropertyForm />
    </div>
  );
}
