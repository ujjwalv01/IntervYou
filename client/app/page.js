'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image, { getImageProps } from 'next/image';
import { ArrowRight, AudioLines, ChevronDown, Menu, X } from 'lucide-react';
import Logo from '@/components/Logo';
import ScoreRing from '@/components/ScoreRing';
import { useAuth } from '@/lib/auth';
import { INTERVIEW_TYPES, formatTime } from '@/lib/constants';

const STEPS = [
  { title: 'Pick an interview', desc: 'Behavioral, Technical, System Design or HR — tuned to your target role and experience level.' },
  { title: 'Talk to Aria', desc: 'A real voice conversation. She listens, follows up on vague answers and pushes back on weak ones.' },
  { title: 'Get your report', desc: 'An overall score, four category scores, strengths, improvements and a question-by-question review.' },
  { title: 'Track progress', desc: 'Your dashboard keeps every session and shows how your scores move over time.' },
];

const FACTS = [
  ['4', 'interview types'],
  ['No limit', 'you decide when to stop'],
  ['Voice only', 'no typing'],
  ['Adaptive', 'no fixed question list'],
];

const FAQS = [
  ['What is IntervYou?', 'A mock interview you have out loud. Aria, the AI interviewer, decides each next question from your previous answers — then you get a structured feedback report.'],
  ['What do I need?', 'A browser and a microphone. Allow microphone access when you start the interview.'],
  ['How long is an interview?', 'As long as you like. Aria asks whether you want to keep going once the core topics are covered, and pauses a couple of seconds after each answer so you have time to think. The report covers everything you answered.'],
  ['How is the feedback made?', 'After the call, the full transcript is graded by an AI model on communication, structure, depth and confidence. It only uses what you actually said.'],
  ['Can I practice for a specific job?', 'Yes. Paste the job description and add your resume, and Aria asks about your real projects and the skills that job needs. Your report then shows how well you covered each requirement.'],
  ['Is my data private?', 'Your transcripts, reports and resume are only visible to your account. Aria only sees a short summary of your resume — never your contact details — and you can remove your resume or delete any interview from your dashboard.'],
];

// Different crops for phones (portrait) and larger screens (landscape).
function HeroImage({ desktop, mobile, className }) {
  const common = { alt: '', sizes: '100vw', fill: true };
  const { props: { srcSet: desktopSet } } = getImageProps({ ...common, src: desktop });
  const { props: { srcSet: mobileSet, ...img } } = getImageProps({ ...common, src: mobile, loading: 'eager', fetchPriority: 'high' });
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktopSet} />
      <img {...img} alt="" className={`object-cover ${className}`} />
    </picture>
  );
}

const PREVIEW_MESSAGES = [
  ['Aria', 'You said the cache sits in front of the database. What happens when it goes down at peak traffic?'],
  ['You', "Reads fall through to Postgres, so I'd add a circuit breaker and serve stale data for a few seconds…"],
  ['Aria', 'Good — stale-while-revalidate. How stale is too stale for this product?'],
];

// Counts up from 00:00 while the page is open, like a live call.
function LiveTimer() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{formatTime(seconds)}</span>;
}

