import { useEffect, useState } from "react";
import { api } from "../api/client";
import Dialog from "./Dialog";

export default function ProjectSidebar({
  selection,
  onSelect,
  refreshKey,
  onProjectsLoaded,
  collapsed,
  darkMode,
  onToggleTheme,
  mobileOpen,
  onToggleSidebar,
  onMobileClose,
}) {
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState("");
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [listProjectId, setListProjectId] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [expandedProjects, setExpandedProjects] = useState({});
  const [openMenu, setOpenMenu] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  async function loadProjects() {
    try {
      const data = await api.getProjects();
      setProjects(data);
      onProjectsLoaded?.(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadProjects();
  }, [refreshKey]);

  useEffect(() => {
    if (projects.length && !Object.keys(expandedProjects).length) {
      setExpandedProjects({ [projects[0].id]: true });
    }
  }, [projects]);

  useEffect(() => {
    function closeMenu(event) {
      if (!event.target.closest(".resource-menu")) setOpenMenu(null);
    }
    function closeOnEscape(event) {
      if (event.key === "Escape") setOpenMenu(null);
    }
    if (openMenu) {
      document.addEventListener("mousedown", closeMenu);
      document.addEventListener("keydown", closeOnEscape);
    }
    return () => {
      document.removeEventListener("mousedown", closeMenu);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openMenu]);

  function selectNavigation(nextSelection) {
    onSelect(nextSelection);
    onMobileClose?.();
  }

  function openProjectModal() {
    setForm({ name: "", description: "" });
    setFormError("");
    setProjectModalOpen(true);
  }

  async function submitProject(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setFormError("Project name is required.");
      return;
    }
    setSaving(true);
    try {
      const project = await api.createProject({
        name: form.name.trim(),
        description: form.description.trim(),
      });
      setProjectModalOpen(false);
      await loadProjects();
      setExpandedProjects((current) => ({ ...current, [project.id]: true }));
      selectNavigation({ projectId: project.id, categoryId: null });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function openListModal(projectId) {
    setListProjectId(projectId);
    setForm({ name: "", description: "" });
    setFormError("");
  }

  async function submitCategory(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setFormError("List name is required.");
      return;
    }
    setSaving(true);
    try {
      const category = await api.createCategory(listProjectId, {
        name: form.name.trim(),
      });
      setListProjectId(null);
      await loadProjects();
      setExpandedProjects((current) => ({ ...current, [listProjectId]: true }));
      selectNavigation({ projectId: listProjectId, categoryId: category.id });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function toggleProject(event, projectId) {
    event.stopPropagation();
    setExpandedProjects((current) => ({
      ...current,
      [projectId]: !current[projectId],
    }));
  }

  function beginEdit(target) {
    setOpenMenu(null);
    setForm({ name: target.name, description: target.description || "" });
    setFormError("");
    setEditTarget(target);
  }

  function beginDelete(target) {
    setOpenMenu(null);
    setDeleteError("");
    setDeleteTarget(target);
  }

  async function submitEdit(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setFormError("Name is required.");
      return;
    }
    setSaving(true);
    try {
      if (editTarget.type === "project") {
        await api.updateProject(editTarget.id, {
          name: form.name.trim(),
          description: form.description.trim(),
        });
      } else {
        await api.updateCategory(editTarget.id, { name: form.name.trim() });
      }
      setEditTarget(null);
      await loadProjects();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      if (deleteTarget.type === "project") {
        await api.deleteProject(deleteTarget.id);
        if (selection.projectId === deleteTarget.id)
          selectNavigation({ projectId: null, categoryId: null });
      } else {
        await api.deleteCategory(deleteTarget.id);
        if (selection.categoryId === deleteTarget.id)
          selectNavigation({
            projectId: deleteTarget.projectId,
            categoryId: null,
          });
      }
      setDeleteTarget(null);
      await loadProjects();
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function resourceMenu(target) {
    const key = `${target.type}-${target.id}`;
    return (
      <span className="resource-menu">
        <button
          type="button"
          className="more-button"
          aria-label={`Actions for ${target.name}`}
          title={`Actions for ${target.name}`}
          onClick={(event) => {
            event.stopPropagation();
            setOpenMenu(openMenu === key ? null : key);
          }}
        >
          ⋮
        </button>
        {openMenu === key && (
          <span className="context-menu">
            <button type="button" onClick={() => beginEdit(target)}>
              ✎ Edit {target.type === "project" ? "Project" : "List"}
            </button>
            <button
              type="button"
              className="context-menu__danger"
              onClick={() => beginDelete(target)}
            >
              ⌫ Delete {target.type === "project" ? "Project" : "List"}
            </button>
          </span>
        )}
      </span>
    );
  }

  return (
    <aside
      className={`project-sidebar ${collapsed ? "project-sidebar--collapsed" : ""} ${mobileOpen ? "project-sidebar--mobile-open" : ""}`}
    >
      <button
        type="button"
        className="sidebar-collapse-button"
        onClick={onToggleSidebar}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? "›" : "‹"}
      </button>
      <div className="sidebar-heading">
        <h2>Projects</h2>
        <button
          className="icon-button"
          type="button"
          onClick={openProjectModal}
          aria-label="New project"
          title="Create new project"
        >
          +
        </button>
      </div>
      {error && <p className="sidebar-error">{error}</p>}
      <div className="project-tree">
        {projects.map((project) => (
          <section key={project.id} className="project-item">
            <div className="resource-row">
              <button
                type="button"
                className={`project-button ${selection.projectId === project.id ? "project-button--active" : ""}`}
                onClick={() =>
                  selectNavigation({ projectId: project.id, categoryId: null })
                }
              >
                <span onClick={(event) => toggleProject(event, project.id)}>
                  {expandedProjects[project.id] ? "▼" : "▶"}
                </span>
                <span className="project-icon" aria-hidden="true">
                  📁
                </span>
                <strong>{project.name}</strong>
                <em>{project.taskCount}</em>
              </button>
              {resourceMenu({ ...project, type: "project" })}
            </div>
            {expandedProjects[project.id] && (
              <div className="category-list">
                {(project.categories || []).map((category) => (
                  <div className="resource-row" key={category.id}>
                    <button
                      type="button"
                      className={`category-button ${selection.categoryId === category.id ? "category-button--active" : ""}`}
                      onClick={() =>
                        selectNavigation({
                          projectId: project.id,
                          categoryId: category.id,
                        })
                      }
                    >
                      <span>📋</span>
                      <span className="category-name">{category.name}</span>
                      <em>{category.taskCount}</em>
                    </button>
                    {resourceMenu({
                      ...category,
                      type: "category",
                      projectId: project.id,
                    })}
                  </div>
                ))}
                <button
                  type="button"
                  className="new-list-button"
                  onClick={() => openListModal(project.id)}
                >
                  + New list
                </button>
              </div>
            )}
          </section>
        ))}
        {!projects.length && (
          <p className="sidebar-empty">
            Create your first project to get started.
          </p>
        )}
      </div>
      <div className="sidebar-footer">
        <button
          type="button"
          className="theme-sidebar-toggle"
          onClick={onToggleTheme}
          title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          <span className="theme-sidebar-icon" aria-hidden="true">
            {darkMode ? "☀" : "☾"}
          </span>
          <span className="theme-sidebar-label">
            {darkMode ? "Light mode" : "Dark mode"}
          </span>
        </button>
      </div>
      {projectModalOpen && (
        <Dialog
          title="Create New Project"
          onClose={() => !saving && setProjectModalOpen(false)}
        >
          <form className="task-form" onSubmit={submitProject}>
            <label className="field">
              <span>Project Name *</span>
              <input
                autoFocus
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                maxLength={120}
              />
            </label>
            <label className="field">
              <span>Description</span>
              <textarea
                rows={3}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
              />
            </label>
            {formError && <p className="form-error">{formError}</p>}
            <div className="modal__actions">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setProjectModalOpen(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn--primary"
                disabled={!form.name.trim() || saving}
              >
                {saving ? "Creating..." : "Create Project"}
              </button>
            </div>
          </form>
        </Dialog>
      )}
      {listProjectId && (
        <Dialog
          title="Create New List"
          onClose={() => !saving && setListProjectId(null)}
        >
          <form className="task-form" onSubmit={submitCategory}>
            <label className="field">
              <span>List Name *</span>
              <input
                autoFocus
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                maxLength={120}
              />
            </label>
            {formError && <p className="form-error">{formError}</p>}
            <div className="modal__actions">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setListProjectId(null)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn--primary"
                disabled={!form.name.trim() || saving}
              >
                {saving ? "Creating..." : "Create List"}
              </button>
            </div>
          </form>
        </Dialog>
      )}
      {editTarget && (
        <Dialog
          title={editTarget.type === "project" ? "Edit Project" : "Edit List"}
          onClose={() => !saving && setEditTarget(null)}
        >
          <form className="task-form" onSubmit={submitEdit}>
            <label className="field">
              <span>
                {editTarget.type === "project" ? "Project Name" : "List Name"} *
              </span>
              <input
                autoFocus
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                maxLength={120}
              />
            </label>
            {editTarget.type === "project" && (
              <label className="field">
                <span>Description</span>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                />
              </label>
            )}
            {formError && <p className="form-error">{formError}</p>}
            <div className="modal__actions">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setEditTarget(null)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn--primary"
                disabled={!form.name.trim() || saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </Dialog>
      )}
      {deleteTarget && (
        <Dialog
          title={`Delete ${deleteTarget.type === "project" ? "Project" : "List"}?`}
          onClose={() => !saving && setDeleteTarget(null)}
        >
          <p className="dialog-message">
            Are you sure you want to delete <strong>{deleteTarget.name}</strong>
            ? This will also permanently delete its{" "}
            {deleteTarget.type === "project" ? "lists and tasks" : "tasks"}.
          </p>
          {deleteError && <p className="form-error">{deleteError}</p>}
          <div className="modal__actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setDeleteTarget(null)}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn--danger"
              onClick={confirmDelete}
              disabled={saving}
            >
              {saving
                ? "Deleting..."
                : `Delete ${deleteTarget.type === "project" ? "Project" : "List"}`}
            </button>
          </div>
        </Dialog>
      )}
    </aside>
  );
}
