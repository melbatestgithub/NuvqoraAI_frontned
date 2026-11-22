
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
  BookOpen,
  MessageSquareText,
  Zap,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordValid = password.length >= 8;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!passwordValid) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      await register(email.trim(), fullName.trim(), password);
      navigate("/chat");
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          "We couldn't create your account. Please try again."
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
              Get started
            </span>
          </div>

          <div className="relative z-10 my-auto max-w-2xl py-14">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/10 px-4 py-2 text-xs font-semibold text-blue-200">
              <Sparkles size={14} />
              Your intelligent workspace starts here
            </div>

            <h1 className="max-w-xl text-5xl font-bold leading-[1.12] tracking-tight xl:text-[60px]">
              Make every
              <span className="mt-2 block text-blue-300">
                customer interaction count.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-slate-300">
              Create your Nuvqora AI account and bring conversations,
              business knowledge, and intelligent assistance into one
              organized workspace.
            </p>

            <div className="mt-9 space-y-4">
              {[
                {
                  icon: MessageSquareText,
                  title: "AI-powered conversations",
                  description: "Interact with an assistant designed to help.",
                },
                {
                  icon: BookOpen,
                  title: "Your own knowledge base",
                  description: "Upload documents and make information useful.",
                },
                {
                  icon: Zap,
                  title: "A more organized workflow",
                  description: "Keep your support activities in one place.",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-4 rounded-xl border border-white/10 bg-white/[0.045] p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-400/15 text-blue-200">
                      <Icon size={19} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        {item.description}
                      </p>
                    </div>
                    <Check
                      size={17}
                      className="ml-auto mt-1 shrink-0 text-emerald-300"
                    />
                  </div>
                );
              })}
            </div>

            {/* Workspace preview */}
            <div className="mt-9 max-w-lg rounded-2xl border border-white/10 bg-[#182d4b]/90 p-5 shadow-2xl shadow-black/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-400">
                    YOUR WORKSPACE
                  </p>
                  <p className="mt-1 text-base font-bold text-white">
                    Everything in one place
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-200">
                  <Bot size={22} />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                {[
                  { icon: MessageSquareText, label: "Conversations" },
                  { icon: BookOpen, label: "Knowledge" },
                  { icon: ShieldCheck, label: "Secure access" },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="rounded-xl border border-white/10 bg-white/[0.045] p-3 text-center"
                    >
                      <Icon size={19} className="mx-auto text-blue-200" />
                      <p className="mt-2 text-[10px] font-medium text-slate-300">
                        {item.label}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-4 text-[11px] text-slate-400">
                <ShieldCheck size={14} className="text-emerald-300" />
                A workspace built around your support needs.
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-[11px] text-slate-400">
            <span>© {new Date().getFullYear()} Nuvqora AI. All rights reserved.</span>
            <span>Intelligent customer support</span>
          </div>
        </section>

        {/* Registration form panel */}
        <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
          <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-100/70 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-indigo-100/60 blur-[110px]" />

          <div className="relative z-10 w-full max-w-[440px]">
            <div className="mb-9 flex items-center justify-between lg:hidden">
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

            <div className="mb-7">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
                <Sparkles size={22} />
              </div>

              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                Create your workspace
              </p>

              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-[38px]">
                Get started with Nuvqora
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-500">
                Set up your account to access your AI-powered customer
                support workspace.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="register-name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Full name
                </label>

                <div className="group flex h-[52px] items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 shadow-sm transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                  <UserRound
                    size={18}
                    className="shrink-0 text-slate-400 transition group-focus-within:text-blue-600"
                  />
                  <input
                    id="register-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Enter your full name"
                    className="h-full w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="register-email"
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
                    id="register-email"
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
                <label
                  htmlFor="register-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="group flex h-[52px] items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 shadow-sm transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                  <LockKeyhole
                    size={18}
                    className="shrink-0 text-slate-400 transition group-focus-within:text-blue-600"
                  />
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Create a password"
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

                <div className="mt-3 flex items-center gap-3">
                  <div className="flex flex-1 gap-1">
                    {[0, 1, 2, 3].map((segment) => (
                      <div
                        key={segment}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          password.length === 0
                            ? "bg-slate-200"
                            : passwordValid
                              ? "bg-emerald-500"
                              : password.length >= 4 && segment < 2
                                ? "bg-amber-400"
                                : "bg-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                  <span
                    className={`text-[11px] font-medium ${
                      passwordValid ? "text-emerald-600" : "text-slate-400"
                    }`}
                  >
                    {passwordValid ? "Requirement met" : "At least 8 characters"}
                  </span>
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
                className="group mt-2 flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-lg shadow-blue-600/15 transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-blue-600/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Creating your account...
                  </>
                ) : (
                  <>
                    Create your account
                    <ArrowRight
                      size={17}
                      className="transition group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white/70 p-4">
              <ShieldCheck
                size={17}
                className="mt-0.5 shrink-0 text-emerald-600"
              />
              <p className="text-xs leading-5 text-slate-500">
                Your account gives you access to your Nuvqora AI workspace.
                Keep your sign-in details private and secure.
              </p>
            </div>

            <p className="mt-7 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-blue-700 transition hover:text-blue-800"
              >
                Sign in
              </Link>
            </p>

            <Link
              to="/"
              className="mt-6 block text-center text-xs font-semibold text-slate-500 transition hover:text-blue-700"
            >
              <span aria-hidden="true">←</span> Back to homepage
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
