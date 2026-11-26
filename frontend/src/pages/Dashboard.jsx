import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Ticket,
  Plus,
  LogOut,
  Search,
  CircleHelp,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";
import api from "../services/api";

const statusStyles = {
  open: "bg-indigo-100 text-indigo-700",
  "in-progress": "bg-orange-100 text-orange-700",
  resolved: "bg-emerald-100 text-emerald-700",
  closed: "bg-slate-100 text-slate-600",
};

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-orange-50 text-orange-700",
  high: "bg-red-50 text-red-600",
};

const formatStatus = (status) =>
  status.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());

export default function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [userResponse, ticketResponse] = await Promise.all([
          api.get("/auth/me"),
          api.get("/tickets"),
        ]);

        setUser(userResponse.data.user);
        setTickets(ticketResponse.data);
      } catch (err) {
        if (err.response?.status === 401) {
          navigate("/login");
          return;
        }

        setError("Unable to load dashboard. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  const stats = useMemo(
    () => [
      { label: "Total Tickets", value: tickets.length },
      {
        label: "Open",
        value: tickets.filter((t) => t.status === "open").length,
      },
      {
        label: "In Progress",
        value: tickets.filter((t) => t.status === "in-progress").length,
      },
      {
        label: "Resolved",
        value: tickets.filter((t) => t.status === "resolved").length,
      },
    ],
    [tickets],
  );

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchesStatus = filter === "all" || ticket.status === filter;

      const matchesPriority =
        priorityFilter === "all" || ticket.priority === priorityFilter;

      const matchesSearch =
        ticket.title.toLowerCase().includes(search.toLowerCase()) ||
        ticket.category.toLowerCase().includes(search.toLowerCase());

      return matchesStatus && matchesPriority && matchesSearch;
    });
  }, [tickets, search, filter, priorityFilter]);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      navigate("/login");
    } catch {
      setError("Unable to log out. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        <LoaderCircle className="animate-spin mr-2" size={20} />
        Loading dashboard...
      </div>
    );
  }

  const isAdmin = user?.role === "admin";

  return (
    <div className="min-h-screen bg-[#f8f8fc] text-slate-900">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 border-r border-slate-200 bg-white md:flex md:flex-col">
        <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Ticket size={18} />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            TicketDesk
          </span>
        </div>

        <div className="px-4 pt-8">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            <Link
              to="/dashboard"
              className="flex items-center gap-3 rounded-lg bg-indigo-50 px-3 py-2.5 text-sm font-medium text-indigo-700"
            >
              <LayoutDashboard size={18} />
              Dashboard
            </Link>

            <Link
              to="/my-tickets"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
            >
              <Ticket size={18} />
              {isAdmin ? "All Tickets" : "My Tickets"}
            </Link>

            {!isAdmin && (
              <Link
                to="/tickets/create"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
              >
                <Plus size={18} />
                Create Ticket
              </Link>
            )}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-100 p-4">
          <div className="mb-4 flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
              {user?.name?.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user?.name}</p>
              <p className="text-xs capitalize text-slate-500">{user?.role}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-50 hover:text-red-600"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="md:ml-60">
        {/* Top navigation */}
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            Workspace
            <ChevronRight size={15} />
            <span className="font-medium text-slate-900">Overview</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-500 sm:block">
              {user?.email}
            </span>
            <CircleHelp size={19} className="text-slate-400" />
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
          {/* Page heading */}
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                Good to see you, {user?.name?.split(" ")[0]}
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                {isAdmin
                  ? "Here's an overview of support requests across your workspace."
                  : "Here's an overview of your support requests."}
              </p>
            </div>

            {!isAdmin && (
              <Link
                to="/tickets/create"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
              >
                <Plus size={17} />
                Create Ticket
              </Link>
            )}
          </div>

          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Statistics */}
          <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="mt-3 text-2xl font-semibold tracking-tight">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {/* Ticket table */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-4 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
              {/* Status filters */}
              <div className="flex flex-wrap gap-1 rounded-lg bg-slate-50 p-1">
                {[
                  { label: "All", value: "all" },
                  { label: "Open", value: "open" },
                  { label: "In Progress", value: "in-progress" },
                  { label: "Resolved", value: "resolved" },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => setFilter(item.value)}
                    className={`rounded-md px-3 py-2 text-xs font-medium transition ${
                      filter === item.value
                        ? "bg-white text-indigo-700 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Priority filter and search */}
              <div className="flex flex-col gap-3 sm:flex-row lg:w-auto">
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
                >
                  <option value="all">All Priorities</option>
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>

                <div className="relative w-full lg:max-w-xs">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search tickets..."
                    className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-400"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">Ticket</th>
                    <th className="px-5 py-4 font-medium">Category</th>
                    <th className="px-5 py-4 font-medium">Priority</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    {isAdmin && (
                      <th className="px-5 py-4 font-medium">Requester</th>
                    )}
                    <th className="px-5 py-4 font-medium">Created</th>
                    <th className="px-5 py-4 font-medium">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredTickets.map((ticket) => (
                    <tr
                      key={ticket._id}
                      onClick={() => navigate(`/tickets/${ticket._id}`)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          navigate(`/tickets/${ticket._id}`);
                        }
                      }}
                      tabIndex={0}
                      role="link"
                      aria-label={`View ticket: ${ticket.title}`}
                      className="cursor-pointer transition-colors hover:bg-indigo-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
                    >
                      <td className="max-w-[340px] px-5 py-4">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {ticket.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          #{ticket._id.slice(-6).toUpperCase()}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {ticket.category}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${priorityStyles[ticket.priority]}`}
                        >
                          {ticket.priority}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[ticket.status]}`}
                        >
                          {formatStatus(ticket.status)}
                        </span>
                      </td>

                      {isAdmin && (
                        <td className="px-5 py-4 text-sm text-slate-600">
                          {ticket.createdBy?.name || "Unknown"}
                        </td>
                      )}

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                        {new Date(ticket.createdAt).toLocaleDateString()}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => navigate(`/tickets/${ticket._id}`)}
                          className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredTickets.length === 0 && (
                    <tr>
                      <td
                        colSpan={isAdmin ? 7 : 6}
                        className="px-5 py-14 text-center"
                      >
                        <Ticket
                          className="mx-auto mb-3 text-slate-300"
                          size={28}
                        />

                        <p className="text-sm font-medium text-slate-700">
                          No tickets found
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Try another filter or create a new ticket.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
              Showing {filteredTickets.length} of {tickets.length} tickets
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
