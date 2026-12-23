import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import api from "../api";

const STATUSES = [
  { value: "todo", label: "To do" },
  { value: "in-progress", label: "In progress" },
  { value: "done", label: "Done" },
];

const PRIORITIES = ["low", "medium", "high"];

function getTaskForm(task) {
  return {
    title: task.title || "",
    description: task.description || "",
    status: task.status || "todo",
    priority: task.priority || "medium",
    assignee: task.assignee === "Unassigned" ? "" : task.assignee || "",
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
    labels: (task.labels || []).join(", "),
  };
}

function parseLabels(value) {
  const labels = value.split(",").map((label) => label.trim()).filter(Boolean);
  return [...new Map(labels.map((label) => [label.toLowerCase(), label])).values()];
}

function formatActivityTime(value) {
  if (!value) return "Just now";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en", { dateStyle: "medium", timeStyle: "short" });
}

export default function TaskModal({ task, onClose, onUpdated, onDeleted }) {
  const [form, setForm] = useState(() => getTaskForm(task));
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState(task.comments || []);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleFormChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSave(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("Task title is required.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const res = await api.put(`/tasks/${task._id}`, {
        title: form.title.trim(),
        description: form.description.trim(),
        status: form.status,
        priority: form.priority,
        assignee: form.assignee.trim() || "Unassigned",
        dueDate: form.dueDate || null,
        labels: parseLabels(form.labels),
      });
      onUpdated(res.data);
      setForm(getTaskForm(res.data));
    } catch (err) {
      setError(err.response?.data?.error || "Could not save task changes.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddComment(event) {
    event.preventDefault();
    if (!commentText.trim()) return;

    try {
      const res = await api.post(`/tasks/${task._id}/comments`, {
        text: commentText.trim(),
        author: "You",
      });
      setComments(res.data.comments);
      onUpdated(res.data);
      setCommentText("");
      setError("");
    } catch (err) {
      setError(err.response?.data?.error || "Could not add comment.");
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this task?")) return;

    try {
      await api.delete(`/tasks/${task._id}`);
      onDeleted(task._id);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || "Could not delete task.");
    }
  }

  const activityLog = [...(task.activityLog || [])].sort(
    (left, right) => new Date(right.createdAt) - new Date(left.createdAt)
  );

  return createPortal(
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
      >
        <div className="modal-topline">
          <span className="section-kicker">TASK DETAILS</span>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close task details">×</button>
        </div>
        <span className={`priority-badge modal-priority ${form.priority}`}><span /> {form.priority} priority</span>
        <h2 id="task-modal-title">{form.title || "Untitled task"}</h2>

        <form className="task-edit-form" onSubmit={handleSave}>
          <label className="edit-field edit-field-wide">
            Title
            <input name="title" value={form.title} onChange={handleFormChange} maxLength={120} />
          </label>
          <label className="edit-field edit-field-wide">
            Description
            <textarea name="description" value={form.description} onChange={handleFormChange} rows={2} maxLength={1000} />
          </label>
          <label className="edit-field">
            Status
            <select name="status" value={form.status} onChange={handleFormChange}>
              {STATUSES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
          <label className="edit-field">
            Priority
            <select name="priority" value={form.priority} onChange={handleFormChange}>
              {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
            </select>
          </label>
          <label className="edit-field">
            Assignee
            <input name="assignee" value={form.assignee} onChange={handleFormChange} placeholder="Unassigned" maxLength={80} />
          </label>
          <label className="edit-field">
            Due date
            <input name="dueDate" type="date" value={form.dueDate} onChange={handleFormChange} />
          </label>
          <label className="edit-field edit-field-wide">
            Labels <span className="field-note">Separate with commas</span>
            <input name="labels" value={form.labels} onChange={handleFormChange} placeholder="Design, urgent" maxLength={280} />
          </label>
          <div className="task-edit-actions">
            <span className="field-note">Changes are recorded in the activity history.</span>
            <button type="submit" className="primary-button" disabled={saving}>
              {saving ? "Saving..." : "Save changes"} <span aria-hidden="true">↗</span>
            </button>
          </div>
        </form>

        <div className="modal-comments">
          <div className="modal-comments-heading">
            <h3>Conversation</h3>
            <span>{comments.length} {comments.length === 1 ? "note" : "notes"}</span>
          </div>
          {comments.length === 0 ? (
            <p className="no-comments">No notes yet. Leave the first one.</p>
          ) : (
            <div className="comment-list">
              {comments.map((comment, index) => (
                <div className="comment" key={comment._id || `${comment.text}-${index}`}>
                  <span className="comment-avatar">{comment.author?.[0]?.toUpperCase() || "A"}</span>
                  <span className="comment-content">
                    <span className="comment-author">{comment.author || "Anonymous"}</span>
                    <span>{comment.text}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
          <form className="comment-form" onSubmit={handleAddComment}>
            <label className="sr-only" htmlFor="new-comment">Write a note</label>
            <input
              id="new-comment"
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder="Leave a thoughtful note..."
              maxLength={500}
            />
            <button type="submit" className="primary-button" disabled={!commentText.trim()}>Send <span aria-hidden="true">↗</span></button>
          </form>
        </div>

        <div className="activity-section">
          <div className="modal-comments-heading">
            <h3>Activity history</h3>
            <span>{activityLog.length} {activityLog.length === 1 ? "update" : "updates"}</span>
          </div>
          {activityLog.length === 0 ? (
            <p className="no-comments">Task updates will show here.</p>
          ) : (
            <div className="activity-list">
              {activityLog.map((activity, index) => (
                <div className="activity-item" key={activity._id || `${activity.message}-${index}`}>
                  <span className="activity-dot" />
                  <div>
                    <strong>{activity.actor || "You"}</strong>
                    <p>{activity.message}</p>
                    <time>{formatActivityTime(activity.createdAt)}</time>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {error && <p className="error-banner modal-error" role="alert">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="delete-task-button" onClick={handleDelete}>Delete task</button>
          <button type="button" className="modal-done-button" onClick={onClose}>Done <span aria-hidden="true">✓</span></button>
        </div>
      </section>
    </div>,
    document.body
  );
}
