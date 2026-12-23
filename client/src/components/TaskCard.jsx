function getInitials(name) {
  if (!name || name === "Unassigned") return "·";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function TaskCard({ task, onOpen, index = 0 }) {
  return (
    <button
      type="button"
      className="task-card"
      onClick={() => onOpen(task)}
      style={{ "--card-index": index }}
      aria-label={`Open task: ${task.title}`}
    >
      <span className="task-card-top">
        <span className={`priority-badge ${task.priority}`}>
          <span /> {task.priority}
        </span>
        <span className="task-card-more" aria-hidden="true">···</span>
      </span>
      <span className="task-card-title">{task.title}</span>
      {task.description && <span className="task-card-description">{task.description}</span>}
      <span className="task-card-divider" />
      <span className="task-card-bottom">
        <span className="assignee-wrap">
          <span className={`assignee-avatar ${task.assignee === "Unassigned" ? "unassigned" : ""}`}>
            {getInitials(task.assignee)}
          </span>
          <span className="assignee-name">{task.assignee || "Unassigned"}</span>
        </span>
        <span className="task-comment-count" aria-label={`${task.comments?.length || 0} comments`}>
          <span aria-hidden="true">▤</span> {task.comments?.length || 0}
        </span>
      </span>
    </button>
  );
}
