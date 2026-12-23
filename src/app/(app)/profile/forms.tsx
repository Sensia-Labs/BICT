"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
import { changePassword, updateProfile, type FormState } from "@/app/actions";

const input = "mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 outline-none transition-colors focus:border-brand";

function Field({ label, name, type = "text", defaultValue, error, autoComplete, hint }: {
  label: string; name: string; type?: string; defaultValue?: string; error?: string; autoComplete?: string; hint?: string;
}) {
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <span className="relative block">
        <input name={name} type={isPw && show ? "text" : type} defaultValue={defaultValue} autoComplete={autoComplete} required
          aria-invalid={!!error} className={`${input} ${error ? "border-hot" : "border-line"} ${isPw ? "pr-10" : ""}`} />
        {isPw && (
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 mt-[3px] -translate-y-1/2 rounded p-1 text-ink-soft hover:text-ink">
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </span>
      {error ? <span className="mt-1 block text-sm text-hot">{error}</span> : hint && <span className="mt-1 block text-xs text-ink-soft">{hint}</span>}
    </label>
  );
}

function Status({ state }: { state: FormState }) {
  if (state?.ok) return <span role="status" className="inline-flex items-center gap-1.5 text-sm text-teal"><Check size={16} />{state.ok}</span>;
  if (state?.error) return <span role="alert" className="text-sm text-hot">{state.error}</span>;
  return null;
}

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(updateProfile, undefined);
  return (
    <form action={action} className="grid gap-5 sm:grid-cols-2">
      <Field label="Full name" name="name" defaultValue={name} autoComplete="name" error={state?.fieldErrors?.name} />
      <Field label="Email address" name="email" type="email" defaultValue={email} autoComplete="email" error={state?.fieldErrors?.email} />
      <div className="flex items-center gap-4 sm:col-span-2">
        <button disabled={pending} className="rounded-lg bg-brand px-4 py-2.5 font-medium text-white hover:bg-brand-deep disabled:opacity-60">
          {pending ? "Saving…" : "Save changes"}
        </button>
        <Status state={state} />
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.ok) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} action={action} className="grid max-w-xl gap-5">
      <Field label="Current password" name="current" type="password" autoComplete="current-password" error={state?.fieldErrors?.current} />
      <Field label="New password" name="next" type="password" autoComplete="new-password" error={state?.fieldErrors?.next} hint="At least 8 characters." />
      <Field label="Confirm new password" name="confirm" type="password" autoComplete="new-password" error={state?.fieldErrors?.confirm} />
      <div className="flex items-center gap-4">
        <button disabled={pending} className="rounded-lg bg-brand px-4 py-2.5 font-medium text-white hover:bg-brand-deep disabled:opacity-60">
          {pending ? "Changing…" : "Change password"}
        </button>
        <Status state={state} />
      </div>
    </form>
  );
}
