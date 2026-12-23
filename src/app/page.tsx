import Link from "next/link";
import { Bell, HeartPulse, LineChart, MapPin, ShieldCheck, Thermometer } from "lucide-react";
import { Brand } from "@/components/brand";
import { Phone } from "@/components/landing/phone";
import { AlertsScreen, LiveScreen, ZoneScreen } from "@/components/landing/screens";

export default function Landing() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <header className="relative overflow-hidden bg-ink text-white">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <Brand light />
          <div className="flex items-center gap-6 text-sm">
            <a href="#how" className="hidden text-white/75 hover:text-white sm:inline">How it works</a>
            <a href="#team" className="hidden text-white/75 hover:text-white sm:inline">For care teams</a>
            <a href="#safety" className="hidden text-white/75 hover:text-white sm:inline">Safety</a>
            <Link href="/login" className="rounded-lg bg-white px-4 py-2 font-medium text-ink hover:bg-paper">Sign in</Link>
          </div>
        </nav>

        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-0 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
          <div className="pb-16 lg:pb-32">
            <h1 className="font-display text-5xl font-semibold leading-[1.02] sm:text-6xl">
              The garment that keeps the wearer warm and tells you how they are.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/75">
              B-ICT measures skin temperature in five zones, warms the ones that need it, and tracks heart rate.
              Care staff see every reading live, on any phone or computer.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/login" className="rounded-lg bg-white px-5 py-3 font-medium text-ink hover:bg-paper">Open the dashboard</Link>
              <a href="#how" className="rounded-lg px-5 py-3 font-medium text-white ring-1 ring-white/30 hover:ring-white">See how it works</a>
            </div>
          </div>

          <div className="relative flex h-[520px] justify-center lg:h-[600px]">
            <Phone className="phone-rise absolute left-[4%] top-16 hidden sm:block" style={{ "--r": "-6deg", animationDelay: ".15s" } as React.CSSProperties}>
              <AlertsScreen />
            </Phone>
            <Phone className="phone-rise absolute right-[6%] top-0 lg:right-[2%]" style={{ "--r": "4deg" } as React.CSSProperties}>
              <LiveScreen />
            </Phone>
          </div>
        </div>
        <div className="thermal h-2" aria-hidden />
      </header>

      {/* Thermal scale */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-end">
          <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">One colour scale for the whole body.</h2>
          <p className="max-w-xl text-lg leading-relaxed text-ink-soft">
            Each zone is coloured by its skin temperature, so the team can read the body map at a glance.
            Blue means a zone is too cold, teal means it is in range, and red means it is too warm.
          </p>
        </div>
        <div className="mt-12">
          <div className="thermal h-4 rounded-full" />
          <div className="relative mt-3 h-5 text-sm text-ink-soft tnum">
            {[34, 35.5, 36.5, 37.5, 39].map((t) => {
              const pos = ((t - 34) / 5) * 100;
              return (
                <span key={t} className="absolute whitespace-nowrap"
                  style={{ left: `${pos}%`, transform: pos === 0 ? "none" : pos === 100 ? "translateX(-100%)" : "translateX(-50%)" }}>
                  {t} °C
                </span>
              );
            })}
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Band c="bg-cold" t="Too cold" d="The garment starts heating that zone and raises an alert." />
            <Band c="bg-teal" t="In range" d="No action needed. The heater rests." />
            <Band c="bg-hot" t="Too warm" d="Heating stops and the team is alerted." />
          </div>
        </div>
      </section>

      {/* How it works: a real sequence */}
      <section id="how" className="bg-paper">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">How it works</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            <Step n={1} t="Put the garment on" d="Sensors in five zones rest against the skin: front and back of the trunk, arms, legs, and one more zone." />
            <Step n={2} t="It measures and warms" d="Every two seconds the module reads each zone and heart rate, and switches each zone's heater on or off." />
            <Step n={3} t="The team follows live" d="Readings reach the dashboard straight away. When a value crosses a limit, an alert appears for the team to acknowledge." />
          </ol>
        </div>
      </section>

      {/* For care teams */}
      <section id="team" className="mx-auto grid max-w-6xl items-center gap-16 px-6 py-24 lg:grid-cols-2">
        <div className="flex justify-center">
          <Phone style={{ transform: "rotate(-2deg)" }}><ZoneScreen /></Phone>
        </div>
        <div>
          <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">Built for the people on shift.</h2>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink-soft">
            Staff sign in from a phone, tablet or computer. Nothing to install.
          </p>
          <ul className="mt-10 space-y-6">
            <Feature icon={<Thermometer size={18} />} t="Every zone, every two seconds" d="Skin temperature, heater state and sensor contact for each zone." />
            <Feature icon={<HeartPulse size={18} />} t="Heart rate with signal quality" d="Readings are only shown when the signal is good enough to trust." />
            <Feature icon={<Bell size={18} />} t="Alerts the team can acknowledge" d="Everyone sees who is handling an alert, and when it cleared." />
            <Feature icon={<LineChart size={18} />} t="24 hours of history" d="Look back over 15 minutes, an hour, 6 hours or a full day." />
            <Feature icon={<MapPin size={18} />} t="Position when you need it" d="GPS location of the module, which you can turn off in settings." />
          </ul>
        </div>
      </section>

      {/* Safety */}
      <section id="safety" className="border-y border-line bg-paper">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-14 sm:flex-row sm:items-start">
          <ShieldCheck className="shrink-0 text-teal" size={28} />
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl font-semibold">A prototype, not yet a medical device</h2>
            <p className="mt-3 leading-relaxed text-ink-soft">
              The dashboard currently runs on simulated data. Alert limits for temperature and heart rate are placeholders,
              and health professionals must define and validate them before B-ICT is used with anyone.
            </p>
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <h2 className="mx-auto max-w-2xl font-display text-4xl font-semibold leading-tight">See the live dashboard with the demo account.</h2>
        <p className="mt-4 text-ink-soft">Sign in with staff@bict.local and the password bict1234.</p>
        <Link href="/login" className="mt-8 inline-block rounded-lg bg-ink px-6 py-3 font-medium text-white hover:bg-teal-deep">Open the dashboard</Link>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-ink-soft">
          <Brand />
          <p>© {new Date().getFullYear()} Sensia Labs. B-ICT heated monitoring garment.</p>
        </div>
      </footer>
    </div>
  );
}

function Band({ c, t, d }: { c: string; t: string; d: string }) {
  return (
    <div className="flex gap-3">
      <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-sm ${c}`} />
      <div><p className="font-medium">{t}</p><p className="text-sm text-ink-soft">{d}</p></div>
    </div>
  );
}

function Step({ n, t, d }: { n: number; t: string; d: string }) {
  return (
    <li>
      <span className="font-display text-5xl font-semibold text-teal/30 tnum">{n}</span>
      <h3 className="mt-2 font-display text-xl font-semibold">{t}</h3>
      <p className="mt-2 leading-relaxed text-ink-soft">{d}</p>
    </li>
  );
}

function Feature({ icon, t, d }: { icon: React.ReactNode; t: string; d: string }) {
  return (
    <li className="flex gap-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal/10 text-teal">{icon}</span>
      <div><p className="font-medium">{t}</p><p className="text-sm leading-relaxed text-ink-soft">{d}</p></div>
    </li>
  );
}
