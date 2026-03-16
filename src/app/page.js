'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import ChatInput from '@/components/ChatInput';
import MessageBubble from '@/components/MessageBubble';
import LoginOverlay from '@/components/LoginOverlay';
import { safePathApi } from '@/lib/api';

const WS_RECONNECT_DELAY = 3000;

export default function Home() {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      content: '안녕하세요! SafePath AI 어시스턴트입니다. 🌿\n경로 탐색, 대기질 안내, 건강 조언 등 무엇이든 질문해보세요!'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [token, setToken] = useState(null);
  const [isSocketOpen, setIsSocketOpen] = useState(false);
  const socketRef = useRef(null);
  const scrollRef = useRef(null);

  // 자동 스크롤
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // 언마운트 시 소켓 닫기
  useEffect(() => {
    return () => {
      if (socketRef.current) socketRef.current.close();
    };
  }, []);

  // 토큰이 생기면 자동으로 소켓 연결
  useEffect(() => {
    if (!token) return;
    connectSocket(token);
  }, [token]);

  const connectSocket = useCallback((authToken) => {
    if (socketRef.current) {
      socketRef.current.close();
    }

    const socket = safePathApi.createNavigationSocket(
      authToken,
      (data) => {
        // 서버 응답 타입별 처리
        if (data.type === 'CHAT_RESPONSE') {
          setMessages(prev => [...prev, {
            role: 'bot',
            content: data.message || '응답을 받았습니다.',
            data: data.data // 경로 정보 등 추가 데이터 저장
          }]);
          setIsLoading(false);
        } else if (data.type === 'SYSTEM_ALERT') {
          const icon = data.severity === 'DANGER' ? '🚨' : data.severity === 'WARNING' ? '⚠️' : '📢';
          setMessages(prev => [...prev, {
            role: 'bot',
            content: `${icon} ${data.message || JSON.stringify(data)}`
          }]);
          setIsLoading(false);
        } else if (data.message) {
          // 알 수 없는 타입이어도 메시지가 있으면 그냥 표시
          setMessages(prev => [...prev, { role: 'bot', content: data.message }]);
          setIsLoading(false);
        }
      },
      (err) => {
        console.error('WebSocket error:', err);
        setIsSocketOpen(false);
        setIsLoading(false);
        setMessages(prev => [...prev, {
          role: 'bot',
          content: '🔌 연결이 끊겼습니다. 새로고침 후 다시 시도해주세요.'
        }]);
      },
      () => {
        // onClose
        setIsSocketOpen(false);
        setIsLoading(false);
      }
    );

    socket.onopen = () => {
      console.log('WebSocket Connected');
      setIsSocketOpen(true);
    };

    socketRef.current = socket;
  }, []);

  // 로그인 성공 핸들러
  const handleLoginSuccess = (authToken) => {
    setToken(authToken);
    setMessages(prev => [...prev, {
      role: 'bot',
      content: '✅ 로그인 완료! 이제 자유롭게 질문해보세요.\n예: "강남역 근처 미세먼지 어때?" / "지금 외출해도 괜찮아?" / "서울역에서 광화문까지 경로 알려줘"'
    }]);
  };

  const handleLogout = () => {
    if (socketRef.current) socketRef.current.close();
    localStorage.removeItem('safepath_token');
    localStorage.removeItem('safepath_user');
    setToken(null);
    setIsSocketOpen(false);
    setMessages([{
      role: 'bot',
      content: '로그아웃되었습니다. SafePath를 이용하시려면 다시 로그인해주세요.'
    }]);
  };

  const handleSend = () => {
    if (!input.trim() || !token || isLoading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    // 소켓이 열려있으면 채팅 전송
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      safePathApi.sendChat(socketRef.current, currentInput);
    } else {
      // 소켓이 아직 연결 중이거나 끊긴 경우 재연결 시도
      setMessages(prev => [...prev, {
        role: 'bot',
        content: '🔄 연결 중입니다. 잠시 후 다시 시도해주세요.'
      }]);
      setIsLoading(false);
      connectSocket(token);
    }
  };

  // 초기 토큰 확인 (자동 로그인)
  useEffect(() => {
    const savedToken = localStorage.getItem('safepath_token');
    if (savedToken) {
      setToken(savedToken);
      setMessages(prev => [...prev, {
        role: 'bot',
        content: '✅ 자동 로그인 완료! 무엇이든 질문해보세요.'
      }]);
    }
  }, []);

  if (!token) {
    return <LoginOverlay onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <>
      <div id="chat-history" className="chat-history" ref={scrollRef} style={{ scrollBehavior: 'smooth' }}>
        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}
        {isLoading && (
          <div className="message bot">
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'var(--card-bg)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '1rem'
            }}>
              <div className="loading-dots">
                <span style={{ width: '4px', height: '4px', background: 'var(--primary)', borderRadius: '50%', display: 'inline-block', margin: '0 1px' }}></span>
                <span style={{ width: '4px', height: '4px', background: 'var(--primary)', borderRadius: '50%', display: 'inline-block', margin: '0 1px' }}></span>
                <span style={{ width: '4px', height: '4px', background: 'var(--primary)', borderRadius: '50%', display: 'inline-block', margin: '0 1px' }}></span>
              </div>
            </div>
            <div className="bubble" style={{ background: 'transparent', border: 'none', boxShadow: 'none', paddingLeft: 0, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              AI가 답변을 준비하고 있습니다...
            </div>
          </div>
        )}
      </div>

      <ChatInput
        value={input}
        onChange={setInput}
        onSend={handleSend}
        disabled={isLoading}
        isNavigating={true}
      />

      {/* 연결 상태 표시 */}
      <div style={{
        position: 'fixed',
        top: '1rem',
        left: '1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '0.75rem',
        color: isSocketOpen ? '#4caf50' : '#9e9e9e',
        zIndex: 1000
      }}>
        <span style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: isSocketOpen ? '#4caf50' : '#9e9e9e',
          display: 'inline-block',
          boxShadow: isSocketOpen ? '0 0 6px #4caf50' : 'none',
          transition: 'all 0.3s'
        }} />
        {isSocketOpen ? 'AI 연결됨' : '연결 중...'}
      </div>

      <button
        onClick={handleLogout}
        style={{
          position: 'fixed',
          top: '1rem',
          right: '1rem',
          padding: '0.5rem 1rem',
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          border: '1px solid var(--border)',
          borderRadius: '8px',
          color: 'var(--text-muted)',
          fontSize: '0.8rem',
          cursor: 'pointer',
          zIndex: 1000,
          transition: 'all 0.2s'
        }}
        onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
        onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
      >
        로그아웃
      </button>

      <style jsx global>{`
        .loading-dots span {
          animation: blink 1.4s infinite both;
        }
        .loading-dots span:nth-child(2) { animation-delay: 0.2s; }
        .loading-dots span:nth-child(3) { animation-delay: 0.4s; }
        @keyframes blink {
          0% { opacity: 0.2; }
          20% { opacity: 1; }
          100% { opacity: 0.2; }
        }
      `}</style>
    </>
  );
}
