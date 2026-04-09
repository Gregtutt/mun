import { createContext, useContext, useRef, useState, useCallback, useEffect, useMemo, type ReactNode } from 'react';

type ConnectionStatus = 'connected' | 'reconnecting' | 'disconnected';
type Transport = 'websocket' | 'sse' | 'polling';
type Handler = (payload: unknown) => void;

interface RealTimeContextValue {
    connectionStatus: ConnectionStatus;
    transport: Transport;
    send: (event: string, payload: unknown) => void;
    subscribe: (event: string, handler: Handler) => () => void;
}

const RealTimeCtx = createContext<RealTimeContextValue | null>(null);

export function RealTimeProvider({ committeeId, children }: { committeeId: string; children: ReactNode }) {
    const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
    const [transport, setTransport] = useState<Transport>('websocket');
    const wsRef = useRef<WebSocket | null>(null);
    const listenersRef = useRef<Map<string, Set<Handler>>>(new Map());

    const connect = useCallback(() => {
        const wsEndpoint = import.meta.env.VITE_WEBSOCKET_API_ENDPOINT;
        if (!wsEndpoint) {
            console.warn('[RealTime] No VITE_WEBSOCKET_API_ENDPOINT set — WebSocket disabled');
            setConnectionStatus('disconnected');
            return;
        }
        const wsUrl = `${wsEndpoint}?committeeId=${committeeId}`;
        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
            setConnectionStatus('connected');
            setTransport('websocket');
        };

        ws.onmessage = (msg) => {
            try {
                const data = JSON.parse(msg.data);
                const handlers = listenersRef.current.get(data.event);
                handlers?.forEach((h) => h(data.payload));
            } catch { /* ignore malformed messages */ }
        };

        ws.onclose = () => {
            setConnectionStatus('reconnecting');
            setTimeout(connect, 3000);
        };

        ws.onerror = () => ws.close();
        wsRef.current = ws;
    }, [committeeId]);

    useEffect(() => {
        connect();
        return () => wsRef.current?.close();
    }, [connect]);

    const send = useCallback((event: string, payload: unknown) => {
        wsRef.current?.send(JSON.stringify({ action: event, payload }));
    }, []);

    const subscribe = useCallback((event: string, handler: Handler) => {
        if (!listenersRef.current.has(event)) {
            listenersRef.current.set(event, new Set());
        }
        listenersRef.current.get(event)!.add(handler);
        return () => { listenersRef.current.get(event)?.delete(handler); };
    }, []);

    const value = useMemo(
        () => ({ connectionStatus, transport, send, subscribe }),
        [connectionStatus, transport, send, subscribe],
    );

    return <RealTimeCtx.Provider value={value}>{children}</RealTimeCtx.Provider>;
}

export function useRealTime() {
    const ctx = useContext(RealTimeCtx);
    if (!ctx) throw new Error('useRealTime must be used within RealTimeProvider');
    return ctx;
}
