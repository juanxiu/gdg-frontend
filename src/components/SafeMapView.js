'use client';

import React, { useMemo, useState, useCallback } from 'react';
import { GoogleMap, Polyline, Marker, useJsApiLoader } from '@react-google-maps/api';

const containerStyle = {
    width: '100%',
    height: '350px',
    borderRadius: '16px',
    overflow: 'hidden',
    marginTop: '12px',
    boxShadow: 'var(--shadow-md)',
    border: '1px solid var(--border)'
};

const defaultCenter = {
    lat: 37.5665,
    lng: 126.9780
};

// Polyline Decoder
const decodePolyline = (encoded) => {
    if (!encoded) return [];
    let points = [];
    let index = 0, len = encoded.length;
    let lat = 0, lng = 0;

    while (index < len) {
        let b, shift = 0, result = 0;
        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);
        let dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
        lat += dlat;

        shift = 0;
        result = 0;
        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);
        let dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
        lng += dlng;

        points.push({ lat: lat / 1E5, lng: lng / 1E5 });
    }
    return points;
};

export default function SafeMapView({ routeData }) {
    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
    });

    const [map, setMap] = useState(null);

    const path = useMemo(() => {
        if (!routeData || !routeData.polyline) return [];
        return decodePolyline(routeData.polyline);
    }, [routeData]);

    const center = useMemo(() => {
        if (path.length === 0) return defaultCenter;
        return path[0];
    }, [path]);

    const onUnmount = useCallback(function callback(map) {
        setMap(null);
    }, []);

    const onLoad = useCallback(function callback(map) {
        if (path.length > 0) {
            const bounds = new window.google.maps.LatLngBounds();
            path.forEach(p => bounds.extend(p));
            map.fitBounds(bounds);
        }
        setMap(map);
    }, [path]);

    // 위험도에 따라 다른 색상으로 세그먼트를 그릴 수도 있지만, 
    // 일단은 전체 경로를 하나의 선으로 그린 후 세그먼트 정보를 활용해 하이라이트 가능
    const polylineOptions = {
        strokeColor: '#4CAF50',
        strokeOpacity: 0.8,
        strokeWeight: 6,
    };

    if (!isLoaded) return <div style={{ height: '350px', background: 'var(--card-bg)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>지도를 불러오는 중...</div>;

    return (
        <GoogleMap
            mapContainerStyle={containerStyle}
            center={center}
            zoom={14}
            onLoad={onLoad}
            onUnmount={onUnmount}
            options={{
                disableDefaultUI: true,
                zoomControl: true,
                styles: [
                    {
                        "featureType": "all",
                        "elementType": "labels.text.fill",
                        "stylers": [{ "color": "#7c93a3" }, { "lightness": "-10" }]
                    },
                    {
                        "featureType": "administrative.country",
                        "elementType": "geometry",
                        "stylers": [{ "visibility": "on" }]
                    },
                    {
                        "featureType": "landscape",
                        "elementType": "geometry",
                        "stylers": [{ "color": "#2c3e50" }]
                    },
                    {
                        "featureType": "poi",
                        "elementType": "geometry",
                        "stylers": [{ "color": "#34495e" }]
                    },
                    {
                        "featureType": "road",
                        "elementType": "geometry",
                        "stylers": [{ "color": "#2c3e50" }, { "weight": "1" }]
                    },
                    {
                        "featureType": "water",
                        "elementType": "geometry",
                        "stylers": [{ "color": "#1f2c39" }]
                    }
                ]
            }}
        >
            <Polyline
                path={path}
                options={polylineOptions}
            />

            {/* 출발지 마커 */}
            {path.length > 0 && (
                <Marker
                    position={path[0]}
                    label="S"
                />
            )}

            {/* 도착지 마커 */}
            {path.length > 0 && (
                <Marker
                    position={path[path.length - 1]}
                    label="E"
                />
            )}

            {/* 실시간 위험 코멘트 하이라이트 (데이터가 있으면 추가 확대) */}
            {routeData.segments && routeData.segments.map((seg, idx) => {
                if (seg.riskScore > 60) {
                    const segPath = decodePolyline(seg.polyline || ""); // 세그먼트도 폴리라인이 있다면
                    if (segPath.length > 0) {
                        return (
                            <Polyline
                                key={idx}
                                path={segPath}
                                options={{ strokeColor: '#F44336', strokeWeight: 8, strokeOpacity: 1.0 }}
                            />
                        );
                    }
                }
                return null;
            })}
        </GoogleMap>
    );
}
