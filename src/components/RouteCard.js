import { Navigation, Clock, ShieldCheck, AlertCircle, Play } from 'lucide-react';

export default function RouteCard({ route, onStartNavigation }) {
    if (!route) return null;
    const { totalDistance, totalDuration, healthRiskScore, summary } = route;

    const getRiskClass = (score) => {
        if (score < 40) return 'risk-safe';
        if (score < 70) return 'risk-caution';
        return 'risk-danger';
    };

    const formattedDistance = (totalDistance / 1000).toFixed(1) + 'km';
    const formattedDuration = Math.ceil(totalDuration / 60) + '분';

    return (
        <div className="route-card">
            <div className={`risk-tag ${getRiskClass(healthRiskScore)}`}>
                {healthRiskScore < 40 ? <ShieldCheck size={14} style={{ marginRight: '4px' }} /> : <AlertCircle size={14} style={{ marginRight: '4px' }} />}
                건강 위험 점수: {healthRiskScore}
            </div>

            <h3 style={{ marginBottom: '0.5rem', fontSize: '1.1rem' }}>최적 경로 발견!</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>{summary}</p>

            <div style={{ display: 'flex', gap: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <Navigation size={18} className="text-muted" />
                    <span style={{ fontWeight: '600' }}>{formattedDistance}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <Clock size={18} className="text-muted" />
                    <span style={{ fontWeight: '600' }}>{formattedDuration}</span>
                </div>
            </div>

            <button
                className="action-button"
                onClick={() => onStartNavigation && onStartNavigation(route)}
                style={{
                    width: '100%',
                    padding: '1rem',
                    marginTop: '1.25rem',
                    borderRadius: '12px',
                    border: 'none',
                    backgroundColor: 'var(--primary)',
                    color: 'white',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    transition: 'transform 0.2s ease'
                }}
            >
                <Play size={18} />
                안내 시작하기
            </button>
        </div>
    );
}
