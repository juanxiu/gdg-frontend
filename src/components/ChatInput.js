import { Send, MapPin, MessageCircle } from 'lucide-react';

export default function ChatInput({ value, onChange, onSend, disabled, isNavigating }) {
    const handleSubmit = (e) => {
        e.preventDefault();
        if (value.trim() && !disabled) {
            onSend();
        }
    };

    return (
        <div className="chat-input-area">
            <form onSubmit={handleSubmit} className="input-wrapper">
                {isNavigating
                    ? <MessageCircle size={20} className="text-muted" style={{ minWidth: '20px' }} />
                    : <MapPin size={20} className="text-muted" style={{ minWidth: '20px' }} />
                }
                <input
                    id="chat-input"
                    type="text"
                    className="chat-input"
                    placeholder={isNavigating ? "무엇이든 질문해보세요 (예: 지금 외출해도 괜찮아?)" : "목적지를 입력하세요 (예: 서울역, 강남역...)"}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    disabled={disabled}
                />
                <button
                    id="send-button"
                    type="submit"
                    style={{
                        background: 'var(--primary)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        padding: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: disabled ? 'not-allowed' : 'pointer',
                        opacity: disabled ? 0.6 : 1
                    }}
                    disabled={disabled}
                >
                    <Send size={18} />
                </button>
            </form>
            <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
                SafePath는 기온, 그늘, 미세먼지를 고려하여 가장 안전한 경로를 찾아드립니다.
            </p>
        </div>
    );
}
