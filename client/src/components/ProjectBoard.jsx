import { useEffect, useMemo, useRef, useState } from "react";
import api from "../api";
import TaskCard from "./TaskCard";
import TaskModal from "./TaskModal";

const COLUMNS = [
  { key: "todo", label: "To do", tone: "todo", icon: "○" },
  { key: "in-progress", label: "In progress", tone: "progress", icon: "◷" },
  { key: "done", label: "Done", tone: "done", icon: "✓" },
];

export default function ProjectBoard({ project, onBack }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [assignee, setAssignee] = useState("");
  const [error, setError] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);
  const [query, setQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const searchInput = useRef(null);

  useEffect(() => {
    loadTasks();
  }, [project._id]);

  useEffect(() => {
    function handleSearchShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.current?.focus();
      }
    }

    window.addEventListener("keydown", handleSearchShortcut);
    return () => window.removeEventListener("keydown", handleSearchShortcut);
  }, []);

  async function loadTasks() {
    setLoading(true);
    try {
      const res = await api.get(`/tasks/${project._id}`);
      setTasks(res.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.error || "Could not load tasks. Check that the API is running.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateTask(event) {
    event.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Add a task title before creating it.");
      return;
    }

    try {
      const res = await api.post("/tasks", {
        title: title.trim(),
        description: description.trim(),
        priority,
        assignee: assignee.trim() || "Unassigned",
        projectId: project._id,
      });
      setTasks((current) => [res.data, ...current]);
      setTitle("");
      setDescription("");
      setAssignee("");
      setPriority("medium");
    } catch (err) {
      setError(err.response?.data?.error || "Could not create task.");
    }
  }

  function handleTaskUpdated(updatedTask) {
    setTasks((current) =>
      current.map((task) => (task._id === updatedTask._id ? updatedTask : task))
    );
    setSelectedTask(updatedTask);
  }

  function handleTaskDeleted(id) {
    setTasks((current) => current.filter((task) => task._id !== id));
  }

  const counts = useMemo(() => ({
    total: tasks.length,
    todo: tasks.filter((task) => task.status === "todo").length,
    progress: tasks.filter((task) => task.status === "in-progress").length,
    done: tasks.filter((task) => task.status === "done").length,
  }), [tasks]);

  const visibleTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesQuery = !normalizedQuery ||
        `${task.title} ${task.description || ""} ${task.assignee || ""}`.toLowerCase().includes(normalizedQuery);
      const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
      return matchesQuery && matchesPriority;
    });
  }, [tasks, query, priorityFilter]);

  return (
    <section className="board-page">
      <button className="back-link" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> All projects
      </button>

      <div className="board-heading">
        <div>
          <div className="eyebrow"><span className="eyebrow-dot" /> PROJECT BOARD</div>
          <h1>{project.name}<span className="heading-star">✳</span></h1>
          <p>{project.description || "A clear space to move good work forward."}</p>
        </div>
        <div className="board-heading-aside">
          <span className="focus-pill"><span /> FOCUS MODE</span>
          <span className="board-date">{new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date())}</span>
        </div>
      </div>

      <div className="stats-row" aria-label="Project task summary">
        <div className="stat-card stat-total"><span className="stat-icon">✳</span><span className="stat-label">Total tasks</span><strong>{counts.total}</strong><span className="stat-caption">on your radar</span></div>
        <div className="stat-card"><span className="stat-icon stat-todo-icon">○</span><span className="stat-label">To do</span><strong>{counts.todo}</strong><span className="stat-caption">ready when you are</span></div>
        <div className="stat-card"><span className="stat-icon stat-progress-icon">◷</span><span className="stat-label">In progress</span><strong>{counts.progress}</strong><span className="stat-caption">in motion right now</span></div>
        <div className="stat-card"><span className="stat-icon stat-done-icon">✓</span><span className="stat-label">Completed</span><strong>{counts.done}</strong><span className="stat-caption">look at you go</span></div>
      </div>

      {error && <p className="error-banner" role="alert">{error}</p>}

      <form className="quick-add" onSubmit={handleCreateTask}>
        <span className="quick-add-icon" aria-hidden="true">＋</span>
        <div className="quick-add-fields">
          <label className="sr-only" htmlFor="task-title">Task title</label>
          <input
            id="task-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What's the next little win?"
            maxLength={120}
          />
          <details className="task-details">
            <summary>Details <span aria-hidden="true">⌄</span></summary>
            <div className="task-detail-fields">
              <label>
                Description
                <input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Add a little context" maxLength={500} />
              </label>
              <label>
                Assignee
                <input value={assignee} onChange={(event) => setAssignee(event.target.value)} placeholder="Who’s on it?" maxLength={80} />
              </label>
              <label>
                Priority
                <select value={priority} onChange={(event) => setPriority(event.target.value)}>
                  <option value="low">Low priority</option>
                  <option value="medium">Medium priority</option>
                  <option value="high">High priority</option>
                </select>
              </label>
            </div>
          </details>
        </div>
        <button className="primary-button quick-add-button" type="submit">Add task <span aria-hidden="true">↗</span></button>
      </form>

      <div className="board-tools">
        <div>
          <div className="section-kicker">MAKE IT HAPPEN</div>
          <h2>Your flow <span className="flow-count">{visibleTasks.length} {visibleTasks.length === 1 ? "task" : "tasks"}</span></h2>
        </div>
        <div className="board-filters">
          <label className="search-field board-search">
            <span aria-hidden="true">⌕</span>
            <input ref={searchInput} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks..." aria-label="Search tasks" />
          </label>
          <label className="filter-select">
            <span className="sr-only">Filter by priority</span>
            <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
              <option value="all">All priorities</option>
              <option value="high">High priority</option>
              <option value="medium">Medium priority</option>
              <option value="low">Low priority</option>
            </select>
          </label>
        </div>
      </div>

      {loading ? (
        <div className="board-loading"><span className="loading-spinner" /> Bringing your board into orbit...</div>
      ) : (
        <div className="board">
          {COLUMNS.map((column) => {
            const columnTasks = visibleTasks.filter((task) => task.status === column.key);
            return (
              <section className={`board-column ${column.tone}`} key={column.key}>
                <div className="column-heading">
                  <div className="column-title">
                    <span className="column-status-icon">{column.icon}</span>
                    <h3>{column.label}</h3>
                    <span className="column-count">{columnTasks.length}</span>
                  </div>
                  <span className="column-menu" aria-hidden="true">···</span>
                </div>
                <div className="column-body">
                  {columnTasks.map((task, index) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onOpen={setSelectedTask}
                      index={index}
                    />
                  ))}
                  {!columnTasks.length && (
                    <div className="column-empty">
                      <span aria-hidden="true">{query || priorityFilter !== "all" ? "⌕" : "✦"}</span>
                      <p>{query || priorityFilter !== "all" ? "No matches here" : "A little space to breathe"}</p>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {selectedTask && (
        <TaskModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdated={handleTaskUpdated}
          onDeleted={handleTaskDeleted}
        />
      )}
    </section>
  );
}
