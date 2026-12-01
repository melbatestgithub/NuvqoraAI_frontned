
import { useState,useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  FileText,
  Headphones,
  Menu,
  MessageCircle,
  MessageSquare,
  Network,
  ShieldCheck,
  Sparkles,
  Target,
  Workflow,
  X,
  Zap,
  BarChart3,
  Database,
  Clock3,
} from "lucide-react";
const preloadGuestChat = () => {
  import("./GuestChat");
};
import { wakeBackend } from "../api/wakeBackend";
function Brand() {
  return (
    <Link to="/" className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
        <Bot size={23} strokeWidth={2.2} />
      </div>
      <div>
        <span className="text-xl font-extrabold tracking-tight text-slate-900">
          Nuvqora
        </span>
        <span className="ml-1 text-xl font-medium tracking-tight text-blue-600">
          AI
        </span>
      </div>
    </Link>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  description: string;
  align?: "center" | "left";
}) {
  return (
    <div
      className={`${
        align === "center" ? "mx-auto text-center" : "text-left"
      } max-w-3xl`}
    >
      <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
        <Sparkles size={14} />
        {eyebrow}
      </span>
      <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      <p className="mt-5 text-base leading-8 text-slate-500 sm:text-lg">
        {description}
      </p>
    </div>
  );
}

function ProductPreview() {
  return (
    <div className="relative w-full">
      <div className="absolute -inset-5 rounded-[2rem] bg-blue-200/40 blur-3xl" />

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Bot size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Nuvqora Assistant</p>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-xs text-slate-500">Online and ready</span>
              </div>
            </div>
          </div>
          <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
            AI Support
          </span>
        </div>

        <div className="space-y-6 bg-slate-50/80 px-5 py-7 sm:px-7 sm:py-9">
          <div className="flex justify-end">
            <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-blue-600 px-5 py-3.5 text-sm leading-6 text-white shadow-lg shadow-blue-600/10">
              Hello! I would like to know more about your services.
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Bot size={19} />
            </div>
            <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <p className="text-sm leading-7 text-slate-700">
                Hello! Welcome. I'd be happy to help you. I can answer
                questions about our services, explain how everything works,
                and guide you through the next steps.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">
                  Explore services
                </span>
                <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600">
                  Contact support
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-blue-600 px-5 py-3.5 text-sm leading-6 text-white">
              Can I get help at any time?
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Bot size={19} />
            </div>
            <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <p className="text-sm leading-7 text-slate-700">
                Absolutely! Nuvqora is designed to provide helpful responses
                whenever your customers need assistance.
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                <Sparkles size={13} className="text-blue-500" />
                Generated by Nuvqora AI
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 bg-white p-4 sm:p-5">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <span className="flex-1 text-sm text-slate-400">
              Ask Nuvqora anything...
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
              <ArrowRight size={18} />
            </div>
          </div>
          <p className="mt-3 text-center text-[10px] text-slate-400">
            AI responses should be reviewed for important decisions.
          </p>
        </div>
      </div>

      <div className="absolute -bottom-7 -left-5 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:flex lg:-left-10">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 size={23} />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900">Always available</p>
          <p className="mt-0.5 text-xs text-slate-500">
            Intelligent customer support
          </p>
        </div>
      </div>

      <div className="absolute -right-5 -top-6 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:flex lg:-right-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Zap size={21} />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900">AI powered</p>
          <p className="text-xs text-slate-500">Context-aware responses</p>
        </div>
      </div>
    </div>
  );
}

const features = [
  {
    icon: BrainCircuit,
    title: "Intelligent AI Conversations",
    description:
      "Understand customer questions and deliver relevant, natural responses with an AI assistant designed for customer support.",
  },
  {
    icon: Database,
    title: "Knowledge-Based Answers",
    description:
      "Connect your business documents and information so Nuvqora can respond using your organization's knowledge.",
  },
  {
    icon: Clock3,
    title: "Always Available",
    description:
      "Give customers access to assistance whenever they need it, reducing delays and improving the support experience.",
  },
  {
    icon: Workflow,
    title: "Context-Aware Support",
    description:
      "Maintain conversation context to make interactions more relevant and help customers get meaningful answers.",
  },
  {
    icon: ShieldCheck,
    title: "Reliable Information",
    description:
      "Ground responses in available knowledge and acknowledge when more information or human assistance is required.",
  },
  {
    icon: BarChart3,
    title: "Centralized Management",
    description:
      "Manage your knowledge resources and customer conversations from one organized workspace.",
  },
];

