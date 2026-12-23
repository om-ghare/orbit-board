import { useState } from "react";
import ProjectList from "./components/ProjectList";
import ProjectBoard from "./components/ProjectBoard";

export default function App() {
  const [activeProject, setActiveProject] = useState(null);

  return (
    <div className="app-shell">
      <header className="site-header">
        <a
          className="brand"
          href="#home"
          onClick={(event) => {
            event.preventDefault();
            setActiveProject(null);
          }}
          aria-label="Orbit home"
        >
          <span className="brand-mark" aria-hidden="true">
            <span />
          </span>
          <span>orbit<span className="brand-period">.</span></span>
        </a>

        <div className="header-center">
          <span className="header-sparkle" aria-hidden="true">✦</span>
          Make room for your best work
        </div>

        <div className="header-profile" aria-label="Your workspace">
          <span className="avatar-wrap">
            <span className="profile-status" aria-hidden="true" />
            <span className="profile-avatar">O</span>
          </span>
          <span className="profile-name">My workspace</span>
        </div>
      </header>

      <main className="main-content" key={activeProject?._id || "home"}>
        {activeProject ? (
          <ProjectBoard
            project={activeProject}
            onBack={() => setActiveProject(null)}
          />
        ) : (
          <ProjectList onOpenProject={setActiveProject} />
        )}
      </main>

      <footer className="site-footer">
        <span><span className="footer-orbit">✳</span> A little more focus, every day.</span>
        <span className="footer-right">Made for the work that matters <span aria-hidden="true">↗</span></span>
      </footer>
    </div>
  );
}
