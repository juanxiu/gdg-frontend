'use client';

import { User, Bot } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import SafeMapView from './SafeMapView';

export default function MessageBubble({ message }) {
    const isUser = message.role === 'user';

    // 경로 데이터가 포함되어 있는지 확인 (SafePathResult 또는 관련 구조)
    const hasRouteData = message.data && (message.data.polyline || (Array.isArray(message.data.paths) && message.data.paths.length > 0));
    const mainRoute = hasRouteData ? (message.data.polyline ? message.data : message.data.paths[0]) : null;

    return (
        <div className={`message ${isUser ? 'user' : 'bot'}`}>
            <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: isUser ? 'var(--primary-light)' : 'var(--card-bg)',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
            }}>
                {isUser ? <User size={20} color="white" /> : <Bot size={20} color="var(--primary)" />}
            </div>

            <div className="bubble">
                {isUser ? (
                    message.content
                ) : (
                    <div className="markdown-body">
                        <ReactMarkdown
                            components={{
                                h1: ({ children }) => <h1 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.5rem', marginTop: '0.75rem', color: 'var(--text)' }}>{children}</h1>,
                                h2: ({ children }) => <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem', marginTop: '0.75rem', color: 'var(--text)' }}>{children}</h2>,
                                h3: ({ children }) => <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.4rem', marginTop: '0.6rem', color: 'var(--primary)' }}>{children}</h3>,
                                p: ({ children }) => <p style={{ marginBottom: '0.5rem', lineHeight: '1.6' }}>{children}</p>,
                                strong: ({ children }) => <strong style={{ fontWeight: 600, color: 'var(--text)' }}>{children}</strong>,
                                em: ({ children }) => <em style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>{children}</em>,
                                ul: ({ children }) => <ul style={{ paddingLeft: '1.2rem', marginBottom: '0.5rem' }}>{children}</ul>,
                                ol: ({ children }) => <ol style={{ paddingLeft: '1.2rem', marginBottom: '0.5rem' }}>{children}</ol>,
                                li: ({ children }) => <li style={{ marginBottom: '0.3rem', lineHeight: '1.5' }}>{children}</li>,
                                code: ({ inline, children }) => inline
                                    ? <code style={{ background: 'rgba(255,255,255,0.1)', padding: '0.15rem 0.35rem', borderRadius: '4px', fontSize: '0.85em', fontFamily: 'monospace' }}>{children}</code>
                                    : <pre style={{ background: 'rgba(0,0,0,0.3)', padding: '0.75rem', borderRadius: '8px', overflowX: 'auto', fontSize: '0.85em', marginBottom: '0.5rem' }}><code style={{ fontFamily: 'monospace' }}>{children}</code></pre>,
                                hr: () => <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '0.75rem 0' }} />,
                                blockquote: ({ children }) => <blockquote style={{ borderLeft: '3px solid var(--primary)', paddingLeft: '0.75rem', margin: '0.5rem 0', color: 'var(--text-muted)' }}>{children}</blockquote>,
                                table: ({ children }) => <div style={{ overflowX: 'auto', marginBottom: '0.5rem' }}><table style={{ borderCollapse: 'collapse', width: '100%', fontSize: '0.9rem' }}>{children}</table></div>,
                                th: ({ children }) => <th style={{ border: '1px solid var(--border)', padding: '0.4rem 0.6rem', background: 'rgba(255,255,255,0.05)', fontWeight: 600, textAlign: 'left' }}>{children}</th>,
                                td: ({ children }) => <td style={{ border: '1px solid var(--border)', padding: '0.4rem 0.6rem' }}>{children}</td>,
                            }}
                        >
                            {message.content}
                        </ReactMarkdown>
                    </div>
                )}
                {/* 지도 뷰 표시 */}
                {mainRoute && (
                    <SafeMapView routeData={mainRoute} />
                )}
                {message.component && (
                    <div style={{ marginTop: '0.5rem' }}>
                        {message.component}
                    </div>
                )}
            </div>
        </div>
    );
}
