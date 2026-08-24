import { useEffect, useRef, useState } from "react";
import ProjectSidebar from "./components/ProjectSidebar";
import TaskBoard from "./components/TaskBoard";
import AuthPage from "./components/AuthPage";
import { api } from "./api/client";

export default function App() {
  const [selection, setSelection] = useState({
    projectId: null,
    categoryId: null,
  });
  const [refreshKey, setRefreshKey] = useState(0);
  const [projects, setProjects] = useState([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("task-manager-theme") === "dark",
  );
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const activeProject = projects.find(
    (project) => project.id === selection.projectId,
  );
  const activeCategory = activeProject?.categories?.find(
    (category) => category.id === selection.categoryId,
  );

  function handleProjectsLoaded(data) {
    setProjects(data);
    if (!selection.projectId && data[0]) {
      setSelection({
        projectId: data[0].id,
        categoryId: data[0].categories?.[0]?.id || null,
      });
    }
  }

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    localStorage.setItem("task-manager-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    api
      .getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setAuthLoading(false));
  }, []);

  useEffect(() => {
    function closeProfile(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", closeProfile);
    return () => document.removeEventListener("mousedown", closeProfile);
  }, []);

  function handleLogout() {
    setProfileOpen(false);
    return logout();
  }

  async function logout() {
    await api.logout().catch(() => {});
    setUser(null);
    setProjects([]);
    setSelection({ projectId: null, categoryId: null });
  }

  if (authLoading)
    return <main className="auth-loading">Loading your workspace...</main>;
  if (!user) return <AuthPage onAuthenticated={setUser} />;

  return (
    <div className="app">
      <header className="app__header">
        <div className="header__identity">
          <button
            className="menu-button"
            type="button"
            onClick={() => setMobileSidebarOpen((value) => !value)}
            aria-label="Open navigation"
            title="Open navigation"
          >
            <span />
            <span />
            <span />
          </button>
          <div>
            <h1>Codveda Task Manager</h1>
            <p>Plan clearly. Ship confidently.</p>
          </div>
        </div>
        <div className="header__actions">
          <div className="profile-menu" ref={profileRef}>
            <button
              type="button"
              className="profile-chip"
              aria-label={`Signed in as ${user.name}`}
              aria-expanded={profileOpen}
              aria-controls="profile-dropdown"
              onClick={() => setProfileOpen((value) => !value)}
            >
              <span className="profile-avatar">
                {user.name.slice(0, 2).toUpperCase()}
              </span>
              <span className="profile-name">{user.name}</span>
              <span
                className={`profile-chevron ${profileOpen ? "profile-chevron--open" : ""}`}
                aria-hidden="true"
              />
            </button>
            {profileOpen && (
              <div className="profile-dropdown" id="profile-dropdown">
                <div className="profile-dropdown__identity">
                  <strong>{user.name}</strong>
                  <span>{user.email}</span>
                </div>
                <button
                  type="button"
                  className="profile-dropdown__logout"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      {mobileSidebarOpen && (
        <button
          type="button"
          className="mobile-sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}
      <main
        className={`workspace ${sidebarCollapsed ? "workspace--sidebar-collapsed" : ""}`}
      >
        <ProjectSidebar
          collapsed={sidebarCollapsed}
          mobileOpen={mobileSidebarOpen}
          onToggleSidebar={() => setSidebarCollapsed((value) => !value)}
          onMobileClose={() => setMobileSidebarOpen(false)}
          darkMode={darkMode}
          onToggleTheme={() => setDarkMode((value) => !value)}
          selection={selection}
          onSelect={setSelection}
          refreshKey={refreshKey}
          onProjectsLoaded={handleProjectsLoaded}
        />
        <section className="workspace__content">
          <div className="breadcrumb">
            {activeProject?.name || "Select a project"}
            {activeCategory ? ` / ${activeCategory.name}` : ""}
          </div>
          {selection.projectId ? (
            <TaskBoard
              projectId={selection.projectId}
              categoryId={selection.categoryId}
              onChanged={() => setRefreshKey((value) => value + 1)}
            />
          ) : (
            <p className="banner">Select a project and list to view tasks.</p>
          )}
        </section>
      </main>
    </div>
  );
}
