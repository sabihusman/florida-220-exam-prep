import { useState, type FormEvent } from "react";
import { useAuth } from "../services/auth";
import { Button, Card, FieldLabel } from "../components/ui";

export function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const ok = await login(username, password);
      if (!ok) {
        setError("Incorrect username or password.");
        setPassword("");
      }
    } catch {
      setError("Could not sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-sky-950";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900 dark:bg-slate-950 dark:text-white">
      <Card className="w-full max-w-sm p-6">
        <div className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
          Florida 2-20 Prep
        </div>
        <h1 className="mt-2 text-xl font-bold">Sign in</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          This study app is private. Enter your credentials to continue.
        </p>

        <form className="mt-5 space-y-4" onSubmit={onSubmit}>
          <div>
            <FieldLabel>Username</FieldLabel>
            <input
              className={`mt-1 ${inputClass}`}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              autoFocus
              required
            />
          </div>
          <div>
            <FieldLabel>Password</FieldLabel>
            <input
              type="password"
              className={`mt-1 ${inputClass}`}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error ? (
            <div className="rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200">
              {error}
            </div>
          ) : null}

          <Button type="submit" className="w-full" disabled={submitting || !username || !password}>
            {submitting ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
