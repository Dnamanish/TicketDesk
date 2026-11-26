import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Ticket, Send, LoaderCircle } from "lucide-react";
import api from "../services/api";

export default function CreateTicket() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    priority: "medium",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/tickets", form);

      // Redirect to the newly created ticket
      navigate(`/tickets/${response.data.ticket._id}`);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to create ticket. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f8fc]">
      {/* Header */}
      <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <Ticket size={19} className="text-indigo-600" />
          TicketDesk
        </div>
      </header>

      {/* Form */}
      <main className="mx-auto max-w-[720px] px-5 py-10 sm:px-8">
        <div className="mb-7">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-400">
            Support / New Request
          </p>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Create a Ticket
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Describe your issue and our support team will look into it.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          {/* Title */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-slate-800">
              Ticket Title
            </label>

            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Briefly describe your issue"
              required
              maxLength={120}
              className="w-full rounded-lg border border-slate-200 px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50"
            />
          </div>

          {/* Category */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-slate-800">
              Category
            </label>

            <input
              type="text"
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g. Technical, Billing, Account"
              required
              className="w-full rounded-lg border border-slate-200 px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50"
            />
          </div>

          {/* Description */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-slate-800">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Explain the issue in detail. Include any steps you've already tried..."
              required
              rows={6}
              className="w-full resize-y rounded-lg border border-slate-200 px-3.5 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50"
            />

            <p className="mt-2 text-xs text-slate-400">
              Provide enough information to help us understand your issue.
            </p>
          </div>

          {/* Priority */}
          <div className="mb-8">
            <label className="mb-2 block text-sm font-medium text-slate-800">
              Priority
            </label>

            <select
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            <p className="mt-2 text-xs text-slate-400">
              Select the urgency of your support request.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Link
              to="/dashboard"
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Send size={16} />
                  Submit Ticket
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
