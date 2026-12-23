import Link from "next/link";
import { Brand } from "@/components/brand";
import { Phone } from "@/components/landing/phone";
import { LiveScreen } from "@/components/landing/screens";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen bg-paper lg:grid-cols-2">
      <div className="flex flex-col justify-between p-6 sm:p-10">
        <Brand />
        <div className="mx-auto w-full max-w-sm py-12">
          <h1 className="font-display text-3xl font-semibold">Sign in</h1>
          <p className="mt-2 text-ink-soft">For care staff monitoring a bict garment.</p>
          <LoginForm />
          <p className="mt-6 rounded-lg border border-line bg-white px-4 py-3 text-sm text-ink-soft">
            Demo account: <span className="font-medium text-ink">staff@bict.local</span> with password <span className="font-medium text-ink">bict1234</span>
          </p>
        </div>
        <Link href="/" className="text-sm text-ink-soft hover:text-ink">Back to the bict website</Link>
      </div>
      <div className="relative hidden overflow-hidden bg-brand lg:block">
        <div className="thermal absolute inset-x-0 bottom-0 h-2" />
        <div className="flex h-full flex-col justify-between gap-10 p-12 text-white">
          <Phone className="mx-auto mt-6" style={{ transform: "rotate(3deg)" }}><LiveScreen /></Phone>
          <p className="max-w-md font-display text-4xl font-semibold leading-tight">Five zones. Every two seconds. One screen for the whole team.</p>
        </div>
      </div>
    </main>
  );
}
