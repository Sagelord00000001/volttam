import PropertyForm from '../_form';

export default function NewPropertyPage() {
  return (
    <div className="admin-page">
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
