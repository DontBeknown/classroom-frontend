import { useState } from "react";
import { ArrowRight, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { send } from "@/lib/api";

export function SignIn({ onSuccess }: { onSuccess: () => void }) {
    const [signup, setSignup] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    return <main className="login-page">
        <div className="login-panel">
            <div className="mb-4 flex items-center gap-2 font-semibold"><GraduationCap size={22} className="text-primary" />Classroom</div>
            <h1>{signup ? "Create a student account" : "Sign in to Classroom"}</h1>
            <p>{signup ? "Use your account to join a class with an invite code." : "Access your classroom workspace."}</p>
            <form className="form-stack" onSubmit={async event => {
                event.preventDefault();
                const body = Object.fromEntries(new FormData(event.currentTarget));
                setBusy(true);
                setError("");
                try {
                    await send(signup ? "auth/sign-up/email" : "auth/sign-in/email", "POST", body);
                    onSuccess();
                } catch (error) {
                    setError((error as Error).message);
                } finally {
                    setBusy(false);
                }
            }}>
                {signup && <label>Name<Input autoComplete="name" name="name" required maxLength={255} /></label>}
                <label>Email<Input autoComplete="email" name="email" type="email" required /></label>
                <label>Password<Input autoComplete={signup ? "new-password" : "current-password"} name="password" type="password" required minLength={signup ? 8 : undefined} maxLength={128} /></label>
                {error && <p role="alert" className="notice error">{error}</p>}
                <Button type="submit" disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Sign in"}<ArrowRight size={16} /></Button>
            </form>
            <button className="text-link" type="button" onClick={() => { setSignup(!signup); setError(""); }}>
                {signup ? "Back to sign in" : "Create a student account"}
            </button>
        </div>
    </main>;
}