const steps = [
  {
    number: "01",
    title: "Add your knowledge",
    description:
      "Upload your business documents and information to build a knowledge foundation for your assistant.",
    icon: FileText,
  },
  {
    number: "02",
    title: "Let Nuvqora understand",
    description:
      "Nuvqora processes your knowledge and uses it to provide context-aware answers to customer questions.",
    icon: BrainCircuit,
  },
  {
    number: "03",
    title: "Support your customers",
    description:
      "Give customers a simple way to ask questions and receive helpful assistance through AI conversations.",
    icon: MessageCircle,
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);

useEffect(() => {
  wakeBackend();
}, []);
  return (
    <div className="min-h-screen w-full overflow-hidden bg-white text-slate-900">
      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] w-full max-w-[1800px] items-center justify-between px-5 sm:px-10 lg:px-16 xl:px-20 2xl:px-24">
          <Brand />

          <nav className="hidden items-center gap-9 lg:flex">
            <a
              href="#features"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              How it works
            </a>
            <a
              href="#knowledge"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              Knowledge Base
            </a>
            <a
              href="#about"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              About
            </a>
          </nav>

         <div className="hidden items-center gap-3 lg:flex">
  {/* Chat Now */}
<button
  type="button"
  onMouseEnter={preloadGuestChat}
  onFocus={preloadGuestChat}
  onTouchStart={preloadGuestChat}
  onClick={() => navigate("/guest-chat")}
  className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100"
>
  <MessageCircle size={17} />
  Chat as Guest
</button>

  {/* Sign In */}
  <Link
    to="/login"
    className="px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:text-blue-600"
  >
    Sign in
  </Link>

  {/* Get Started */}
  <Link
    to="/register"
    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
  >
    Get started
    <ArrowRight size={16} />
  </Link>
</div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-5 py-5 shadow-lg lg:hidden">
            <nav className="flex flex-col gap-4">
              <a onClick={closeMenu} href="#features" className="text-sm font-medium text-slate-700">
                Features
              </a>
              <a onClick={closeMenu} href="#how-it-works" className="text-sm font-medium text-slate-700">
                How it works
              </a>
              <a onClick={closeMenu} href="#knowledge" className="text-sm font-medium text-slate-700">
                Knowledge Base
              </a>
              <a onClick={closeMenu} href="#about" className="text-sm font-medium text-slate-700">
                About
              </a>
              <div className="mt-2 flex flex-col gap-3 border-t border-slate-100 pt-4">
                <Link onClick={closeMenu} to="/login" className="text-sm font-semibold text-slate-700">
                  Sign in
                </Link>
                <Link
                  onClick={closeMenu}
                  to="/register"
                  className="rounded-xl bg-blue-600 px-5 py-3 text-center text-sm font-semibold text-white"
                >
                  Get started
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="w-full">
        {/* Hero */}
        <section className="relative w-full overflow-hidden bg-gradient-to-br from-white via-blue-50/50 to-slate-50">
          <div className="pointer-events-none absolute -right-40 top-0 h-[600px] w-[600px] rounded-full bg-blue-200/20 blur-3xl" />
          <div className="pointer-events-none absolute -left-40 bottom-0 h-[400px] w-[400px] rounded-full bg-indigo-100/30 blur-3xl" />

          <div className="relative mx-auto grid min-h-[680px] w-full max-w-[1800px] grid-cols-1 items-center gap-16 px-5 py-20 sm:px-10 lg:grid-cols-2 lg:gap-16 lg:px-16 lg:py-28 xl:px-20 2xl:px-24">
            <div className="relative z-10 max-w-3xl">
              <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2.5 shadow-sm">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <Sparkles size={14} />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700 sm:text-sm">
                  AI-powered customer support
                </span>
              </div>

              <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl xl:text-7xl">
                Customer support,
                <span className="block text-blue-600">
                  made intelligent.
                </span>
              </h1>

              <p className="mt-8 max-w-2xl text-lg leading-8 text-slate-600 sm:text-xl sm:leading-9">
                Meet Nuvqora, your AI-powered customer support assistant. Give
                customers helpful answers, make business knowledge accessible,
                and create better support experiences through intelligent
                conversations.
              </p>

              <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => navigate("/guest-chat")}
                  className="inline-flex items-center justify-center gap-3 rounded-xl bg-blue-600 px-7 py-4 text-base font-bold text-white shadow-xl shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
                >
                  Chat with Nuvqora
                  <ArrowRight size={19} />
                </button>

                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-7 py-4 text-base font-bold text-slate-800 transition hover:border-blue-300 hover:bg-blue-50"
                >
                  Create an account
                  <ChevronRight size={19} />
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4 text-sm text-slate-500">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-emerald-500" />
                  AI-powered conversations
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-emerald-500" />
                  Knowledge-based answers
                </div>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-2xl lg:ml-auto lg:mr-0 lg:max-w-none">
              <ProductPreview />
            </div>
          </div>
        </section>

        {/* Value proposition strip */}
        <section className="w-full border-y border-slate-200 bg-white">
          <div className="mx-auto grid w-full max-w-[1800px] grid-cols-1 divide-y divide-slate-100 px-5 sm:grid-cols-2 sm:px-10 sm:divide-y-0 lg:grid-cols-4 lg:px-16 xl:px-20 2xl:px-24">
            {[
              {
                icon: BrainCircuit,
                title: "Intelligent responses",
                subtitle: "AI-powered assistance",
              },
              {
                icon: Database,
                title: "Business knowledge",
                subtitle: "Your information, connected",
              },
              {
                icon: Headphones,
                title: "Customer-focused",
                subtitle: "Designed around conversations",
              },
              {
                icon: ShieldCheck,
                title: "Responsible support",
                subtitle: "Honest and useful responses",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-center gap-4 px-4 py-7 sm:px-6 lg:border-r lg:border-slate-100 lg:py-9 lg:last:border-r-0"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <item.icon size={23} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="w-full bg-white py-24 sm:py-28 lg:py-32"
        >
          <div className="mx-auto w-full max-w-[1800px] px-5 sm:px-10 lg:px-16 xl:px-20 2xl:px-24">
            <SectionHeading
              eyebrow="Powerful capabilities"
              title="Everything you need for smarter customer support"
              description="Bring AI conversations and business knowledge together in one platform designed to make customer support more accessible and efficient."
            />

            <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {features.map((feature, index) => (
                <div
                  key={feature.title}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-8 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5 lg:p-9"
                >
                  <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-blue-50 opacity-0 blur-2xl transition group-hover:opacity-100" />

                  <div className="relative">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                      <feature.icon size={26} />
                    </div>

                    <p className="mt-8 text-xs font-bold tracking-widest text-blue-600">
                      0{index + 1}
                    </p>

                    <h3 className="mt-3 text-xl font-bold text-slate-900">
                      {feature.title}
                    </h3>

                    <p className="mt-4 text-sm leading-7 text-slate-500">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Knowledge section */}
        <section
          id="knowledge"
          className="w-full overflow-hidden bg-slate-50 py-24 sm:py-28 lg:py-32"
        >
          <div className="mx-auto grid w-full max-w-[1800px] grid-cols-1 items-center gap-16 px-5 sm:px-10 lg:grid-cols-2 lg:gap-24 lg:px-16 xl:px-20 2xl:px-24">
            <div className="relative order-2 lg:order-1">
              <div className="absolute -inset-8 rounded-full bg-blue-100/60 blur-3xl" />

              <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Knowledge resources
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Your business information
                    </p>
                  </div>
                  <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                    Connected
                  </span>
                </div>

                <div className="space-y-3 p-5 sm:p-7">
                  {[
                    {
                      name: "Company Overview.pdf",
                      type: "PDF Document",
                      size: "2.4 MB",
                      icon: FileText,
                    },
                    {
                      name: "Products and Services.pdf",
                      type: "PDF Document",
                      size: "1.8 MB",
                      icon: FileText,
                    },
                    {
                      name: "Customer Support Guide.txt",
                      type: "Text Document",
                      size: "640 KB",
                      icon: FileText,
                    },
                  ].map((file) => (
                    <div
                      key={file.name}
                      className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                        <file.icon size={21} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {file.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {file.type}
                        </p>
                      </div>
                      <span className="hidden text-xs text-slate-400 sm:block">
                        {file.size}
                      </span>
                      <CheckCircle2
                        size={18}
                        className="shrink-0 text-emerald-500"
                      />
                    </div>
                  ))}
                </div>

                <div className="mx-5 mb-5 rounded-xl bg-blue-50 p-5 sm:mx-7 sm:mb-7">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                      <BrainCircuit size={21} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-blue-900">
                        Knowledge-powered AI
                      </p>
                      <p className="mt-1 text-xs text-blue-700">
                        Helping Nuvqora answer with your information
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <SectionHeading
                eyebrow="Your knowledge, connected"
                title="Make your business knowledge work smarter"
                description="Nuvqora can use your uploaded documents as a knowledge source to help answer customer questions with information relevant to your business."
                align="left"
              />

              <div className="mt-10 space-y-6">
                {[
                  {
                    icon: FileText,
                    title: "Upload your documents",
                    description:
                      "Bring your business information together in one knowledge base.",
                  },
                  {
                    icon: Network,
                    title: "Connect knowledge to conversations",
                    description:
                      "Help Nuvqora find relevant information when customers ask questions.",
                  },
                  {
                    icon: Target,
                    title: "Deliver relevant answers",
                    description:
                      "Make business information more accessible through natural conversations.",
                  },
                ].map((item) => (
                  <div key={item.title} className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                      <item.icon size={22} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-7 text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                to="/register"
                className="mt-10 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
              >
                Explore Nuvqora
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="w-full bg-white py-24 sm:py-28 lg:py-32"
        >
          <div className="mx-auto w-full max-w-[1800px] px-5 sm:px-10 lg:px-16 xl:px-20 2xl:px-24">
            <SectionHeading
              eyebrow="Simple workflow"
              title="From business knowledge to helpful conversations"
              description="Start with the information you already have and give customers a more direct way to find answers."
            />

            <div className="relative mt-16 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
              <div className="absolute left-[16%] right-[16%] top-9 hidden border-t-2 border-dashed border-blue-200 md:block" />

              {steps.map((step) => (
                <div
                  key={step.number}
                  className="relative rounded-2xl border border-slate-200 bg-white p-8 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/5 lg:p-10"
                >
                  <div className="relative z-10 flex h-[72px] w-[72px] items-center justify-center rounded-2xl border-4 border-white bg-blue-600 text-white shadow-lg shadow-blue-600/20">
                    <step.icon size={28} />
                  </div>

                  <p className="mt-8 text-sm font-extrabold tracking-widest text-blue-600">
                    STEP {step.number}
                  </p>

                  <h3 className="mt-3 text-xl font-bold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-slate-500">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="w-full bg-slate-50 py-24 sm:py-28">
          <div className="mx-auto grid w-full max-w-[1800px] grid-cols-1 items-center gap-12 px-5 sm:px-10 lg:grid-cols-2 lg:gap-24 lg:px-16 xl:px-20 2xl:px-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                <Sparkles size={14} />
                Built for better support
              </span>

              <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                A smarter way to connect businesses and customers.
              </h2>

              <p className="mt-6 text-base leading-8 text-slate-500 sm:text-lg">
                Nuvqora brings conversational AI and business knowledge together
                to make customer support easier to access. It helps customers
                get answers while giving businesses a more organized way to
                deliver information.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <MessageSquare size={24} />
                </div>
                <h3 className="mt-6 text-lg font-bold text-slate-900">
                  Natural conversations
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">
                  Make it easier for customers to ask questions and receive
                  understandable responses.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:mt-10">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Database size={24} />
                </div>
                <h3 className="mt-6 text-lg font-bold text-slate-900">
                  Connected knowledge
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">
                  Organize your business information and make it accessible to
                  your AI assistant.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative w-full overflow-hidden bg-[#10264b] py-24 sm:py-28 lg:py-32">
          <div className="pointer-events-none absolute -right-32 -top-40 h-[500px] w-[500px] rounded-full bg-blue-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-48 -left-32 h-[500px] w-[500px] rounded-full bg-indigo-500/20 blur-3xl" />

          <div className="relative mx-auto grid w-full max-w-[1800px] grid-cols-1 items-center gap-10 px-5 sm:px-10 lg:grid-cols-[1fr_auto] lg:px-16 xl:px-20 2xl:px-24">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-200">
                <Sparkles size={14} />
                Start a conversation
              </span>

              <h2 className="mt-7 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                Ready to experience smarter customer support?
              </h2>

              <p className="mt-6 max-w-2xl text-base leading-8 text-blue-100/75 sm:text-lg">
                Explore Nuvqora, experience AI-powered conversations, and see how
                connected business knowledge can improve customer support.
              </p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row lg:flex-col xl:flex-row">
              <button
                type="button"
                onClick={() => navigate("/guest-chat")}
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-white px-7 py-4 text-sm font-bold text-blue-900 shadow-xl transition hover:-translate-y-0.5 hover:bg-blue-50"
              >
                Chat with Nuvqora
                <ArrowRight size={18} />
              </button>

              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-3 rounded-xl border border-white/25 bg-white/10 px-7 py-4 text-sm font-bold text-white transition hover:bg-white/15"
              >
                Create an account
                <ChevronRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200 bg-white">
        <div className="mx-auto w-full max-w-[1800px] px-5 py-12 sm:px-10 lg:px-16 xl:px-20 2xl:px-24">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:gap-20">
            <div>
              <Brand />
              <p className="mt-5 max-w-md text-sm leading-7 text-slate-500">
                Intelligent customer support powered by AI and connected
                business knowledge. Helping businesses create better
                conversations with their customers.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Explore
              </h3>
              <div className="mt-5 flex flex-col gap-4">
                <a
                  href="#features"
                  className="text-sm text-slate-500 transition hover:text-blue-600"
                >
                  Features
                </a>
                <a
                  href="#knowledge"
                  className="text-sm text-slate-500 transition hover:text-blue-600"
                >
                  Knowledge Base
                </a>
                <a
                  href="#how-it-works"
                  className="text-sm text-slate-500 transition hover:text-blue-600"
                >
                  How it works
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Get started
              </h3>
              <div className="mt-5 flex flex-col gap-4">
                <Link
                  to="/guest-chat"
                  className="text-sm text-slate-500 transition hover:text-blue-600"
                >
                  Chat with Nuvqora
                </Link>
                <Link
                  to="/login"
                  className="text-sm text-slate-500 transition hover:text-blue-600"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="text-sm text-slate-500 transition hover:text-blue-600"
                >
                  Create account
                </Link>
              </div>
            </div>
          </div>


<div className="mt-12 flex flex-col gap-5 border-t border-slate-100 pt-7 sm:flex-row sm:items-center sm:justify-between">
  <p className="text-xs text-slate-400">
    © {new Date().getFullYear()} Nuvqora AI. All rights reserved.
  </p>

  <p className="text-xs text-slate-400">
    Intelligent conversations. Better customer experiences.
  </p>

  <p className="flex items-center gap-1.5 text-xs text-slate-500">
    Developed with care by
    <a
      href="https://github.com/melbatestgithub"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-semibold text-slate-700 transition hover:text-blue-600"
    >
      Melaku Zeleke
      <ChevronRight size={13} />
    </a>
  </p>
</div>
                    
        </div>
      </footer>
    </div>
  );
}
