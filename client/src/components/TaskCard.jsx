function getInitials(name) {
  if (!name || name === "Unassigned") return "·";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function getDueDateInfo(dueDate, status) {
  if (!dueDate) return null;
  const date = dueDate.slice(0, 10);
  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
  const isOverdue = status !== "done" && date < today;
  const label = new Date(`${date}T00:00:00`).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
  });
  return { label, isOverdue };
}

export default function TaskCard({ task, onOpen, onDragEnd, index = 0 }) {
  const dueDate = getDueDateInfo(task.dueDate, task.status);

  return (
    <button
      type="button"
      className="task-card"
      onClick={() => onOpen(task)}
      draggable="true"
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", task._id);
      }}
      onDragEnd={onDragEnd}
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
      {task.labels?.length > 0 && (
        <span className="task-labels">
          {task.labels.slice(0, 3).map((label) => <span className="task-label" key={label}>{label}</span>)}
          {task.labels.length > 3 && <span className="task-label-extra">+{task.labels.length - 3}</span>}
        </span>
      )}
      {dueDate && (
        <span className={`task-due-date ${dueDate.isOverdue ? "overdue" : ""}`}>
          <span aria-hidden="true">◷</span> {dueDate.isOverdue ? "Overdue" : "Due"} {dueDate.label}
        </span>
      )}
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
