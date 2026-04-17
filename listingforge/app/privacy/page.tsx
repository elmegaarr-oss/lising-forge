import Link from 'next/link'
import { Zap } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy — ListingForge',
  description: 'Privacy Policy for ListingForge — how we collect, use, and protect your data.',
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen">
      <nav className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-white">
            <Zap className="text-brand" size={20} />
            ListingForge
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-gray-400 hover:text-white text-sm transition-colors">Sign in</Link>
            <Link href="/register" className="btn-primary text-sm py-2">Get Started</Link>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 py-16 space-y-10 text-gray-300">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Privacy Policy</h1>
          <p className="text-sm text-gray-500">Last updated: January 1, 2026 · Effective: January 1, 2026</p>
        </div>

        <p className="text-gray-400 text-sm leading-relaxed">
          Forzena ("we", "us") operates ListingForge at listingforge.xyz (the "Service"). This Privacy Policy
          explains what data we collect, why we collect it, and how we handle it. We are committed to protecting
          your privacy and handling your data responsibly.
        </p>

        <Section title="1. Data We Collect">
          <p className="mb-3"><strong className="text-gray-300">Account data:</strong></p>
          <ul className="list-disc list-inside space-y-1.5">
            <li>Email address (required to register)</li>
            <li>Password (stored as a bcrypt hash — we never see your plain password)</li>
            <li>Account creation date and last login timestamp</li>
          </ul>

          <p className="mt-4 mb-3"><strong className="text-gray-300">Usage data:</strong></p>
          <ul className="list-disc list-inside space-y-1.5">
            <li>Listings you generate: product details you input, platform, language, generated output</li>
            <li>Credit balance and transaction history</li>
            <li>Payment records: order ID, amount, status (we do not store card numbers or crypto wallet keys)</li>
          </ul>

          <p className="mt-4 mb-3"><strong className="text-gray-300">Technical data:</strong></p>
          <ul className="list-disc list-inside space-y-1.5">
            <li>IP address (for rate limiting and fraud prevention)</li>
            <li>Browser type and operating system (via standard HTTP headers)</li>
            <li>Server-side logs (retained for up to 30 days)</li>
          </ul>
        </Section>

        <Section title="2. How We Use Your Data">
          <ul className="list-disc list-inside space-y-2">
            <li>To provide and operate the Service</li>
            <li>To process payments and credit your account</li>
            <li>To prevent fraud, abuse, and unauthorized access</li>
            <li>To send transactional emails (payment confirmations, account notices)</li>
            <li>To improve the Service based on aggregated, anonymized usage patterns</li>
            <li>To comply with legal obligations</li>
          </ul>
          <p className="mt-3">
            We do not sell your personal data. We do not use your data for advertising.
          </p>
        </Section>

        <Section title="3. Data Sharing">
          <p className="mb-3">We share your data only with:</p>
          <ul className="list-disc list-inside space-y-2">
            <li>
              <strong className="text-gray-300">Supabase</strong> — our database and authentication provider.
              Data is stored on Supabase-managed servers. See{' '}
              <a href="https://supabase.com/privacy" target="_blank" rel="noreferrer" className="text-brand hover:underline">supabase.com/privacy</a>.
            </li>
            <li>
              <strong className="text-gray-300">OpenAI</strong> — your product input is sent to OpenAI's API to
              generate listing content. OpenAI may use API data per its own policies. See{' '}
              <a href="https://openai.com/policies/privacy-policy" target="_blank" rel="noreferrer" className="text-brand hover:underline">openai.com/policies/privacy-policy</a>.
            </li>
            <li>
              <strong className="text-gray-300">NowPayments</strong> — crypto payment processing. We share order
              amount and ID; no personal data beyond an order reference. See{' '}
              <a href="https://nowpayments.io/privacy-policy" target="_blank" rel="noreferrer" className="text-brand hover:underline">nowpayments.io/privacy-policy</a>.
            </li>
            <li>
              <strong className="text-gray-300">Law enforcement</strong> — if required by law or to protect rights,
              safety, or property.
            </li>
          </ul>
        </Section>

        <Section title="4. Data Retention">
          <p>
            We retain your account data for as long as your account is active. Generation history is retained
            indefinitely to allow you to access past results. Payment records are retained for 7 years for
            accounting purposes. Server logs are deleted after 30 days.
          </p>
          <p className="mt-2">
            You may request deletion of your account and all associated data by emailing{' '}
            <a href="mailto:support@listingforge.xyz" className="text-brand hover:underline">support@listingforge.xyz</a>.
            Deletion will be processed within 30 days. Payment records required for legal compliance are excluded.
          </p>
        </Section>

        <Section title="5. Cookies and Local Storage">
          <p>
            We use session cookies to keep you logged in (managed by Supabase Auth). We store your language
            preference in localStorage. We do not use tracking cookies, analytics cookies, or third-party
            advertising cookies.
          </p>
        </Section>

        <Section title="6. Security">
          <p>
            We use industry-standard measures to protect your data: HTTPS/TLS encryption in transit,
            bcrypt password hashing, row-level security in our database, and rate limiting on all API endpoints.
            No method of transmission over the internet is 100% secure; we cannot guarantee absolute security.
          </p>
        </Section>

        <Section title="7. Your Rights">
          <p className="mb-2">Depending on your jurisdiction, you may have the right to:</p>
          <ul className="list-disc list-inside space-y-1.5">
            <li>Access the personal data we hold about you</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of your data</li>
            <li>Object to or restrict certain processing</li>
            <li>Data portability (receive your data in a machine-readable format)</li>
          </ul>
          <p className="mt-3">
            To exercise any of these rights, email{' '}
            <a href="mailto:legal@forzena.com" className="text-brand hover:underline">legal@forzena.com</a>.
          </p>
        </Section>

        <Section title="8. Children">
          <p>
            The Service is not directed at children under 18. We do not knowingly collect data from minors.
            If you believe we have inadvertently collected data from a minor, contact us and we will delete it.
          </p>
        </Section>

        <Section title="9. Changes to This Policy">
          <p>
            We may update this Privacy Policy from time to time. We will post the updated policy on this page
            with a revised effective date. Material changes will be communicated via email or a banner on the Service.
          </p>
        </Section>

        <Section title="10. Contact">
          <p>
            Questions or concerns about this Privacy Policy? Contact us at{' '}
            <a href="mailto:legal@forzena.com" className="text-brand hover:underline">legal@forzena.com</a>
            {' '}or{' '}
            <a href="mailto:support@listingforge.xyz" className="text-brand hover:underline">support@listingforge.xyz</a>.
          </p>
        </Section>
      </main>

      <footer className="border-t border-gray-800 mt-16 py-6 px-4">
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-600">
          <span>&copy; {new Date().getFullYear()} Forzena. All rights reserved.</span>
          <span className="flex items-center gap-3">
            <Link href="/terms" className="hover:text-gray-400 transition-colors">Terms</Link>
            <Link href="/privacy" className="hover:text-gray-400 transition-colors">Privacy</Link>
            <a href="mailto:support@listingforge.xyz" className="hover:text-gray-400 transition-colors">Support</a>
          </span>
        </div>
      </footer>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-base font-semibold text-white">{title}</h2>
      <div className="text-sm text-gray-400 leading-relaxed space-y-2">{children}</div>
    </section>
  )
}
