// File: src/components/ContactForm.tsx
import React, { useEffect, useRef, useState } from 'react';
import { PaperAirplaneIcon, CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { CONTACT_ENDPOINT, CONTACT_EMAIL } from '../data/contact';
import { PAUSED_SERVICES } from '../data/paused';

export default function ContactForm() {
  const [status, setStatus] = useState<'IDLE' | 'SUBMITTING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [errorMessage, setErrorMessage] = useState('');
  const [topic, setTopic] = useState('');
  const topicRef = useRef<HTMLSelectElement>(null);
  const openedAt = useRef(Date.now()); // time trap: the endpoint ignores forms sent within 3 seconds of opening

  // Preselect the topic from ?topic= (sent by the service guide). Only values that already exist as options are accepted.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('topic');
    const select = topicRef.current;
    if (!wanted || !select) return;
    if (Array.from(select.options).some((o) => o.value === wanted && !o.disabled)) setTopic(wanted);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('SUBMITTING');

    const form = e.currentTarget;
    const body = JSON.stringify({ ...Object.fromEntries(new FormData(form)), elapsed: Date.now() - openedAt.current });

    try {
      // Our own endpoint in AWS London (infra/contact-form.yaml): the message is emailed to us, not stored.
      const response = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        body,
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.ok) {
        setStatus('SUCCESS');
        form.reset();
        setTopic('');
      } else {
        const data = await response.json().catch(() => ({}));
        setErrorMessage(data.error || `There was a problem sending the form. Please email us at ${CONTACT_EMAIL}.`);
        setStatus('ERROR');
      }
    } catch (error) {
      setStatus('ERROR');
      setErrorMessage("Connection error. Please check your internet and try again.");
    }
  };

  // No endpoint yet: a plain email link, so no enquiry goes through a third-party service.
  if (!CONTACT_ENDPOINT) {
    return (
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 p-10 text-center">
        <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">Email us</h3>
        <p className="text-zinc-600 dark:text-zinc-400">
          Write to{' '}
          <a className="text-olive-600 dark:text-olive-400 underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}?subject=Website%20enquiry`}>
            {CONTACT_EMAIL}
          </a>{' '}
          with a few lines about what you need. We reply within two working days.
        </p>
      </div>
    );
  }

  if (status === 'SUCCESS') {
    return (
      <div className="bg-green-50 dark:bg-green-900/20 border border-green-300 dark:border-green-800 rounded-3xl p-12 text-center animate-in fade-in zoom-in duration-500">
        <div className="w-16 h-16 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircleIcon className="w-8 h-8" />
        </div>
        <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">Message sent</h3>
        <p className="text-zinc-600 dark:text-zinc-400">Thank you for reaching out. Our team will review your enquiry and reply within two working days.</p>
        <button
          onClick={() => setStatus('IDLE')}
          className="mt-8 text-green-700 hover:text-green-800 dark:text-green-400 dark:hover:text-green-300 text-sm font-medium underline underline-offset-4"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium text-zinc-700 dark:text-zinc-400 ml-1">Full name</label>
          <input
            required
            type="text"
            name="name"
            id="name"
            placeholder="Jane Smith"
            className="w-full bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 text-zinc-900 dark:text-white focus:border-olive-500 outline-none focus:ring-1 focus:ring-olive-500/50 transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-700"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="organisation" className="text-sm font-medium text-zinc-700 dark:text-zinc-400 ml-1">Organisation</label>
          <input
            type="text"
            name="organisation"
            id="organisation"
            placeholder="Your organisation"
            className="w-full bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 text-zinc-900 dark:text-white focus:border-olive-500 outline-none focus:ring-1 focus:ring-olive-500/50 transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-700"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium text-zinc-700 dark:text-zinc-400 ml-1">Email address</label>
          <input
            required
            type="email"
            name="email"
            id="email"
            placeholder="jane@organisation.com"
            className="w-full bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 text-zinc-900 dark:text-white focus:border-olive-500 outline-none focus:ring-1 focus:ring-olive-500/50 transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-700"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="phone" className="text-sm font-medium text-zinc-700 dark:text-zinc-400 ml-1">Phone (optional)</label>
          <input
            type="tel"
            name="phone"
            id="phone"
            placeholder="+44 20 7946 0000"
            className="w-full bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 text-zinc-900 dark:text-white focus:border-olive-500 outline-none focus:ring-1 focus:ring-olive-500/50 transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-700"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="topic" className="text-sm font-medium text-zinc-700 dark:text-zinc-400 ml-1">What can we help with?</label>
        <select
          required
          name="topic"
          id="topic"
          ref={topicRef}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="w-full bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 text-zinc-900 dark:text-white focus:border-olive-500 outline-none focus:ring-1 focus:ring-olive-500/50 transition-all"
        >
          <option value="" disabled>Select an area…</option>
          <optgroup label="Cyber Security">
            <option value="vulnerability-review">Vulnerability review and 90-day plan</option>
            <option value="security-retainer">Monthly security and compliance retainer</option>
            {!PAUSED_SERVICES.has('cyber-essentials-plus') && <option value="cyber-essentials-plus">Cyber Essentials / Plus preparation</option>}
            <option value="penetration-testing">Penetration testing</option>
            <option value="vciso">vCISO retainer</option>
            <option value="security-architecture">Security architecture</option>
            <option value="incident-response">Incident response</option>
            <option value="security-awareness">Security awareness</option>
          </optgroup>
          <optgroup label="AI">
            <option value="sovereign-ai">Sovereign AI (private AI)</option>
          </optgroup>
          <optgroup label="GRC, ISO &amp; Compliance">
            <option value="grc">GRC programme</option>
            <option value="iso-27001">ISO 27001 implementation</option>
            <option value="soc-2">SOC 2 readiness</option>
            <option value="gdpr">GDPR / UK GDPR</option>
            <option value="dpo">DPO-as-a-Service</option>
          </optgroup>
          <optgroup label="Resilience &amp; Risk">
            <option value="nis2">NIS2 readiness</option>
            <option value="dora">DORA readiness</option>
            <option value="tprm">Third-Party Risk Management</option>
            <option value="operational-resilience">UK Operational Resilience</option>
          </optgroup>
          <option value="other">Other / general enquiry</option>
        </select>
      </div>

      <div className="space-y-2">
        <label htmlFor="message" className="text-sm font-medium text-zinc-700 dark:text-zinc-400 ml-1">How can we help?</label>
        <textarea
          required
          name="message"
          id="message"
          rows={5}
          placeholder="Tell us about your project, constraints and timeline…"
          className="w-full bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 text-zinc-900 dark:text-white focus:border-olive-500 outline-none resize-none focus:ring-1 focus:ring-olive-500/50 transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-700"
        ></textarea>
      </div>

      {/* Left empty by people; bots that fill it in are ignored by the endpoint. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: 'none' }} />

      {status === 'ERROR' && (
        <div className="flex items-center gap-2 text-red-700 bg-red-50 border-red-200 dark:text-red-400 dark:bg-red-900/20 p-4 rounded-lg border dark:border-red-900/50">
          <ExclamationCircleIcon className="w-5 h-5" />
          <span className="text-sm">{errorMessage || "There was an error submitting your message."}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'SUBMITTING'}
        className="w-full bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-black font-bold py-4 rounded-xl dark:hover:bg-zinc-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {status === 'SUBMITTING' ? (
          'Sending...'
        ) : (
          <>
            Send message
            <PaperAirplaneIcon className="w-5 h-5" />
          </>
        )}
      </button>
    </form>
  );
}
