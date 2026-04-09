const BASE_URL = import.meta.env.VITE_REST_API_ENDPOINT ?? '';

class ApiError extends Error {
    constructor(public status: number, public code: string, message: string) {
        super(message);
        this.name = 'ApiError';
    }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };

    // Token injection — stored in memory by AuthContext
    const token = sessionStorage.getItem('munkey-access-token');
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        credentials: 'include', // send httpOnly refresh cookie
    });

    if (res.status === 401) {
        // Don't redirect if we're already on an auth page (login/register)
        const onAuthPage = ['/login', '/register', '/join'].some((p) => window.location.pathname.startsWith(p));
        if (!onAuthPage) {
            window.location.href = '/login';
        }
        const err = await res.json().catch(() => ({ error: { code: 'UNAUTHORIZED', message: 'Session expired' } }));
        throw new ApiError(401, err.error?.code ?? 'UNAUTHORIZED', err.error?.message ?? 'Invalid credentials');
    }

    if (res.status === 429) {
        // Retry with exponential backoff
        await new Promise((r) => setTimeout(r, 2000));
        return request<T>(method, path, body);
    }

    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: { code: 'UNKNOWN', message: res.statusText } }));
        throw new ApiError(res.status, err.error?.code ?? 'UNKNOWN', err.error?.message ?? res.statusText);
    }

    return res.json() as Promise<T>;
}

export const apiClient = {
    get: <T>(path: string) => request<T>('GET', path),
    post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
    put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
    delete: (path: string) => request<void>('DELETE', path),
};
