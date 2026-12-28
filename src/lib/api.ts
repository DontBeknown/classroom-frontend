import { useEffect, useState } from "react";
import { BACKEND_BASE_URL } from "@/constants";

export async function api<T>(path: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${BACKEND_BASE_URL.replace(/\/$/, "")}/${path}`, {
        credentials: "include",
        ...options,
        headers: { ...(options?.body ? { "Content-Type": "application/json" } : {}), ...options?.headers },
    });
    if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.message || payload?.error || `Request failed (${response.status}).`);
    }
    return response.status === 204 ? undefined as T : response.json();
}

export function useRemote<T>(path: string | null) {
    const [version, setVersion] = useState(0);
    const [result, setResult] = useState<{ path: string; version: number; data?: T; error?: string }>();
    useEffect(() => {
        if (!path) return;
        const controller = new AbortController();
        api<T>(path, { signal: controller.signal }).then(
            data => { if (!controller.signal.aborted) setResult({ path, version, data }); },
            error => { if (!controller.signal.aborted) setResult({ path, version, error: error.message }); },
        );
        return () => controller.abort();
    }, [path, version]);
    const current = result?.path === path ? result : undefined;
    return { data: current?.data, error: current?.error, pending: !!path && current?.version !== version, reload: () => setVersion(value => value + 1) };
}

export function send<T = unknown>(path: string, method: "POST" | "PUT" | "DELETE", body?: object) {
    return api<T>(path, { method, body: body ? JSON.stringify(body) : undefined });
}
