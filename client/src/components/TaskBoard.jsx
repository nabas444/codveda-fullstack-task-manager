import { useEffect, useState, useCallback, useRef } from "react";
import { api } from "../api/client";
import StatusFilterBar from "./StatusFilterBar";
import TaskCard from "./TaskCard";
import TaskForm from "./TaskForm";
import Dialog from "./Dialog";

const COLUMNS = [
  { key: "todo", label: "To Do" },
  { key: "in-progress", label: "In Progress" },
  { key: "done", label: "Done" },
];

export default function TaskBoard({ projectId, categoryId, onChanged }) {
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    priority: "",
    sort: "newest",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [draggedTask, setDraggedTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const boardRef = useRef(null);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api.getTasks({
        status,
        projectId,
        categoryId,
        ...filters,
        page,
        limit: pageSize,
      });
      setTasks(result.data);
      setPagination(result.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, filters, page, pageSize, projectId, categoryId]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    setPage(1);
  }, [projectId, categoryId]);

  useEffect(() => {
    if (page > pagination.totalPages)
      setPage(Math.max(pagination.totalPages, 1));
  }, [page, pagination.totalPages]);

  function updateFilter(name, value) {
    setPage(1);
    setFilters((current) => ({ ...current, [name]: value }));
  }
  function goToPage(nextPage) {
    setPage(nextPage);
    boardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openCreateForm() {
    setEditingTask(null);
    setFormOpen(true);
  }

  function openEditForm(task) {
    setEditingTask(task);
    setFormOpen(true);
  }

  async function handleFormSubmit(values) {
    if (!categoryId && !editingTask?.categoryId) {
      throw new Error("Select a project list before creating a task.");
    }
    const ownership = {
      projectId: projectId || editingTask?.projectId,
      categoryId: categoryId || editingTask?.categoryId,
    };
    if (editingTask) {
      await api.updateTask(editingTask.id, {
        ...values,
        ...ownership,
      });
    } else {
      await api.createTask({ ...values, ...ownership });
    }
    setFormOpen(false);
    onChanged?.();
    await loadTasks(); // refetch so the board always reflects real DB state
  }

  async function handleDelete(task) {
    setDeleteError("");
    setDeletingTask(task);
  }

  async function confirmDelete() {
    if (!deletingTask) return;
    setDeleting(true);
    try {
      await api.deleteTask(deletingTask.id);
      setDeletingTask(null);
      onChanged?.();
      await loadTasks();
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  async function handleDrop(targetStatus) {
    if (!draggedTask || draggedTask.status === targetStatus) return;
    try {
      await api.updateTask(draggedTask.id, {
        ...draggedTask,
        status: targetStatus,
      });
      onChanged?.();
      setDraggedTask(null);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  function dateGroup(task) {
    if (!task.dueDate) return "Later";
    const due = new Date(`${task.dueDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekEnd = new Date(today);
    weekEnd.setDate(today.getDate() + (7 - today.getDay()));
    if (due.getTime() === today.getTime()) return "Today";
    if (due < today) return "Overdue";
    if (due <= weekEnd) return "This week";
    return "Later";
  }

  return (
    <div className="task-board" ref={boardRef}>
      <StatusFilterBar
        activeStatus={status}
        onChange={(value) => {
          setPage(1);
          setStatus(value);
        }}
        onNewTask={openCreateForm}
        filters={filters}
        onFilterChange={updateFilter}
        pageSize={pageSize}
        onPageSizeChange={(value) => {
          setPage(1);
          setPageSize(value);
        }}
      />

      <section className="summary-grid" aria-label="Task summary">
        <div>
          <strong>{pagination.total}</strong>
          <span>Matching tasks</span>
        </div>
        <div>
          <strong>
            {tasks.filter((task) => task.status === "todo").length}
          </strong>
          <span>To do</span>
        </div>
        <div>
          <strong>
            {tasks.filter((task) => task.status === "in-progress").length}
          </strong>
          <span>In progress</span>
        </div>
        <div>
          <strong>
            {tasks.filter((task) => task.status === "done").length}
          </strong>
          <span>Done</span>
        </div>
      </section>

      {error && <p className="banner banner--error">{error}</p>}
      {loading && <p className="banner">Loading tasks…</p>}

      {!loading && tasks.length === 0 && !error && (
        <p className="banner">
          No tasks yet. Click "+ New Task" to create one.
        </p>
      )}

      {!loading && tasks.length > 0 && (
        <div className="board-columns">
          {COLUMNS.filter((col) => !status || col.key === status).map((col) => (
            <div
              key={col.key}
              className="board-column"
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => handleDrop(col.key)}
            >
              <h2 className="board-column__title">
                {col.label}{" "}
                <span>
                  {tasks.filter((task) => task.status === col.key).length}
                </span>
              </h2>
              <div className="board-column__cards">
                {["Overdue", "Today", "This week", "Later"].map((group) => {
                  const groupedTasks = tasks.filter(
                    (task) =>
                      task.status === col.key && dateGroup(task) === group,
                  );
                  if (!groupedTasks.length) return null;
                  return (
                    <div className="date-group" key={group}>
                      <h3>{group}</h3>
                      {groupedTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onEdit={openEditForm}
                          onDelete={handleDelete}
                          onDragStart={setDraggedTask}
                        />
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            className="btn btn--ghost"
            disabled={page === 1}
            onClick={() => goToPage(page - 1)}
          >
            Previous
          </button>
          <div className="pagination__pages" aria-label="Task pages">
            {Array.from(
              { length: pagination.totalPages },
              (_, index) => index + 1,
            ).map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                className={`page-button ${pageNumber === page ? "page-button--active" : ""}`}
                aria-current={pageNumber === page ? "page" : undefined}
                onClick={() => goToPage(pageNumber)}
              >
                {pageNumber}
              </button>
            ))}
          </div>
          <span className="pagination__label">
            Showing {pagination.total ? (page - 1) * pageSize + 1 : 0}-
            {Math.min(page * pageSize, pagination.total)} of {pagination.total}{" "}
            tasks · Page {page} of {pagination.totalPages}
          </span>
          <button
            className="btn btn--ghost"
            disabled={page === pagination.totalPages}
            onClick={() => goToPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}

      {formOpen && (
        <TaskForm
          initialValues={editingTask}
          onSubmit={handleFormSubmit}
          onClose={() => setFormOpen(false)}
        />
      )}

      {deletingTask && (
        <Dialog
          title="Delete Task"
          onClose={() => !deleting && setDeletingTask(null)}
        >
          <p className="dialog-message">
            Are you sure you want to delete{" "}
            <strong>{deletingTask.title}</strong>? This action cannot be undone.
          </p>
          {deleteError && <p className="form-error">{deleteError}</p>}
          <div className="modal__actions">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setDeletingTask(null)}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn--danger"
              onClick={confirmDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete Task"}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