function InterviewPreview() {
  return (
    <div className="glass overflow-hidden text-left">
      <div className="flex items-center gap-2 border-b border-white/60 px-5 py-3 text-xs text-ink-2">
        <span className="size-2.5 rounded-full bg-red-400" />
        <span className="size-2.5 rounded-full bg-amber-400" />
        <span className="size-2.5 rounded-full bg-green-400" />
        <span className="ml-3 font-medium text-ink">Technical interview</span>
        <span className="ml-auto flex items-center gap-1.5"><span className="size-1.5 animate-pulse rounded-full bg-red-500" /> <LiveTimer /></span>
      </div>
      <div className="grid gap-4 p-4 sm:gap-6 sm:p-6 md:grid-cols-[200px_1fr]">
        {/* Phones: small icon beside the label. Desktop: big pulsing circle above it. */}
        <div className="flex items-center gap-3 md:flex-col md:justify-center md:py-4">
          <div className="relative grid size-11 shrink-0 place-items-center md:size-24">
            <span className="ring-pulse absolute inset-0 rounded-full bg-sky/30" />
            <span className="relative grid size-9 place-items-center rounded-full bg-sky text-white md:size-20"><AudioLines className="size-4 md:size-6" /></span>
          </div>
          <p className="text-sm font-medium text-sky-deep">Aria is speaking…</p>
        </div>
        <div className="space-y-2.5 text-[13px] sm:space-y-3 sm:text-sm">
          {/* Messages appear one after another, like a live transcript */}
          {PREVIEW_MESSAGES.map(([who, text], i) => (
            <p key={i} style={{ animationDelay: `${0.8 + i * 1.2}s` }}
              className={`fade-up rounded-2xl p-3 ${who === 'You' ? 'ml-6 rounded-tr-sm bg-ink text-white sm:ml-8' : 'rounded-tl-sm bg-white/80'}`}>
              <b className={who === 'You' ? '' : 'text-sky-deep'}>{who}</b> — {text}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

const NAV_LINKS = [['How it works', '#how'], ['Interviews', '#types'], ['FAQ', '#faq']];

// Floating pill nav. Below md the section links (and Log in, below sm) move into a dropdown menu.
function LandingNav({ loggedIn, cta }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-4">
      {open && <div className="fixed inset-0 -z-10" onClick={close} />}
      <nav className="glass mx-auto flex max-w-5xl items-center gap-1 rounded-full! py-2 pr-2 pl-4">
        <Logo className="mr-auto" />
        {NAV_LINKS.map(([label, href]) => (
          <a key={href} href={href} className="btn-ghost hidden md:inline-flex">{label}</a>
        ))}
        {!loggedIn && <Link href="/login" className="btn-ghost hidden sm:inline-flex">Log in</Link>}
        <Link href={cta.href} className="btn-primary px-4 whitespace-nowrap sm:px-5">{loggedIn ? 'Dashboard' : 'Get started'}</Link>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="btn-ghost size-10 p-0! md:hidden"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="glass fade-up mx-auto mt-2 max-w-5xl p-2 md:hidden">
          {NAV_LINKS.map(([label, href]) => (
            <a key={href} href={href} onClick={close} className="block rounded-2xl px-4 py-3 font-medium text-ink hover:bg-ink/5">
              {label}
            </a>
          ))}
          {!loggedIn && (
            <div className="sm:hidden">
              <div className="mx-4 my-1 h-px bg-line" />
              <Link href="/login" onClick={close} className="block rounded-2xl px-4 py-3 font-medium text-ink hover:bg-ink/5">
                Log in
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export default function LandingPage() {
  const loggedIn = Boolean(useAuth()?.token);
  const cta = loggedIn ? { href: '/dashboard', label: 'Go to dashboard' } : { href: '/signup', label: 'Start practicing free' };

  return (
    <div className="overflow-x-clip">
      <LandingNav loggedIn={loggedIn} cta={cta} />

      {/* Hero */}
      <section className="relative min-h-svh overflow-hidden">
        <div className="parallax absolute inset-0 origin-top">
          <HeroImage desktop="/hero/hero-desktop.webp" mobile="/hero/hero-mobile.webp" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-sky-deep/25 via-transparent to-transparent" />
        {/* Melts the bottom edge of the image into the page background */}
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-b from-transparent via-canvas/60 to-canvas" />

        <div className="fade-up relative mx-auto max-w-4xl px-5 pt-28 text-center text-white [text-shadow:0_2px_16px_rgb(11_27_46/0.35)] sm:px-6 sm:pt-36 md:pt-40">
          <span className="inline-block rounded-full bg-white/20 px-4 py-1.5 text-xs font-medium backdrop-blur">
            Voice-first AI mock interviews
          </span>
          <h1 className="mt-5 font-serif text-[2.75rem] leading-[1.02] sm:mt-6 sm:text-7xl">
            Practice the interview before the interview.
          </h1>
          <p className="mx-auto mt-4 max-w-xs font-serif text-xl text-white/90 italic sm:max-w-none sm:text-3xl">
            Talk to Aria. Get honest feedback in minutes.
          </p>
          <Link href={cta.href} className="btn-light mt-8 px-7 py-3.5 text-base sm:mt-10">
            {cta.label} <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Product preview overlapping the hero */}
      <div className="relative z-10 mx-auto -mt-32 max-w-4xl px-3 sm:-mt-40 sm:px-4 md:-mt-56">
        <InterviewPreview />
      </div>

      {/* Facts */}
      <section className="mx-auto grid max-w-5xl grid-cols-2 gap-x-4 gap-y-8 px-5 py-12 text-center sm:gap-6 sm:px-6 sm:py-16 md:grid-cols-4">
        {FACTS.map(([big, small]) => (
          <div key={big}>
            <div className="font-serif text-3xl sm:text-4xl">{big}</div>
            <div className="mt-1 text-sm text-ink-3">{small}</div>
          </div>
        ))}
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-5xl scroll-mt-24 px-5 py-12 sm:px-6 sm:py-16">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-3 max-w-xl font-serif text-4xl sm:text-5xl">From nervous to ready in four steps.</h2>
        <div className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            // Phones: number beside the text as a compact row. Larger screens: stacked card.
            <div key={step.title} className="card flex gap-4 p-5 sm:block sm:p-6">
              <span className="w-9 shrink-0 font-serif text-3xl leading-none text-sky sm:w-auto">0{i + 1}</span>
              <div>
                <h3 className="font-semibold sm:mt-4">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2 sm:mt-2">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interview types */}
      <section id="types" className="mx-auto max-w-5xl scroll-mt-24 px-5 py-12 sm:px-6 sm:py-16">
        <p className="eyebrow">Interviews</p>
        <h2 className="mt-3 max-w-xl font-serif text-4xl sm:text-5xl">Practice the round you&apos;re worried about.</h2>
        <div className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4">
          {INTERVIEW_TYPES.map(({ key, label, desc, Icon }) => (
            <div key={key} className="card flex gap-4 p-5 sm:p-6">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sky-soft text-sky-deep"><Icon size={20} /></span>
              <div>
                <h3 className="font-semibold">{label}</h3>
                <p className="mt-1 text-sm text-ink-2">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sample report */}
      <section className="mx-auto grid max-w-5xl items-center gap-8 px-5 py-12 sm:px-6 sm:py-16 md:grid-cols-2 md:gap-10">
        <div>
          <p className="eyebrow">Your report</p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Know exactly what to fix next.</h2>
          <p className="mt-4 text-ink-2">
            Every interview ends with a scorecard grounded in your own words: what landed, what didn&apos;t, and how
            each answer could be stronger.
          </p>
        </div>
        <div className="card p-5 sm:p-6">
          {/* Phones: ring on top, bars full width. Larger screens: side by side. */}
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
            <ScoreRing score={74} size={110} stroke={8} />
            <div className="w-full flex-1 space-y-3">
              {[['Communication', 8], ['Structure', 6], ['Depth', 7], ['Confidence', 8]].map(([name, value]) => (
                <div key={name}>
                  <div className="flex justify-between text-xs"><span className="text-ink-2">{name}</span><b>{value}/10</b></div>
                  <div className="mt-1 h-1.5 rounded-full bg-ink/5"><div className="h-full rounded-full bg-sky" style={{ width: `${value * 10}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-6 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            <b>Improve:</b> Your conflict story skipped the result — say what changed because of your action.
          </p>
          <p className="mt-3 text-center text-xs text-ink-3">Example report</p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-5 py-12 sm:px-6 sm:py-16">
        <h2 className="text-center font-serif text-4xl sm:text-5xl">Questions</h2>
        <div className="mt-8 space-y-3 sm:mt-10">
          {FAQS.map(([q, a]) => (
            <details key={q} className="card group p-4 sm:p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium">
                {q} <ChevronDown size={18} className="shrink-0 text-ink-3 transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative mx-3 mb-3 overflow-hidden rounded-[1.75rem] px-5 py-20 text-center text-white sm:mx-4 sm:mb-4 sm:rounded-[2rem] sm:px-6 sm:py-28">
        <Image src="/hero/hero-dusk.webp" alt="" fill sizes="100vw" className="object-cover object-[center_85%]" />
        <div className="absolute inset-0 bg-ink/30" />
        <div className="relative">
          <h2 className="font-serif text-[2.75rem] leading-tight sm:text-6xl">Walk out ready.</h2>
          <p className="mt-3 font-serif text-xl text-white/85 italic sm:text-2xl">Your next interview starts with this one.</p>
          <Link href={cta.href} className="btn-light mt-8 px-7 py-3.5 text-base">
            {cta.label} <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <footer className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-ink-3 sm:px-6">
        <Logo className="text-ink" />
        <div className="flex items-center gap-5">
          <Link href="/privacy" className="hover:text-ink">Privacy</Link>
          <Link href="/terms" className="hover:text-ink">Terms</Link>
          <span>© {new Date().getFullYear()} IntervYou</span>
        </div>
      </footer>
    </div>
  );
}
