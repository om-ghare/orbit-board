import { useEffect, useMemo, useRef, useState } from "react";
import api from "../api";
import TaskCard from "./TaskCard";
import TaskModal from "./TaskModal";

const COLUMNS = [
  { key: "todo", label: "To do", tone: "todo", icon: "○" },
  { key: "in-progress", label: "In progress", tone: "progress", icon: "◷" },
  { key: "done", label: "Done", tone: "done", icon: "✓" },
];

function parseLabels(value) {
  const labels = value
    .split(",")
    .map((label) => label.trim())
    .filter(Boolean);
  return [...new Map(labels.map((label) => [label.toLowerCase(), label])).values()];
}

export default function ProjectBoard({ project, onBack }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [assignee, setAssignee] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [labelsText, setLabelsText] = useState("");
  const [error, setError] = useState("");
  const [storageError, setStorageError] = useState("");
  const [selectedTask, setSelectedTask] = useState(null);
  const [query, setQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [labelFilter, setLabelFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [savedFilters, setSavedFilters] = useState([]);
  const [savedFilterId, setSavedFilterId] = useState("");
  const [savedFilterName, setSavedFilterName] = useState("");
  const [dragOverColumn, setDragOverColumn] = useState("");
  const [loading, setLoading] = useState(true);
  const searchInput = useRef(null);
  const savedFiltersKey = `orbit:saved-filters:${project._id}`;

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

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(savedFiltersKey);
      if (!saved) return;

      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.some((filter) =>
        !filter ||
        typeof filter.id !== "string" ||
        typeof filter.name !== "string" ||
        typeof filter.query !== "string" ||
        !["all", "low", "medium", "high"].includes(filter.priorityFilter) ||
        typeof filter.labelFilter !== "string" ||
        !["all", ...COLUMNS.map((column) => column.key)].includes(filter.statusFilter) ||
        !["newest", "oldest", "priority", "due-date"].includes(filter.sortBy)
      )) {
        throw new Error("Saved filter data is invalid");
      }
      setSavedFilters(parsed);
      setStorageError("");
    } catch {
      setStorageError("Saved views could not be loaded from this browser.");
    }
  }, [savedFiltersKey]);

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
        dueDate: dueDate || null,
        labels: parseLabels(labelsText),
        projectId: project._id,
      });
      setTasks((current) => [res.data, ...current]);
      setTitle("");
      setDescription("");
      setAssignee("");
      setPriority("medium");
      setDueDate("");
      setLabelsText("");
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

  async function handleTaskDrop(taskId, nextStatus) {
    setDragOverColumn("");
    const task = tasks.find((current) => current._id === taskId);
    if (!task || task.status === nextStatus) return;

    try {
      const res = await api.put(`/tasks/${taskId}`, { status: nextStatus });
      handleTaskUpdated(res.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.error || "Could not move task.");
    }
  }

  function persistSavedFilters(nextFilters) {
    try {
      window.localStorage.setItem(savedFiltersKey, JSON.stringify(nextFilters));
      setSavedFilters(nextFilters);
      setStorageError("");
      return true;
    } catch {
      setStorageError("Saved views could not be stored in this browser.");
      return false;
    }
  }

  function handleSaveFilter(event) {
    event.preventDefault();
    const name = savedFilterName.trim();
    if (!name) {
      setError("Enter a name for this saved view.");
      return;
    }

    const filter = {
      id: window.crypto?.randomUUID?.() || `${Date.now()}-${savedFilters.length}`,
      name,
      query,
      priorityFilter,
      labelFilter,
      statusFilter,
      sortBy,
    };
    const existingIndex = savedFilters.findIndex(
      (savedFilter) => savedFilter.name.toLowerCase() === name.toLowerCase()
    );
    const nextFilters = [...savedFilters];
    if (existingIndex >= 0) {
      filter.id = savedFilters[existingIndex].id;
      nextFilters[existingIndex] = filter;
    } else {
      nextFilters.push(filter);
    }

    if (persistSavedFilters(nextFilters)) {
      setSavedFilterId(filter.id);
      setSavedFilterName("");
      setError("");
    }
  }

  function handleApplySavedFilter(event) {
    const id = event.target.value;
    setSavedFilterId(id);
    const filter = savedFilters.find((item) => item.id === id);
    if (!filter) return;
    setQuery(filter.query);
    setPriorityFilter(filter.priorityFilter || "all");
    setLabelFilter(filter.labelFilter || "all");
    setStatusFilter(filter.statusFilter || "all");
    setSortBy(filter.sortBy || "newest");
  }

  function handleDeleteSavedFilter() {
    if (!savedFilterId) return;
    const nextFilters = savedFilters.filter((filter) => filter.id !== savedFilterId);
    if (persistSavedFilters(nextFilters)) setSavedFilterId("");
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
        `${task.title} ${task.description || ""} ${task.assignee || ""} ${(task.labels || []).join(" ")}`.toLowerCase().includes(normalizedQuery);
      const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
      const matchesLabel = labelFilter === "all" || (task.labels || []).includes(labelFilter);
      const matchesStatus = statusFilter === "all" || task.status === statusFilter;
      return matchesQuery && matchesPriority && matchesLabel && matchesStatus;
    }).sort((left, right) => {
      if (sortBy === "oldest") {
        return new Date(left.createdAt) - new Date(right.createdAt);
      }
      if (sortBy === "priority") {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        const difference = priorityOrder[left.priority] - priorityOrder[right.priority];
        if (difference) return difference;
      }
      if (sortBy === "due-date") {
        const leftDate = left.dueDate ? left.dueDate.slice(0, 10) : "9999-12-31";
        const rightDate = right.dueDate ? right.dueDate.slice(0, 10) : "9999-12-31";
        const difference = leftDate.localeCompare(rightDate);
        if (difference) return difference;
      }
      return new Date(right.createdAt) - new Date(left.createdAt);
    });
  }, [tasks, query, priorityFilter, labelFilter, statusFilter, sortBy]);

  const availableLabels = useMemo(
    () => [...new Set(tasks.flatMap((task) => task.labels || []))].sort((a, b) => a.localeCompare(b)),
    [tasks]
  );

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

      {(error || storageError) && <p className="error-banner" role="alert">{error || storageError}</p>}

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
                Due date
                <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
              </label>
              <label>
                Labels
                <input value={labelsText} onChange={(event) => setLabelsText(event.target.value)} placeholder="Design, urgent" maxLength={280} />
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
            <input ref={searchInput} type="search" value={query} onChange={(event) => { setQuery(event.target.value); setSavedFilterId(""); }} placeholder="Search tasks..." aria-label="Search tasks" />
          </label>
          <label className="filter-select">
            <span className="sr-only">Filter by priority</span>
            <select value={priorityFilter} onChange={(event) => { setPriorityFilter(event.target.value); setSavedFilterId(""); }}>
              <option value="all">All priorities</option>
              <option value="high">High priority</option>
              <option value="medium">Medium priority</option>
              <option value="low">Low priority</option>
            </select>
          </label>
          <label className="filter-select">
            <span className="sr-only">Filter by label</span>
            <select value={labelFilter} onChange={(event) => { setLabelFilter(event.target.value); setSavedFilterId(""); }}>
              <option value="all">All labels</option>
              {availableLabels.map((label) => <option key={label} value={label}>{label}</option>)}
            </select>
          </label>
          <label className="filter-select">
            <span className="sr-only">Filter by status</span>
            <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setSavedFilterId(""); }}>
              <option value="all">All statuses</option>
              {COLUMNS.map((column) => <option key={column.key} value={column.key}>{column.label}</option>)}
            </select>
          </label>
          <label className="filter-select sort-select">
            <span className="sr-only">Sort tasks</span>
            <select value={sortBy} onChange={(event) => { setSortBy(event.target.value); setSavedFilterId(""); }}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="priority">Priority</option>
              <option value="due-date">Due date</option>
            </select>
          </label>
          <details className="saved-views">
            <summary>Saved views <span>{savedFilters.length}</span></summary>
            <div className="saved-views-panel">
              <label>
                Open a saved view
                <select value={savedFilterId} onChange={handleApplySavedFilter}>
                  <option value="">Choose a view</option>
                  {savedFilters.map((filter) => <option key={filter.id} value={filter.id}>{filter.name}</option>)}
                </select>
              </label>
              <form className="save-view-form" onSubmit={handleSaveFilter}>
                <label className="sr-only" htmlFor="saved-view-name">Saved view name</label>
                <input
                  id="saved-view-name"
                  value={savedFilterName}
                  onChange={(event) => setSavedFilterName(event.target.value)}
                  placeholder="Name this view"
                  maxLength={40}
                />
                <button className="primary-button" type="submit">Save</button>
              </form>
              <button
                className="delete-view-button"
                type="button"
                onClick={handleDeleteSavedFilter}
                disabled={!savedFilterId}
              >
                Delete selected view
              </button>
            </div>
          </details>
        </div>
      </div>

      {loading ? (
        <div className="board-loading"><span className="loading-spinner" /> Bringing your board into orbit...</div>
      ) : (
        <div className="board">
          {COLUMNS.map((column) => {
            const columnTasks = visibleTasks.filter((task) => task.status === column.key);
            return (
              <section
                className={`board-column ${column.tone} ${dragOverColumn === column.key ? "drag-over" : ""}`}
                key={column.key}
                onDragOver={(event) => {
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                  setDragOverColumn(column.key);
                }}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setDragOverColumn("");
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  handleTaskDrop(event.dataTransfer.getData("text/plain"), column.key);
                }}
              >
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
                      onDragEnd={() => setDragOverColumn("")}
                    />
                  ))}
                  {!columnTasks.length && (
                    <div className="column-empty">
                      <span aria-hidden="true">{query || priorityFilter !== "all" ? "⌕" : "✦"}</span>
                      <p>{query || priorityFilter !== "all" || labelFilter !== "all" || statusFilter !== "all" ? "No matches here" : "A little space to breathe"}</p>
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
