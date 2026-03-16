import { MapPin } from 'lucide-react';

export default function SelectionGrid({ items, onSelect }) {
    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '0.75rem',
            marginTop: '1rem',
            width: '100%',
            maxWidth: '400px'
        }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                정확한 장소를 선택해주세요:
            </p>
            {items.map((item) => (
                <button
                    key={item.place_id}
                    onClick={() => onSelect(item)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.75rem 1rem',
                        background: 'var(--card-bg)',
                        border: '1px solid var(--border)',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'all 0.2s ease',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = 'var(--primary)';
                        e.currentTarget.style.backgroundColor = 'rgba(46, 125, 50, 0.05)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'var(--border)';
                        e.currentTarget.style.backgroundColor = 'var(--card-bg)';
                    }}
                >
                    <div style={{
                        background: 'rgba(46, 125, 50, 0.1)',
                        padding: '6px',
                        borderRadius: '8px',
                        color: 'var(--primary)'
                    }}>
                        <MapPin size={16} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: '600' }}>{item.main_text}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.secondary_text}</div>
                    </div>
                </button>
            ))}
        </div>
    );
}
