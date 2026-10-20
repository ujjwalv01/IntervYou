import Link from 'next/link';
import LegalPage, { CONTACT_URL } from '@/components/LegalPage';

export const metadata = { title: 'Terms of Service — IntervYou' };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service">
      <p>By creating an account or using IntervYou, you agree to these terms.</p>

      <section>
        <h2>The service</h2>
        <p>
          IntervYou lets you practise job interviews out loud with an AI interviewer and get AI-generated feedback.
          It is a practice tool: feedback and scores are automated estimates, may contain mistakes, and are not
          professional career advice or a guarantee of any hiring outcome.
        </p>
      </section>

      <section>
        <h2>Your account</h2>
        <ul>
          <li>Provide accurate information and keep your login secure; you&apos;re responsible for activity on your account.</li>
          <li>You must be old enough to form a binding agreement where you live, or have a parent or guardian&apos;s permission.</li>
        </ul>
      </section>

      <section>
        <h2>Your content</h2>
        <p>
          You keep ownership of what you provide, such as your resume, job descriptions and interview answers. You
          give us permission to process it only to run the service for you, as described in our{' '}
          <Link href="/privacy" className="text-sky-deep underline">Privacy Policy</Link>. Only upload content you
          have the right to share.
        </p>
      </section>

      <section>
        <h2>Acceptable use</h2>
        <ul>
          <li>Don&apos;t misuse the service: no attempts to break, overload or reverse-engineer it, or to access other people&apos;s data.</li>
          <li>Don&apos;t use it for anything unlawful, abusive or harmful.</li>
          <li>Interviews use a microphone; only practise where you&apos;re allowed to record your own voice.</li>
        </ul>
      </section>

      <section>
        <h2>Availability</h2>
        <p>
          The service is provided &quot;as is&quot;. It relies on third-party services (voice, AI and hosting
          providers) and may change, be interrupted or be discontinued. To the extent the law allows, we aren&apos;t
          liable for indirect losses arising from its use.
        </p>
      </section>

      <section>
        <h2>Ending your use</h2>
        <p>
          You can stop using IntervYou at any time and ask us to delete your account. We may suspend accounts that
          break these terms.
        </p>
      </section>

      <section>
        <h2>Contact</h2>
        <p>
          Questions: <a href={CONTACT_URL} className="text-sky-deep underline">open an issue on our GitHub page</a>.
          We may update these terms; the date at the top shows the latest version.
        </p>
      </section>
    </LegalPage>
  );
}
