import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  FolderKanban,
  Inbox,
  KeyRound,
  LogOut,
  MailOpen,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  UserCog,
  X,
} from 'lucide-react';
import {
  adminAddProject,
  adminDeleteMessage,
  adminDeleteProject,
  adminFetchMessages,
  adminLogin,
  adminToggleMessageRead,
  adminUpdateProfile,
} from '../api/client';
import type { PortfolioData, StoredContactMessage } from '../types/portfolio';

interface AdminPortalModalProps {
  open: boolean;
  onClose: () => void;
  portfolio: PortfolioData;
  onPortfolioUpdated: (updated: PortfolioData) => void;
}

type TabKey = 'inbox' | 'profile' | 'projects';

const TOKEN_STORAGE_KEY = 'bhavya_admin_jwt';

export function AdminPortalModal({
  open,
  onClose,
  portfolio,
  onPortfolioUpdated,
}: AdminPortalModalProps) {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem(TOKEN_STORAGE_KEY));
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<TabKey>('inbox');
  const [messages, setMessages] = useState<StoredContactMessage[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Profile editor state
  const [role, setRole] = useState(portfolio.profile.role);
  const [availability, setAvailability] = useState(portfolio.profile.availability);
  const [tagline, setTagline] = useState(portfolio.profile.tagline);
  const [summary, setSummary] = useState(portfolio.profile.summary);
  const [email, setEmail] = useState(portfolio.profile.email);
  const [phone, setPhone] = useState(portfolio.profile.phone);

  // New project form state
  const [projTitle, setProjTitle] = useState('');
  const [projSubtitle, setProjSubtitle] = useState('');
  const [projTechs, setProjTechs] = useState('Python, FastAPI, React.js');
  const [projHighlights, setProjHighlights] = useState('');

  useEffect(() => {
    setRole(portfolio.profile.role);
    setAvailability(portfolio.profile.availability);
    setTagline(portfolio.profile.tagline);
    setSummary(portfolio.profile.summary);
    setEmail(portfolio.profile.email);
    setPhone(portfolio.profile.phone);
  }, [portfolio]);

  const loadMessages = async (jwt: string) => {
    setLoadingMsgs(true);
    try {
      const list = await adminFetchMessages(jwt);
      setMessages(list);
    } catch {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      setToken(null);
    } finally {
      setLoadingMsgs(false);
    }
  };

  useEffect(() => {
    if (open && token) {
      loadMessages(token);
    }
  }, [open, token]);

  const showToast = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(null), 3200);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const jwt = await adminLogin(passcode);
      sessionStorage.setItem(TOKEN_STORAGE_KEY, jwt);
      setToken(jwt);
      setPasscode('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const updated = await adminUpdateProfile(token, {
        role,
        availability,
        tagline,
        summary,
        email,
        phone,
      });
      onPortfolioUpdated(updated);
      showToast('Profile updated and persisted to portfolio_store.json');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const handleAddProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const technologies = projTechs
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const highlights = projHighlights
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!technologies.length || !highlights.length) return;

    try {
      const updated = await adminAddProject(token, {
        title: projTitle,
        subtitle: projSubtitle,
        technologies,
        highlights,
        architecture_nodes: [...technologies.slice(0, 3), 'FastAPI Core'],
      });
      onPortfolioUpdated(updated);
      setProjTitle('');
      setProjSubtitle('');
      setProjHighlights('');
      showToast('Project added to live portfolio');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not add project');
    }
  };

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 290, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-400/15">
                  <Shield className="h-4 w-4 text-violet-300" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-white">
                    Portfolio Admin Portal
                  </h2>
                  <p className="font-mono-code text-[11px] text-slate-400">
                    JWT Protected • FastAPI CMS &amp; Contact Inbox
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {token && (
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {statusBanner && (
              <div className="flex items-center gap-2 border-b border-emerald-500/30 bg-emerald-500/10 px-6 py-2.5 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                {statusBanner}
              </div>
            )}

            {/* Body */}
            {!token ? (
              <form
                onSubmit={handleLogin}
                className="mx-auto flex w-full max-w-md flex-col gap-4 px-6 py-14"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-400/10">
                  <KeyRound className="h-6 w-6 text-cyan-300" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-white">Admin Sign In</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Enter your admin passcode to obtain a signed JWT and manage contact messages,
                    profile details, and projects.
                  </p>
                </div>

                <input
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter admin passcode (default: bhavya2026)"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
                />

                {authError && (
                  <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-opacity disabled:opacity-60"
                >
                  {authLoading ? 'Verifying JWT...' : 'Unlock Admin Portal'}
                </button>
              </form>
            ) : (
              <div className="flex flex-1 flex-col overflow-hidden">
                {/* Tabs */}
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 px-6 py-3">
                  <button
                    onClick={() => setTab('inbox')}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                      tab === 'inbox'
                        ? 'bg-cyan-400/15 text-cyan-200 border border-cyan-400/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Inbox className="h-3.5 w-3.5" />
                    Contact Inbox
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-emerald-400 px-1.5 py-0.5 font-mono-code text-[10px] font-bold text-slate-950">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setTab('profile')}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                      tab === 'profile'
                        ? 'bg-violet-400/15 text-violet-200 border border-violet-400/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <UserCog className="h-3.5 w-3.5" />
                    Profile &amp; Availability
                  </button>

                  <button
                    onClick={() => setTab('projects')}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                      tab === 'projects'
                        ? 'bg-emerald-400/15 text-emerald-200 border border-emerald-400/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <FolderKanban className="h-3.5 w-3.5" />
                    Projects CMS ({portfolio.projects.length})
                  </button>
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto p-6">
                  {tab === 'inbox' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-slate-400">
                          Stored in <code className="text-cyan-300">backend/contact_messages.json</code>
                        </p>
                        <button
                          onClick={() => loadMessages(token)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${loadingMsgs ? 'animate-spin' : ''}`} />
                          Refresh
                        </button>
                      </div>

                      {messages.length === 0 ? (
                        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-10 text-center text-sm text-slate-400">
                          No contact messages yet. Submit the Contact form on the portfolio to see
                          entries appear here in real time.
                        </div>
                      ) : (
                        messages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`rounded-xl border p-4 transition-colors ${
                              msg.read
                                ? 'border-slate-800 bg-slate-950/50'
                                : 'border-cyan-400/40 bg-cyan-400/5'
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-display text-sm font-bold text-white">
                                    {msg.name}
                                  </span>
                                  <span className="font-mono-code text-xs text-cyan-300">
                                    &lt;{msg.email}&gt;
                                  </span>
                                  {!msg.read && (
                                    <span className="rounded bg-emerald-400/20 px-1.5 py-0.5 font-mono-code text-[10px] text-emerald-300">
                                      NEW
                                    </span>
                                  )}
                                </div>
                                <div className="mt-1 text-xs font-semibold text-violet-300">
                                  {msg.subject}
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="font-mono-code text-[11px] text-slate-500">
                                  {new Date(msg.received_at).toLocaleString()}
                                </span>
                                <button
                                  onClick={async () => {
                                    const updated = await adminToggleMessageRead(token, msg.id);
                                    setMessages((prev) =>
                                      prev.map((m) => (m.id === msg.id ? updated : m))
                                    );
                                  }}
                                  title={msg.read ? 'Mark unread' : 'Mark read'}
                                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-cyan-200"
                                >
                                  <MailOpen className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={async () => {
                                    await adminDeleteMessage(token, msg.id);
                                    setMessages((prev) => prev.filter((m) => m.id !== msg.id));
                                    showToast(`Deleted message #${msg.id}`);
                                  }}
                                  title="Delete message"
                                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-rose-400 hover:text-rose-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                            <p className="mt-3 text-sm leading-relaxed text-slate-300">
                              {msg.message}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {tab === 'profile' && (
                    <form onSubmit={handleSaveProfile} className="space-y-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs text-slate-400">Role Title</label>
                          <input
                            type="text"
                            required
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs text-slate-400">
                            Availability Badge
                          </label>
                          <input
                            type="text"
                            required
                            value={availability}
                            onChange={(e) => setAvailability(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs text-slate-400">Email</label>
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs text-slate-400">Phone</label>
                          <input
                            type="text"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs text-slate-400">Tagline</label>
                        <input
                          type="text"
                          required
                          value={tagline}
                          onChange={(e) => setTagline(e.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-xs text-slate-400">
                          Professional Summary
                        </label>
                        <textarea
                          rows={4}
                          required
                          value={summary}
                          onChange={(e) => setSummary(e.target.value)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                        />
                      </div>

                      <button
                        type="submit"
                        className="rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-semibold text-slate-950"
                      >
                        Save Profile Changes
                      </button>
                    </form>
                  )}

                  {tab === 'projects' && (
                    <div className="space-y-8">
                      <div className="space-y-3">
                        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-300">
                          Published Projects
                        </h3>
                        {portfolio.projects.map((proj) => (
                          <div
                            key={proj.id}
                            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                          >
                            <div>
                              <div className="font-display text-sm font-bold text-white">
                                {proj.title}
                              </div>
                              <div className="text-xs text-slate-400">{proj.subtitle}</div>
                            </div>
                            <button
                              onClick={async () => {
                                const updated = await adminDeleteProject(token, proj.id);
                                onPortfolioUpdated(updated);
                                showToast(`Removed project: ${proj.title}`);
                              }}
                              className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:border-rose-400 hover:text-rose-300"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <form
                        onSubmit={handleAddProject}
                        className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/60 p-5"
                      >
                        <h3 className="font-display flex items-center gap-2 text-sm font-bold text-white">
                          <Plus className="h-4 w-4 text-cyan-300" />
                          Add New Project
                        </h3>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <input
                            type="text"
                            required
                            value={projTitle}
                            onChange={(e) => setProjTitle(e.target.value)}
                            placeholder="Project Title"
                            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                          />
                          <input
                            type="text"
                            required
                            value={projSubtitle}
                            onChange={(e) => setProjSubtitle(e.target.value)}
                            placeholder="Short Subtitle"
                            className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                          />
                        </div>

                        <input
                          type="text"
                          required
                          value={projTechs}
                          onChange={(e) => setProjTechs(e.target.value)}
                          placeholder="Technologies (comma-separated, e.g. Python, FastAPI, React.js)"
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                        />

                        <textarea
                          rows={3}
                          required
                          value={projHighlights}
                          onChange={(e) => setProjHighlights(e.target.value)}
                          placeholder="Key highlights (one per line)"
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                        />

                        <button
                          type="submit"
                          className="rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-semibold text-slate-950"
                        >
                          Publish Project
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
