
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Ticket,
  ArrowRight,
  ShieldCheck,
  MessageSquare,
  Activity,
  Clock3,
  LoaderCircle,
} from "lucide-react";
import api from "../services/api";

export default function Home() {
  const navigate = useNavigate();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        await api.get("/auth/me");
        navigate("/dashboard", { replace: true });
      } catch (err) {
        if (err.response?.status !== 401) {
          console.error("Unable to verify session:", err);
        }
      } finally {
        setCheckingAuth(false);
      }
    };

    checkAuth();
  }, [navigate]);

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        <LoaderCircle className="mr-2 animate-spin" size={20} />
        Loading TicketDesk...
      </div>
    );
  }

  const features = [
    {
      icon: Ticket,
      title: "Ticket Management",
      description:
        "Create, organize and track support requests from one place.",
    },
    {
      icon: ShieldCheck,
      title: "Priority Control",
      description:
        "Keep important requests visible with clear priority levels.",
    },
    {
      icon: MessageSquare,
      title: "Team Communication",
      description:
        "Discuss issues through comments between users and administrators.",
    },
    {
      icon: Activity,
      title: "Activity Tracking",
      description:
        "Follow ticket updates and see a history of important actions.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navigation */}
      <header className="border-b border-slate-100">
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Ticket size={21} />
            </div>
            <span className="text-xl font-bold tracking-tight">
              TicketDesk
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Log in
            </Link>

            <Link
              to="/register"
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <main>
        <section className="relative overflow-hidden bg-[#f8f8fc]">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-2 lg:px-8 lg:py-32">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-xs font-medium text-indigo-700">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                Simple support management
              </span>

              <h1 className="mt-7 max-w-xl text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Support requests,
                <span className="text-indigo-600"> organized.</span>
              </h1>

              <p className="mt-6 max-w-lg text-base leading-7 text-slate-500">
                Manage support tickets, track progress and keep every
                conversation organized with TicketDesk.
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  Get Started
                  <ArrowRight size={17} />
                </Link>

                <Link
                  to="/login"
                  className="rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Sign In
                </Link>
              </div>

              <div className="mt-10 flex items-center gap-3 text-sm text-slate-500">
                <ShieldCheck size={18} className="text-emerald-600" />
                Secure access with role-based permissions
              </div>
            </div>

            {/* Dashboard preview */}
            <div className="relative">
              <div className="absolute -inset-5 rounded-3xl bg-indigo-100/60 blur-3xl" />

              <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-7">
                <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Workspace Overview
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Your support dashboard
                    </p>
                  </div>

                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <Ticket size={18} />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  {[
                    { label: "Open", value: "12" },
                    { label: "In Progress", value: "08" },
                    { label: "Resolved", value: "24" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl bg-slate-50 p-3"
                    >
                      <p className="text-xl font-bold text-slate-900">
                        {item.value}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-7">
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-800">
                      Recent Tickets
                    </p>
                    <span className="text-xs text-indigo-600">
                      Ticket overview
                    </span>
                  </div>

                  {[
                    {
                      title: "Unable to access account",
                      category: "Account",
                      status: "Open",
                      color: "bg-indigo-100 text-indigo-700",
                    },
                    {
                      title: "Payment confirmation issue",
                      category: "Billing",
                      status: "In Progress",
                      color: "bg-orange-100 text-orange-700",
                    },
                    {
                      title: "Update profile information",
                      category: "General",
                      status: "Resolved",
                      color: "bg-emerald-100 text-emerald-700",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-center justify-between gap-3 border-t border-slate-100 py-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {item.category}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${item.color}`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex items-center gap-2 rounded-lg bg-indigo-50 p-3 text-xs text-indigo-700">
                  <Clock3 size={15} />
                  Track every request from creation to resolution.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
              What TicketDesk offers
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
              Everything in one workspace
            </h2>
            <p className="mt-4 text-sm leading-6 text-slate-500">
              A straightforward way to manage support requests and keep
              everyone on the same page.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon size={21} />
                  </div>

                  <h3 className="mt-5 text-base font-semibold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="px-6 pb-20">
          <div className="mx-auto max-w-7xl rounded-2xl bg-indigo-600 px-6 py-14 text-center sm:px-12">
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Ready to organize your support?
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-indigo-100">
              Get started with TicketDesk and manage your support requests
              from one place.
            </p>

            <Link
              to="/register"
              className="mt-7 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              Create an Account
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-100">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-7 text-sm text-slate-400 sm:flex-row lg:px-8">
          <div className="flex items-center gap-2 font-semibold text-slate-600">
            <Ticket size={17} className="text-indigo-600" />
            TicketDesk
          </div>
          <p>Support requests, organized.</p>
        </div>
      </footer>
    </div>
  );
}
