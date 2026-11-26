import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Send,
  Clock3,
  User,
  CalendarDays,
  MessageSquare,
  Activity,
  Trash2,
  Pencil,
  LoaderCircle,
  Ticket,
  X,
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

const formatLabel = (value = "") =>
  value.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());

export default function TicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [activities, setActivities] = useState([]);
  const [user, setUser] = useState(null);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(false);

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    category: "",
    status: "",
    priority: "",
  });

  const loadTicket = async () => {
    try {
      const [ticketRes, commentsRes, activityRes, userRes] = await Promise.all([
        api.get(`/tickets/${id}`),
        api.get(`/comments/${id}`),
        api.get(`/activity/${id}`),
        api.get("/auth/me"),
      ]);

      const currentTicket = ticketRes.data;

      setTicket(currentTicket);
      setComments(commentsRes.data);
      setActivities(activityRes.data);
      setUser(userRes.data.user);

      setEditForm({
        title: currentTicket.title,
        description: currentTicket.description,
        category: currentTicket.category,
        status: currentTicket.status,
        priority: currentTicket.priority,
      });
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/login");
        return;
      }

      setError(err.response?.data?.message || "Unable to load ticket details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTicket();
  }, [id]);

  const isAdmin = user?.role === "admin";

  const isOwner =
    ticket?.createdBy?._id === user?._id || ticket?.createdBy === user?._id;

  const canEdit = isAdmin || (isOwner && ticket?.status === "open");
  const canDelete = isAdmin || (isOwner && ticket?.status === "open");

  const startEditing = () => {
    setEditForm({
      title: ticket.title,
      description: ticket.description,
      category: ticket.category,
      status: ticket.status,
      priority: ticket.priority,
    });

    setError("");
    setEditing(true);
  };

  // Save all ticket changes together
  const handleSave = async (e) => {
    e.preventDefault();

    setError("");
    setSaving(true);

    const payload = {
      title: editForm.title,
      description: editForm.description,
      category: editForm.category,
    };

    // Only admins can update status and priority
    if (isAdmin) {
      payload.status = editForm.status;
      payload.priority = editForm.priority;
    }

    try {
      await api.put(`/tickets/${id}`, payload);

      setEditing(false);
      await loadTicket();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save ticket changes.");
    } finally {
      setSaving(false);
    }
  };

  // Add comment
  const handleComment = async (e) => {
    e.preventDefault();

    if (!message.trim()) return;

    setSending(true);
    setError("");

    try {
      await api.post(`/comments/${id}`, {
        message: message.trim(),
      });

      setMessage("");
      await loadTicket();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add comment.");
    } finally {
      setSending(false);
    }
  };

  // Delete ticket
  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this ticket?",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/tickets/${id}`);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete ticket.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        <LoaderCircle className="mr-2 animate-spin" size={20} />
        Loading ticket...
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3">
        <p className="text-slate-600">{error || "Ticket not found."}</p>

        <Link to="/dashboard" className="text-sm text-indigo-600">
          Back to dashboard
        </Link>
      </div>
    );
  }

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

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* Heading */}
        <div className="mb-7">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-400">
            Ticket / {id.slice(-6).toUpperCase()}
          </p>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                {ticket.title}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${statusStyles[ticket.status]}`}
                >
                  {formatLabel(ticket.status)}
                </span>

                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${priorityStyles[ticket.priority]}`}
                >
                  {formatLabel(ticket.priority)} Priority
                </span>

                <span className="text-xs text-slate-400">
                  Created {new Date(ticket.createdAt).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {canEdit && (
                <button
                  onClick={editing ? () => setEditing(false) : startEditing}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                >
                  {editing ? <X size={15} /> : <Pencil size={15} />}
                  {editing ? "Cancel Edit" : "Edit"}
                </button>
              )}

              {canDelete && (
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 rounded-lg border border-red-100 bg-white px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)]">
          {/* LEFT COLUMN */}
          <div className="space-y-6">
            {/* Ticket Description and Edit Form */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-5 flex items-center gap-2">
                <Ticket size={18} className="text-indigo-600" />
                <h2 className="font-semibold text-slate-900">
                  Ticket Description
                </h2>
              </div>

              {editing ? (
                <form onSubmit={handleSave} className="space-y-5">
                  {/* Title */}
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-800">
                      Title
                    </label>

                    <input
                      value={editForm.title}
                      onChange={(e) =>
                        setEditForm({ ...editForm, title: e.target.value })
                      }
                      required
                      maxLength={120}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-800">
                      Category
                    </label>

                    <input
                      value={editForm.category}
                      onChange={(e) =>
                        setEditForm({ ...editForm, category: e.target.value })
                      }
                      required
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-800">
                      Description
                    </label>

                    <textarea
                      value={editForm.description}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          description: e.target.value,
                        })
                      }
                      required
                      rows={5}
                      className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Admin-only controls inside edit form */}
                  {isAdmin && (
                    <div className="rounded-lg border border-indigo-100 bg-indigo-50/40 p-4">
                      <div className="mb-4">
                        <h3 className="text-sm font-semibold text-slate-800">
                          Admin Controls
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Update the ticket status and priority.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Status
                          </label>

                          <select
                            value={editForm.status}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                status: e.target.value,
                              })
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                          >
                            <option value="open">Open</option>
                            <option value="in-progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Priority
                          </label>

                          <select
                            value={editForm.priority}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                priority: e.target.value,
                              })
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                          >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Single Save Button */}
                  <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      disabled={saving}
                      className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {saving && (
                        <LoaderCircle size={16} className="animate-spin" />
                      )}
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              ) : (
                <div>
                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                    {ticket.description}
                  </p>

                  <div className="mt-6 border-t border-slate-100 pt-4">
                    <p className="text-xs text-slate-400">Category</p>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {ticket.category}
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* Conversation */}
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare size={18} className="text-indigo-600" />
                  <h2 className="font-semibold text-slate-900">Conversation</h2>
                </div>

                <span className="text-xs text-slate-400">
                  {comments.length} comments
                </span>
              </div>

              <div className="space-y-5">
                {comments.length === 0 ? (
                  <p className="py-5 text-center text-sm text-slate-400">
                    No comments yet. Start the conversation.
                  </p>
                ) : (
                  comments.map((comment) => (
                    <div key={comment._id} className="flex gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-600">
                        {comment.user?.name?.charAt(0).toUpperCase() || "U"}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-slate-800">
                            {comment.user?.name || "User"}
                          </span>

                          <span className="text-xs text-slate-400">
                            {new Date(comment.createdAt).toLocaleString()}
                          </span>
                        </div>

                        <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                          {comment.message}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleComment}
                className="mt-6 border-t border-slate-100 pt-5"
              >
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Add a comment
                </label>

                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message..."
                  rows={3}
                  required
                  className="w-full resize-y rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-50"
                />

                <div className="mt-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={sending || !message.trim()}
                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <Send size={15} />
                    {sending ? "Sending..." : "Send Comment"}
                  </button>
                </div>
              </form>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-6">
            {/* Ticket Information */}
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="mb-5 font-semibold text-slate-900">
                Ticket Information
              </h2>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <User size={17} className="text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400">Requester</p>
                    <p className="mt-0.5 text-sm font-medium">
                      {ticket.createdBy?.name || "Unknown"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <CalendarDays size={17} className="text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400">Created on</p>
                    <p className="mt-0.5 text-sm font-medium">
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock3 size={17} className="text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-400">Last updated</p>
                    <p className="mt-0.5 text-sm font-medium">
                      {new Date(ticket.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Activity Timeline */}

            {/* Activity Timeline */}
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="mb-5 flex items-center gap-2">
                <Activity size={18} className="text-indigo-600" />
                <h2 className="font-semibold text-slate-900">Activity</h2>
              </div>

              <div className="max-h-[350px] overflow-y-auto pr-2 space-y-5">
                {activities.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    No activity recorded yet.
                  </p>
                ) : (
                  activities.map((activity) => (
                    <div key={activity._id} className="flex gap-3">
                      <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-500 ring-4 ring-indigo-50" />

                      <div>
                        <p className="text-sm font-medium text-slate-700">
                          {formatLabel(activity.event)}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {activity.details}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {new Date(activity.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
