
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email.trim(), password);
      navigate("/chat");
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "We couldn't sign you in. Please check your details and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f8fc] text-slate-900">
      <div className="grid min-h-screen lg:grid-cols-[1.02fr_0.98fr]">

        {/* Brand and product panel */}
        <section className="relative hidden overflow-hidden bg-[#10213b] px-10 py-10 text-white lg:flex lg:flex-col xl:px-16 xl:py-12">
          <div className="pointer-events-none absolute -left-32 -top-32 h-[460px] w-[460px] rounded-full bg-blue-500/20 blur-[110px]" />
          <div className="pointer-events-none absolute -bottom-40 -right-24 h-[520px] w-[520px] rounded-full bg-indigo-500/20 blur-[120px]" />
          <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:48px_48px]" />

          <div className="relative z-10 flex items-center justify-between">
            <Link to="/" className="flex w-fit items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500 shadow-lg shadow-blue-950/30">
                <Bot size={25} />
              </div>
              <div>
                <div className="text-xl font-extrabold tracking-tight">
                  Nuvqora <span className="font-medium text-blue-300">AI</span>
                </div>
                <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                  Intelligent support platform
                </p>
              </div>
            </Link>

            <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-blue-200">
              Workspace access
            </span>
          </div>

          <div className="relative z-10 my-auto max-w-2xl py-14">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/10 px-4 py-2 text-xs font-semibold text-blue-200">
              <Sparkles size={14} />
              A smarter way to support your customers
            </div>

            <h1 className="max-w-xl text-5xl font-bold leading-[1.12] tracking-tight xl:text-[60px]">
              Every conversation
              <span className="mt-2 block text-blue-300">
                deserves a better answer.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-slate-300">
              Bring customer conversations and business knowledge together
              in one intelligent workspace. Give your team the tools to
              respond with clarity and confidence.
            </p>

            <div className="mt-9 grid max-w-lg grid-cols-2 gap-3">
              {[
                {
                  icon: MessageSquareText,
                  title: "AI conversations",
                  description: "Assist customers with clarity",
                },
                {
                  icon: ShieldCheck,
                  title: "Knowledge grounded",
                  description: "Answers backed by sources",
                },
                {
                  icon: Users,
                  title: "Team workspace",
                  description: "Keep support organized",
                },
                {
                  icon: Zap,
                  title: "Faster assistance",
                  description: "Reduce repetitive work",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-white/10 bg-white/[0.055] p-4 backdrop-blur-sm"
                  >
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-400/15 text-blue-200">
                      <Icon size={18} />
                    </div>
                    <p className="text-sm font-semibold text-white">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Product preview */}
            <div className="mt-9 max-w-lg rounded-2xl border border-white/10 bg-[#182d4b]/90 p-5 shadow-2xl shadow-black/20">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 text-white">
                    <Bot size={21} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Nuvqora Assistant</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Ready to assist
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-300/15 bg-emerald-300/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-200">
                  Online
                </span>
              </div>

              <div className="space-y-3">
                <div className="ml-auto max-w-[82%] rounded-xl rounded-br-sm bg-blue-600 px-4 py-3 text-xs leading-5 text-white">
                  Can you help me find information about a service?
                </div>
                <div className="max-w-[90%] rounded-xl rounded-bl-sm border border-white/10 bg-white/[0.06] px-4 py-3 text-xs leading-5 text-slate-200">
                  Certainly. I can help you explore available information
                  and guide you to the right answer.
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-[11px] text-slate-400">
                <ShieldCheck size={14} className="text-blue-300" />
                Your workspace. Your knowledge. Your conversations.
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-[11px] text-slate-400">
            <span>© {new Date().getFullYear()} Nuvqora AI. All rights reserved.</span>
            <span>Intelligent customer support</span>
          </div>
        </section>

        {/* Login form panel */}
        <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-100/70 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-indigo-100/60 blur-[110px]" />

          <div className="relative z-10 w-full max-w-[440px]">
            <div className="mb-12 flex items-center justify-between lg:hidden">
              <Link to="/" className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <Bot size={23} />
                </div>
                <span className="text-xl font-extrabold tracking-tight">
                  Nuvqora <span className="font-medium text-blue-600">AI</span>
                </span>
              </Link>
              <Link
                to="/"
                className="text-xs font-semibold text-slate-500 transition hover:text-blue-600"
              >
                Home
              </Link>
            </div>

            <div className="mb-8">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
                <LockKeyhole size={22} />
              </div>

              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                Welcome back
              </p>

              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-[38px]">
                Sign in to Nuvqora
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-500">
                Access your workspace and continue managing customer
                conversations with intelligent support.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>

                <div className="group flex h-[52px] items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 shadow-sm transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                  <Mail
                    size={18}
                    className="shrink-0 text-slate-400 transition group-focus-within:text-blue-600"
                  />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="name@company.com"
                    className="h-full w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="text-sm font-semibold text-slate-700"
                  >
                    Password
                  </label>
                </div>

                <div className="group flex h-[52px] items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 shadow-sm transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                  <LockKeyhole
                    size={18}
                    className="shrink-0 text-slate-400 transition group-focus-within:text-blue-600"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className="h-full w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-lg shadow-blue-600/15 transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-blue-600/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in to your workspace
                    <ArrowRight
                      size={17}
                      className="transition group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[10px] font-bold tracking-[0.15em] text-slate-400">
                NEW TO Nuvqora?
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <Link
              to="/register"
              className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              Create an account
              <ArrowRight size={16} />
            </Link>

            <div className="mt-8 flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white/70 px-4 py-3 text-xs text-slate-500">
              <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
              Secure access to your Nuvqora AI workspace
            </div>

            <p className="mt-8 text-center text-[11px] leading-5 text-slate-400">
              By continuing, you agree to use Nuvqora responsibly.
            </p>

            <Link
              to="/"
              className="mt-5 block text-center text-xs font-semibold text-slate-500 transition hover:text-blue-700"
            >
              <span aria-hidden="true">←</span> Back to homepage
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
