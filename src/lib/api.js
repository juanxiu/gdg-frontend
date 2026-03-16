const BASE_URL = 'https://api-190228148301.asia-northeast3.run.app';

export const safePathApi = {
    // 회원가입
    async signup(email, password, displayName) {
        const response = await fetch(`${BASE_URL}/api/account/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, displayName }),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = typeof errorData.detail === 'string'
                ? errorData.detail
                : (errorData.message || '회원가입에 실패했습니다.');
            throw new Error(errorMessage);
        }
        return await response.json();
    },

    // 로그인
    async login(email, password) {
        const response = await fetch(`${BASE_URL}/api/account/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = typeof errorData.detail === 'string'
                ? errorData.detail
                : (errorData.message || '로그인에 실패했습니다.');
            throw new Error(errorMessage);
        }
        return await response.json();
    },

    // 장소 자동완성
    async getAutocomplete(input, token) {
        try {
            const response = await fetch(`${BASE_URL}/api/search/autocomplete?input=${encodeURIComponent(input)}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            if (!response.ok) return { predictions: [] };
            return await response.json();
        } catch (error) {
            console.error('Autocomplete error:', error);
            return { predictions: [] };
        }
    },

    // 장소 상세 정보 조회 (좌표 추출용)
    async getPlaceDetails(placeId, token) {
        try {
            const response = await fetch(`${BASE_URL}/api/search/place-details?place_id=${encodeURIComponent(placeId)}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            if (!response.ok) throw new Error('장소 상세 정보를 가져오지 못했습니다.');
            return await response.json();
        } catch (error) {
            console.error('Place details error:', error);
            throw error;
        }
    },

    // 프로필 정보 조회
    async getProfile(profileId, token) {
        const response = await fetch(`${BASE_URL}/api/profile/${profileId}`, {
            headers: { 'Authorization': `Bearer ${token}` },
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || '프로필 조회에 실패했습니다.');
        }
        return await response.json();
    },

    // 프로필 생성
    async createProfile(profileData, token) {
        const response = await fetch(`${BASE_URL}/api/profile`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(profileData),
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || '프로필 생성에 실패했습니다.');
        }
        return await response.json();
    },

    // 안전 경로 탐색
    async findSafeRoute(origin, destination, profileId, token) {
        try {
            const response = await fetch(`${BASE_URL}/api/route/safe`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    origin,
                    destination,
                    profile_id: profileId,
                    options: {
                        travelMode: 'WALK',
                        avoidStairs: false,
                        preferParks: true
                    }
                }),
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                const detail = errorData.detail;
                let errorMessage = '경로 탐색에 실패했습니다.';

                if (typeof detail === 'string') {
                    errorMessage = detail;
                } else if (Array.isArray(detail)) {
                    // Pydantic validation errors
                    errorMessage = detail.map(d => `${d.loc.join('.')}: ${d.msg}`).join(', ');
                } else if (typeof detail === 'object' && detail !== null) {
                    errorMessage = JSON.stringify(detail);
                } else if (errorData.message) {
                    errorMessage = errorData.message;
                }

                throw new Error(errorMessage);
            }
            return await response.json();
        } catch (error) {
            console.error('Find safe route error:', error);
            throw error;
        }
    },

    // WebSocket 연결 (채팅 & 내비게이션)
    createNavigationSocket(token, onMessage, onError, onClose) {
        const wsBaseUrl = BASE_URL.replace('https://', 'wss://').replace('http://', 'ws://');
        const wsUrl = `${wsBaseUrl}/api/navigation/ws?token=${token}`;
        const socket = new WebSocket(wsUrl);

        socket.onopen = () => {
            console.log('WebSocket Connected');
        };

        socket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                onMessage(data);
            } catch (err) {
                console.error('WS Message Parse Error:', err);
            }
        };

        socket.onerror = (error) => {
            console.error('WebSocket Error:', error);
            if (onError) onError(error);
        };

        socket.onclose = () => {
            console.log('WebSocket Closed');
            if (onClose) onClose();
        };

        return socket;
    },

    // WebSocket 채팅 메시지 전송
    sendChat(socket, message) {
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ chat: message }));
        }
    },

    // WebSocket 위치 업데이트 전송
    sendLocation(socket, lat, lng, profileId = 'default_profile') {
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ location: { lat, lng }, profileId }));
        }
    }
};
