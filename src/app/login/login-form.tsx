"use client";

import { useActionState } from "react";
import { login } from "../actions";

const field = "mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 outline-none transition-colors focus:border-brand";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="mt-8 space-y-5">
      <label className="block">
        <span className="text-sm font-medium">Email</span>
        <input name="email" type="email" autoComplete="email" required defaultValue="staff@bict.local" className={field} />
      </label>
      <label className="block">
        <span className="text-sm font-medium">Password</span>
        <input name="password" type="password" autoComplete="current-password" required className={field} />
      </label>
      {state?.error && <p role="alert" className="text-sm text-hot">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-lg bg-brand py-3 font-medium text-white transition-colors hover:bg-brand-deep disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
