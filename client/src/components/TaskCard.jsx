export default function TaskCard({ task, onEdit, onDelete, onDragStart }) {
  const dueDate = task.dueDate ? new Date(`${task.dueDate}T00:00:00`) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const overdue = dueDate && dueDate < today && task.status !== "done";

  return (
    <div
      className={`task-card ${overdue ? "task-card--overdue" : ""}`}
      draggable
      onDragStart={() => onDragStart(task)}
    >
      <div className="task-card__badges">
        <span className={`badge badge--priority-${task.priority}`}>
          {task.priority}
        </span>
        <span className={`badge badge--status-${task.status}`}>
          {task.status}
        </span>
      </div>
      <h3 className="task-card__title">{task.title}</h3>
      {task.assignedTo && (
        <p className="task-card__assignee">Assigned to {task.assignedTo}</p>
      )}
      {task.description && (
        <p className="task-card__desc">{task.description}</p>
      )}
      {task.dueDate && (
        <p className="task-card__due">
          {overdue ? "Overdue" : "Due"} {task.dueDate}
        </p>
      )}
      <div className="task-card__actions">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => onEdit(task)}
        >
          Edit
        </button>
        <button
          type="button"
          className="btn btn--danger"
          onClick={() => onDelete(task)}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
