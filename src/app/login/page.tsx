import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-lg font-bold text-white">B</div>
          <h1 className="text-2xl font-semibold">B-ICT Monitor</h1>
          <p className="mt-1 text-sm text-slate-500">Staff sign-in</p>
        </div>
        <LoginForm />
        <p className="mt-6 text-center text-xs text-slate-400">Demo account: staff@bict.local / bict1234</p>
      </div>
    </main>
  );
}
