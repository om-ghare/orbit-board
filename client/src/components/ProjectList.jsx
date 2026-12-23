import { useEffect, useMemo, useRef, useState } from "react";
import api from "../api";

const PROJECT_COLORS = ["lavender", "peach", "mint", "blue"];

export default function ProjectList({ onOpenProject }) {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const searchInput = useRef(null);

  useEffect(() => {
    loadProjects();
  }, []);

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

  async function loadProjects() {
    setLoading(true);
    try {
      const res = await api.get("/projects");
      setProjects(res.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.error || "Could not load projects. Check that the API is running.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(event) {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Give your project a name to get started.");
      return;
    }

    try {
      await api.post("/projects", { name: name.trim(), description: description.trim() });
      setName("");
      setDescription("");
      await loadProjects();
    } catch (err) {
      setError(err.response?.data?.error || "Could not create project.");
    }
  }

  async function handleDelete(id, event) {
    event.stopPropagation();
    if (!window.confirm("Delete this project and all its tasks?")) return;

    try {
      await api.delete(`/projects/${id}`);
      setProjects((current) => current.filter((project) => project._id !== id));
      setError("");
    } catch (err) {
      setError(err.response?.data?.error || "Could not delete project.");
    }
  }

  const visibleProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return projects;
    return projects.filter((project) =>
      `${project.name} ${project.description || ""}`.toLowerCase().includes(normalizedQuery)
    );
  }, [projects, query]);

  return (
    <section className="dashboard-page">
      <div className="dashboard-hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR PERSONAL WORKSPACE</div>
          <h1>Good things happen<br />when work <span>flows.</span></h1>
          <p>Bring your projects into orbit. Clear priorities, calm focus, and a little momentum go a long way.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-orbit orbit-three" />
          <div className="hero-planet"><span>✦</span></div>
          <div className="hero-satellite satellite-one">✳</div>
          <div className="hero-satellite satellite-two">·</div>
        </div>
        <div className="hero-note"><span>✦</span> One step at a time</div>
      </div>

      <div className="dashboard-toolbar">
        <div>
          <div className="section-kicker">THE BIG PICTURE</div>
          <h2>Your projects <span className="project-count">{projects.length}</span></h2>
        </div>
        <label className="search-field project-search">
          <span aria-hidden="true">⌕</span>
          <input
            ref={searchInput}
            type="search"
            placeholder="Find a project..."
            aria-label="Search projects"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <kbd>⌘/Ctrl K</kbd>
        </label>
      </div>

      {error && <p className="error-banner" role="alert">{error}</p>}

      <div className="dashboard-layout">
        <div className="project-grid">
          {loading ? (
            <div className="loading-state"><span className="loading-spinner" /> Gathering your projects...</div>
          ) : visibleProjects.length ? (
            visibleProjects.map((project, index) => (
              <article
                className="project-card"
                key={project._id}
                style={{ "--card-index": index }}
              >
                <button
                  type="button"
                  className="project-open"
                  onClick={() => onOpenProject(project)}
                  aria-label={`Open ${project.name}`}
                >
                  <span className={`project-icon ${PROJECT_COLORS[index % PROJECT_COLORS.length]}`}>
                    {project.name.trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="project-arrow" aria-hidden="true">↗</span>
                  <span className="project-card-copy">
                    <span className="project-label">PROJECT {String(index + 1).padStart(2, "0")}</span>
                    <strong>{project.name}</strong>
                    <span className="project-description">{project.description || "A fresh space for your next big thing."}</span>
                  </span>
                  <span className="project-card-bottom">
                    <span><span className="project-live-dot" /> IN YOUR WORKSPACE</span>
                    <span>Open board <b aria-hidden="true">→</b></span>
                  </span>
                </button>
                <button
                  type="button"
                  className="project-delete"
                  aria-label={`Delete ${project.name}`}
                  onClick={(event) => handleDelete(project._id, event)}
                >
                  ×
                </button>
              </article>
            ))
          ) : (
            <div className="empty-projects">
              <span className="empty-orbit" aria-hidden="true">✦</span>
              <h3>{query ? "No projects found" : "Your next big thing starts here"}</h3>
              <p>{query ? "Try another search, or clear the search field." : "Create a project and give your ideas a place to land."}</p>
            </div>
          )}
        </div>

        <aside className="create-panel">
          <div className="create-panel-top">
            <span className="create-icon" aria-hidden="true">＋</span>
            <span className="section-kicker">START SOMETHING</span>
          </div>
          <h3>New project</h3>
          <p>A good plan starts with a name. The rest can take shape as you go.</p>
          <form onSubmit={handleCreate}>
            <label htmlFor="project-name">Project name</label>
            <input
              id="project-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Studio refresh"
              maxLength={80}
            />
            <label htmlFor="project-description">A few details <span>(optional)</span></label>
            <textarea
              id="project-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What's this project about?"
              rows={3}
              maxLength={300}
            />
            <button type="submit" className="primary-button create-button">
              Create project <span aria-hidden="true">↗</span>
            </button>
          </form>
          <div className="create-hint"><span>✦</span> Small steps add up to big things.</div>
        </aside>
      </div>
    </section>
  );
}
