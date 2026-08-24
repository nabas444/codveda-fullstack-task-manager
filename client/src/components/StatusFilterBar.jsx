const FILTERS = [
  { value: "", label: "All" },
  { value: "todo", label: "To Do" },
  { value: "in-progress", label: "In Progress" },
  { value: "done", label: "Done" },
];

export default function StatusFilterBar({
  activeStatus,
  onChange,
  onNewTask,
  filters,
  onFilterChange,
  pageSize,
  onPageSizeChange,
}) {
  return (
    <div className="filter-bar">
      <div className="filter-bar__pills">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            className={`pill ${activeStatus === f.value ? "pill--active" : ""}`}
            onClick={() => onChange(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="filter-bar__actions">
        <input
          className="search-input"
          type="search"
          placeholder="Search tasks..."
          value={filters.search}
          onChange={(event) => onFilterChange("search", event.target.value)}
          aria-label="Search tasks"
        />
        <select
          value={filters.priority}
          onChange={(event) => onFilterChange("priority", event.target.value)}
          aria-label="Filter by priority"
        >
          <option value="">All priorities</option>
          <option value="high">High priority</option>
          <option value="medium">Medium priority</option>
          <option value="low">Low priority</option>
        </select>
        <select
          value={filters.sort}
          onChange={(event) => onFilterChange("sort", event.target.value)}
          aria-label="Sort tasks"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="dueSoon">Due soon</option>
          <option value="priority">Priority</option>
        </select>
        <select
          value={pageSize}
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
          aria-label="Tasks per page"
        >
          <option value="5">5 per page</option>
          <option value="10">10 per page</option>
          <option value="20">20 per page</option>
        </select>
        <button type="button" className="btn btn--primary" onClick={onNewTask}>
          + New Task
        </button>
      </div>
    </div>
  );
}
