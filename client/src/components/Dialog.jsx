import { useEffect } from "react";

export default function Dialog({ title, children, onClose, labelledBy }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy || "dialog-title"}
      >
        <h2 className="modal__title" id={labelledBy || "dialog-title"}>
          {title}
        </h2>
        {children}
      </section>
    </div>
  );
}
