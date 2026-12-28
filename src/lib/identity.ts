import { createContext, useContext } from "react";

export type Role = "admin" | "teacher" | "student";
export type Identity = { id: string; name: string; email: string; role: Role };
export const IdentityContext = createContext<Identity | null>(null);
export function useIdentity() {
    const identity = useContext(IdentityContext);
    if (!identity) throw new Error("A classroom session is required.");
    return identity;
}
