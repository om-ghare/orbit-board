import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import api from "../api";

const STATUSES = [
  { value: "todo", label: "To do" },
  { value: "in-progress", label: "In progress" },
  { value: "done", label: "Done" },
];

export default function TaskModal({ task, onClose, onUpdated, onDeleted }) {
  const [status, setStatus] = useState(task.status);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState(task.comments || []);
  const [error, setError] = useState("");

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleStatusChange(event) {
    const newStatus = event.target.value;
    const previousStatus = status;
    setStatus(newStatus);
    setError("");

    try {
      const res = await api.put(`/tasks/${task._id}`, { status: newStatus });
      onUpdated(res.data);
    } catch (err) {
      setStatus(previousStatus);
      setError(err.response?.data?.error || "Could not update status.");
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

  return createPortal(
    <div className="modal-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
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
        <span className={`priority-badge modal-priority ${task.priority}`}><span /> {task.priority} priority</span>
        <h2 id="task-modal-title">{task.title}</h2>
        <p className="modal-description">{task.description || "No description yet. Sometimes the title says it all."}</p>

        <div className="modal-metadata">
          <label htmlFor="task-status">Status</label>
          <select id="task-status" value={status} onChange={handleStatusChange}>
            {STATUSES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <span>Assigned to</span>
          <strong><span className="assignee-avatar">{task.assignee?.[0]?.toUpperCase() || "·"}</span>{task.assignee || "Unassigned"}</strong>
        </div>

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
