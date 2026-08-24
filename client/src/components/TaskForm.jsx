import { useEffect, useState } from "react";

const EMPTY_TASK = {
  title: "",
  description: "",
  assignedTo: "",
  status: "todo",
  priority: "medium",
  dueDate: "",
};

// One controlled form reused for both create and edit through an initialValues prop.
export default function TaskForm({ initialValues, onSubmit, onClose }) {
  const [values, setValues] = useState(initialValues || EMPTY_TASK);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isEdit = Boolean(initialValues?.id);

  useEffect(() => {
    setValues(initialValues || EMPTY_TASK);
  }, [initialValues]);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!values.title.trim()) {
      setError("Title is required.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal__title">{isEdit ? "Edit Task" : "New Task"}</h2>
        <form onSubmit={handleSubmit} className="task-form">
          <label className="field">
            <span>Title</span>
            <input
              name="title"
              value={values.title}
              onChange={handleChange}
              autoFocus
            />
          </label>

          <label className="field">
            <span>Assigned to</span>
            <input
              name="assignedTo"
              value={values.assignedTo || ""}
              onChange={handleChange}
              placeholder="Team member"
            />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              name="description"
              value={values.description || ""}
              onChange={handleChange}
              rows={3}
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span>Status</span>
              <select
                name="status"
                value={values.status}
                onChange={handleChange}
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </label>

            <label className="field">
              <span>Priority</span>
              <select
                name="priority"
                value={values.priority}
                onChange={handleChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
          </div>

          <label className="field">
            <span>Due date</span>
            <input
              type="date"
              name="dueDate"
              value={values.dueDate || ""}
              onChange={handleChange}
            />
          </label>

          {error && <p className="form-error">{error}</p>}

          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting ? "Saving…" : isEdit ? "Save changes" : "Create task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
