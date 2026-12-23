import Link from "next/link";
import { ArrowUpRight, Bell, Check, Flame, HeartPulse, Laptop, MapPin, ShieldCheck, Smartphone } from "lucide-react";
import { Brand } from "@/components/brand";
import { BodyPhotoMap } from "@/components/body-photo-map";
import { Chip, Phone } from "@/components/landing/phone";
import { AlertsScreen, LiveScreen, SAMPLE, ZoneScreen } from "@/components/landing/screens";

const beats = [142, 145, 149, 144, 141, 147, 152, 148, 144, 143, 147, 151, 146, 143, 146, 149, 145, 142, 146, 150];
const wave = (w: number, h: number) =>
  beats.map((b, i) => `${(i / (beats.length - 1)) * w},${h - ((b - 136) / 20) * h}`).join(" ");

export default function Landing() {
  return (
    <div className="overflow-x-clip bg-white">
      {/* Floating pill navigation */}
      <div className="fixed inset-x-0 top-4 z-50 px-4">
        <nav className="mx-auto flex max-w-3xl items-center justify-between rounded-full border border-line bg-white/80 py-2 pl-5 pr-2 shadow-[0_10px_30px_-15px_rgba(12,26,58,.3)] backdrop-blur-md">
          <Brand />
          <div className="hidden items-center gap-7 text-sm text-ink-soft md:flex">
            <a href="#features" className="hover:text-ink">Features</a>
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href="#safety" className="hover:text-ink">Safety</a>
          </div>
          <Link href="/login" className="rounded-full bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-deep">Sign in</Link>
        </nav>
      </div>

      {/* Hero */}
      <header className="relative pt-36 text-center">
        <div className="dot-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]" aria-hidden />
        <div className="absolute left-1/2 top-[420px] h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,#1e56e033,#faf2da80_50%,transparent)] blur-2xl" aria-hidden />

        <div className="relative mx-auto max-w-4xl px-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-sm text-ink-soft">
            <span className="thermal h-2 w-6 rounded-full" />Smart heated garment with live monitoring
          </span>
          <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.02] sm:text-7xl">
            Warmth where it’s needed. Answers when it matters.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
            bict warms the body zone by zone and sends skin temperature, heart rate and alerts to your care team every two seconds.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/login" className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 font-medium text-white hover:bg-brand-deep">
              Open the live demo <ArrowUpRight size={18} />
            </Link>
            <a href="#features" className="rounded-full border border-line bg-white px-6 py-3.5 font-medium hover:border-ink">See what it does</a>
          </div>
        </div>

        {/* Phone stage */}
        <div className="relative mx-auto mt-16 h-[560px] max-w-5xl sm:h-[620px]">
          <div className="absolute left-1/2 top-20 hidden -translate-x-[135%] md:block">
            <Phone size="sm" finish="black" tab="alerts" className="phone-rise" style={{ "--r": "-8deg", animationDelay: ".2s" } as React.CSSProperties}><AlertsScreen /></Phone>
          </div>
          <div className="absolute left-1/2 top-20 hidden translate-x-[35%] md:block">
            <Phone size="sm" finish="black" className="phone-rise" style={{ "--r": "8deg", animationDelay: ".3s" } as React.CSSProperties}><ZoneScreen /></Phone>
          </div>
          <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2">
            <Phone className="phone-rise"><LiveScreen /></Phone>
          </div>

          <Chip className="float left-[2%] top-10 hidden w-48 lg:block">
            <p className="flex items-center gap-1.5 text-xs text-ink-soft"><HeartPulse size={14} className="text-hot" />Heart rate</p>
            <p className="font-display text-2xl font-semibold tnum">146 <span className="text-xs font-normal text-ink-soft">bpm</span></p>
            <svg viewBox="0 0 160 28" className="mt-1 h-7 w-full" aria-hidden><polyline points={wave(160, 28)} fill="none" stroke="#e5484d" strokeWidth="2" strokeLinejoin="round" /></svg>
          </Chip>
          <Chip className="float-late right-[2%] top-24 hidden w-52 lg:block">
            <p className="flex items-center gap-1.5 text-xs text-ink-soft"><Flame size={14} className="text-warm" />Z4 Lower limbs</p>
            <p className="mt-1 text-sm font-medium">Heating until 35.5 °C</p>
            <div className="thermal relative mt-2 h-1.5 rounded-full"><span className="absolute -top-1 left-[24%] h-3.5 w-1 rounded-full bg-ink ring-2 ring-white" /></div>
          </Chip>
          <Chip className="float right-[8%] bottom-28 hidden lg:flex lg:items-center lg:gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal text-white"><Check size={16} /></span>
            <span><span className="block text-sm font-medium">Alert acknowledged</span><span className="text-xs text-ink-soft">by Demo Staff, just now</span></span>
          </Chip>
        </div>
      </header>

      {/* Stats strip */}
      <section className="relative z-10 -mt-14 px-6">
        <dl className="mx-auto grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line shadow-[0_30px_60px_-30px_rgba(12,26,58,.25)] md:grid-cols-4">
          {[["5", "body zones measured and warmed"], ["2 s", "between readings"], ["24 h", "of history for every zone"], ["0", "apps to install"]].map(([v, l]) => (
            <div key={l} className="bg-white px-6 py-7">
              <dt className="sr-only">{l}</dt>
              <dd className="font-display text-4xl font-semibold tnum">{v}</dd>
              <dd className="mt-1 text-sm text-ink-soft">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Bento features */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-28">
        <div className="max-w-2xl">
          <h2 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">Everything the team needs, on one screen.</h2>
          <p className="mt-4 text-lg text-ink-soft">Read the whole body at a glance, then go as deep as you need.</p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-6">
          {/* Body map: large */}
          <article className="relative overflow-hidden rounded-[28px] bg-[#02050d] p-8 text-white md:col-span-3 md:row-span-2">
            <h3 className="font-display text-2xl font-semibold">A body map in colour</h3>
            <p className="mt-2 max-w-sm text-white/65">Each zone takes the colour of its skin temperature: blue too cold, green in range, red too warm.</p>
            <div className="mt-8 flex items-end justify-between gap-6">
              <BodyPhotoMap zones={SAMPLE} linked={false} callouts={false} controls={false} className="h-80" />
              <ul className="hidden space-y-3 pb-2 text-sm sm:block">
                {SAMPLE.map((z) => (
                  <li key={z.id} className="flex items-center justify-between gap-6 rounded-xl bg-white/[.06] px-3 py-2">
                    <span className="text-white/65">{z.name}</span>
                    <span className={`font-semibold tnum ${z.skinTempC! < 35.5 ? "text-cold" : "text-[#4ade9b]"}`}>{z.skinTempC!.toFixed(1)}°</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          {/* Heart rate: dark */}
          <article className="relative overflow-hidden rounded-[28px] bg-night p-8 text-white md:col-span-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-2xl font-semibold">Heart rate you can trust</h3>
                <p className="mt-2 max-w-xs text-white/65">Shown only when the signal is strong enough to read.</p>
              </div>
              <span className="rounded-full bg-white/10 px-3 py-1 text-sm">Good signal</span>
            </div>
            <div className="mt-6 flex items-end gap-6">
              <p className="font-display text-6xl font-semibold tnum">146<span className="ml-1 text-lg font-normal text-white/60">bpm</span></p>
              <svg viewBox="0 0 300 70" className="h-20 flex-1" aria-hidden>
                <defs><linearGradient id="hr" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e5484d" stopOpacity=".45" /><stop offset="1" stopColor="#e5484d" stopOpacity="0" /></linearGradient></defs>
                <polygon points={`0,70 ${wave(300, 60)} 300,70`} fill="url(#hr)" />
                <polyline points={wave(300, 60)} fill="none" stroke="#ff6b5e" strokeWidth="2.5" strokeLinejoin="round" />
              </svg>
            </div>
          </article>

          {/* Alerts */}
          <article className="relative overflow-hidden rounded-[28px] border border-line p-8 md:col-span-2">
            <Bell className="text-hot" />
            <h3 className="mt-4 font-display text-xl font-semibold">Alerts with an owner</h3>
            <p className="mt-2 text-sm text-ink-soft">Acknowledge an alert and the whole team sees who is on it.</p>
            <div className="mt-6 space-y-2">
              <div className="rounded-xl bg-hot/10 px-3 py-2 text-sm"><span className="font-semibold text-hot">Urgent</span> Z4 is too cold</div>
              <div className="rounded-xl bg-paper px-3 py-2 text-sm text-ink-soft">Acknowledged by Demo Staff</div>
            </div>
          </article>

          {/* GPS */}
          <article className="relative overflow-hidden rounded-[28px] border border-line p-8 md:col-span-1">
            <MapPin className="text-cold" />
            <h3 className="mt-4 font-display text-xl font-semibold">Position</h3>
            <p className="mt-2 text-sm text-ink-soft">GPS location, and you can turn it off.</p>
          </article>

          {/* Any device */}
          <article className="relative overflow-hidden rounded-[28px] bg-cream p-8 md:col-span-3">
            <div className="flex gap-3 text-brand"><Smartphone /><Laptop /></div>
            <h3 className="mt-4 font-display text-2xl font-semibold">Phone, tablet or computer</h3>
            <p className="mt-2 max-w-sm text-ink-soft">It runs in the browser. Staff sign in and follow the garment from whatever is at hand.</p>
          </article>

          {/* History */}
          <article className="relative overflow-hidden rounded-[28px] border border-line p-8 md:col-span-3">
            <h3 className="font-display text-2xl font-semibold">24 hours of history</h3>
            <p className="mt-2 text-ink-soft">Look back over 15 minutes, an hour, six hours or a whole day.</p>
            <svg viewBox="0 0 400 110" className="mt-6 h-28 w-full" aria-hidden>
              <line x1="0" x2="400" y1="78" y2="78" stroke="#a6dcf5" strokeDasharray="5 5" />
              <line x1="0" x2="400" y1="18" y2="18" stroke="#f5b5b7" strokeDasharray="5 5" />
              <polyline points="0,50 40,48 80,55 120,62 160,72 200,84 240,80 280,66 320,55 360,50 400,48" fill="none" stroke="#2fa8e0" strokeWidth="3" strokeLinejoin="round" />
              <polyline points="0,40 40,42 80,38 120,36 160,40 200,38 240,35 280,37 320,40 360,38 400,36" fill="none" stroke="#12a26a" strokeWidth="3" strokeLinejoin="round" />
            </svg>
          </article>
        </div>
      </section>

      {/* How it works: dark */}
      <section id="how" className="scroll-mt-24 px-4">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[40px] bg-brand px-8 py-20 text-white sm:px-14">
          <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-[radial-gradient(closest-side,#faf2da30,transparent)]" aria-hidden />
          <div className="relative grid items-center gap-16 lg:grid-cols-[1fr_auto]">
            <div>
              <h2 className="max-w-lg font-display text-4xl font-semibold leading-tight sm:text-5xl">From the skin to your screen in two seconds.</h2>
              <ol className="mt-12 space-y-8">
                {[
                  ["Put the garment on", "Sensors in five zones rest against the skin: front and back of the trunk, the arms, the legs, and one more zone."],
                  ["It measures and warms", "The module reads every zone and the heart rate, then switches each zone’s heater on or off."],
                  ["The team follows live", "Readings reach the dashboard straight away. A reading outside the limits raises an alert."],
                ].map(([t, d], i) => (
                  <li key={t} className="flex gap-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 font-display font-semibold tnum">{i + 1}</span>
                    <div><h3 className="font-display text-xl font-semibold">{t}</h3><p className="mt-1 max-w-md text-white/65">{d}</p></div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mx-auto"><Phone tab="alerts" style={{ transform: "rotate(4deg)" }}><AlertsScreen /></Phone></div>
          </div>
          <div className="thermal absolute inset-x-0 bottom-0 h-1.5" aria-hidden />
        </div>
      </section>

      {/* Safety */}
      <section id="safety" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24">
        <div className="flex flex-col gap-6 rounded-[28px] border border-line p-8 sm:flex-row sm:items-center sm:p-10">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand"><ShieldCheck size={28} /></span>
          <div>
            <h2 className="font-display text-2xl font-semibold">A prototype, not yet a medical device</h2>
            <p className="mt-2 max-w-3xl leading-relaxed text-ink-soft">
              The dashboard runs on simulated data for now. Temperature and heart-rate limits are placeholders that health professionals must define and validate before bict is used with anyone.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-6">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[40px] bg-paper px-8 pt-16 text-center sm:px-14">
          <div className="dot-grid absolute inset-0" aria-hidden />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl font-display text-4xl font-semibold leading-tight sm:text-5xl">See it live in under a minute.</h2>
            <p className="mt-4 text-ink-soft">Sign in with the demo account: staff@bict.local, password bict1234.</p>
            <Link href="/login" className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-7 py-4 font-medium text-white hover:bg-brand-deep">
              Open the live demo <ArrowUpRight size={18} />
            </Link>
            <div className="mx-auto mt-14 h-[300px] w-fit overflow-hidden">
              <Phone><LiveScreen /></Phone>
            </div>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-10 text-sm text-ink-soft">
        <Brand />
        <p>© {new Date().getFullYear()} Sensia Labs. bict heated monitoring garment.</p>
      </footer>
    </div>
  );
}
