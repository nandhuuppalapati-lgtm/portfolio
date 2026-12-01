import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Mail, Phone, Send } from 'lucide-react';
import { submitContact } from '../api/client';
import type { ContactResponse, Profile } from '../types/portfolio';
import { MagneticButton } from './MagneticButton';

interface ContactSectionProps {
  profile: Profile;
}

export function ContactSection({ profile }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ContactResponse | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await submitContact({ name, email, subject, message });
      setReceipt(res);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="relative px-6 pb-28 pt-24 sm:px-10 lg:px-14">
      <div className="mx-auto max-w-[1440px]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <span className="font-mono-code text-xs uppercase tracking-[0.22em] text-cyan-300">
            06 // Connect
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
            Let&apos;s Build Something Resilient
          </h2>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-panel flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              <h3 className="font-display text-xl font-bold text-white">Direct Channels</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Available for Full Stack Developer roles, FastAPI backend architecture, and React.js
                product engineering. Messages submitted here are validated by Pydantic and stored
                via the live FastAPI endpoint.
              </p>

              <div className="mt-8 space-y-4">
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 transition-colors hover:border-cyan-400/50"
                >
                  <Mail className="h-4 w-4 text-cyan-300" />
                  <span>{profile.email}</span>
                </a>
                <a
                  href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`}
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200 transition-colors hover:border-violet-400/50"
                >
                  <Phone className="h-4 w-4 text-violet-300" />
                  <span>{profile.phone}</span>
                </a>
              </div>
            </div>

            <div className="mt-8 border-t border-slate-800 pt-5 font-mono-code text-xs text-slate-400">
              POST /api/contact • Pydantic v2 Validated
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-7"
          >
            {receipt ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex h-full flex-col items-center justify-center py-10 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-400/15">
                  <CheckCircle2 className="h-7 w-7 text-emerald-300" />
                </div>
                <h3 className="font-display mt-4 text-2xl font-bold text-white">
                  Message Received, {receipt.echo_name}
                </h3>
                <p className="mt-2 font-mono-code text-xs text-slate-400">
                  Ticket ID: #{receipt.id} • Status: {receipt.status}
                </p>
                <button
                  onClick={() => setReceipt(null)}
                  className="mt-6 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-5 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-400/20"
                >
                  Send Another Message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Recruiter or Engineer"
                      className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition-colors focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition-colors focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">Subject</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Full Stack Developer Opportunity"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition-colors focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">Message</label>
                  <textarea
                    required
                    minLength={10}
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share details about your team, architecture, or role..."
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition-colors focus:border-cyan-400"
                  />
                </div>

                {error && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
                    {error}
                  </div>
                )}

                <MagneticButton
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.3)] transition-opacity disabled:opacity-60 sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  {loading ? 'Dispatching to FastAPI...' : 'Send Message'}
                </MagneticButton>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
