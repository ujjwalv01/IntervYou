import Link from 'next/link';
import Logo from './Logo';

export const UPDATED = 'October 20, 2026';
export const CONTACT_URL = 'https://github.com/ujjwalv01/IntervYou/issues';

// Shared shell for /privacy and /terms: plain readable text, no login needed.
export default function LegalPage({ title, children }) {
  return (
    <div className="min-h-svh">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-6 sm:px-6">
        <Logo />
        <Link href="/" className="text-sm text-ink-2 hover:text-ink">Back to home</Link>
      </header>
      <main className="mx-auto max-w-3xl px-5 pb-20 sm:px-6">
        <h1 className="font-serif text-4xl sm:text-5xl">{title}</h1>
        <p className="mt-2 text-sm text-ink-3">Last updated {UPDATED}</p>
        <div className="mt-8 space-y-6 leading-relaxed text-ink-2 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-ink [&_li]:mt-1 [&_ul]:list-disc [&_ul]:pl-5">
          {children}
        </div>
      </main>
    </div>
  );
}
