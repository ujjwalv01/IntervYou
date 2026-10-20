import LegalPage, { CONTACT_URL } from '@/components/LegalPage';

export const metadata = { title: 'Privacy Policy — IntervYou' };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        IntervYou is an AI mock interview practice app. This page explains what information we collect, why, who
        processes it, and how you can remove it.
      </p>

      <section>
        <h2>What we collect</h2>
        <ul>
          <li><b>Account details:</b> your name and email address. If you sign up with a password, we store only a secure (bcrypt) hash of it, never the password itself.</li>
          <li><b>Sign in with Google, GitHub or X:</b> we receive your name and verified email address from that service, only to create or match your IntervYou account. We don&apos;t post, read your content or act on your behalf, and we don&apos;t keep the access token after you log in.</li>
          <li><b>Profile:</b> the target role and experience level you choose.</li>
          <li><b>Resume (optional):</b> the text you upload or paste, and a short AI-made summary of it. PDFs are read in your browser; only the text is sent to us.</li>
          <li><b>Interviews:</b> the job description you paste (optional), the written transcript of your conversation with Aria, and the feedback report generated from it.</li>
        </ul>
      </section>

      <section>
        <h2>How we use it</h2>
        <p>
          Only to run the service: to sign you in, conduct interviews, generate your feedback reports and show your
          progress. We don&apos;t sell your data, show ads, share it with advertisers or use it to train AI models.
        </p>
      </section>

      <section>
        <h2>Services that process your data</h2>
        <ul>
          <li><b>Vapi</b> runs the live voice conversation: your microphone audio is streamed to it during an interview to turn speech into text and Aria&apos;s replies into speech.</li>
          <li><b>Groq</b> runs the AI model that conducts the interview and writes your feedback, resume summary and job summary.</li>
          <li><b>Neon</b> hosts our database, and <b>Vercel</b> hosts the website and API.</li>
          <li><b>Google, GitHub and X</b>, only if you choose to sign in with them.</li>
        </ul>
        <p>Each of these providers handles data under its own privacy policy.</p>
      </section>

      <section>
        <h2>Cookies and storage</h2>
        <p>
          Your login is kept in your browser&apos;s local storage. During social sign-in we set one short-lived,
          security-only cookie that expires within 10 minutes. We don&apos;t use tracking or advertising cookies.
        </p>
      </section>

      <section>
        <h2>Your choices</h2>
        <ul>
          <li>Delete any interview and its report from your dashboard.</li>
          <li>Remove or replace your resume at any time; Aria stops using it in new interviews immediately.</li>
          <li>To delete your whole account and all of its data, contact us using the link below.</li>
        </ul>
      </section>

      <section>
        <h2>Security</h2>
        <p>
          Data is sent over HTTPS, passwords are hashed, and each account can only access its own interviews. No
          system is perfectly secure, but we work to protect your information.
        </p>
      </section>

      <section>
        <h2>Contact</h2>
        <p>
          Questions or deletion requests: <a href={CONTACT_URL} className="text-sky-deep underline">open an issue on our GitHub page</a>.
          We may update this policy; the date at the top shows the latest version.
        </p>
      </section>
    </LegalPage>
  );
}
