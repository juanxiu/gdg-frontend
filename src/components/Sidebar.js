'use client';

import { useState, useEffect } from 'react';

export default function Sidebar() {
    const [userName, setUserName] = useState('사용자');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedUser = localStorage.getItem('safepath_user');
            if (savedUser) {
                try {
                    const user = JSON.parse(savedUser);
                    if (user.displayName || user.email) {
                        setUserName(user.displayName || user.email.split('@')[0]);
                    }
                } catch (e) {
                    console.error("Failed to parse user data", e);
                }
            }
        }
    }, []);

    return (
        <aside className="sidebar glass">
            <div style={{ paddingBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '0.5rem' }}>🌿 SafePath</h1>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>기후 취약 계층을 위한 안심 경로</p>
            </div>

            <nav style={{ flexGrow: 1 }}>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <li style={{ padding: '0.75rem 1rem', background: 'rgba(46, 125, 50, 0.1)', borderRadius: '8px', color: 'var(--primary)', fontWeight: '500' }}>
                        AI 경로 안내
                    </li>
                    <li style={{ padding: '0.75rem 1rem', borderRadius: '8px', color: 'var(--text-muted)', cursor: 'pointer' }}>
                        내 건강 정보
                    </li>
                    <li style={{ padding: '0.75rem 1rem', borderRadius: '8px', color: 'var(--text-muted)', cursor: 'pointer' }}>
                        최근 기록
                    </li>
                </ul>
            </nav>

            <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(45deg, var(--primary), var(--secondary))' }}></div>
                    <div style={{ fontSize: '0.9rem' }}>
                        <div style={{ fontWeight: '600' }}>{userName} 님</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>보통 걸음</div>
                    </div>
                </div>
            </div>
        </aside>
    );
}
