import { useState } from "react";
import { createPortal } from "react-dom";

const Modal: React.FC<{ onClose: () => void; children: React.ReactNode }> = ({
  onClose,
  children,
}) =>
  createPortal(
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-32"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div className="w-80 rounded-lg border border-white/10 bg-[#252526] p-4 text-sm text-gray-200 shadow-2xl">
        {children}
      </div>
    </div>,
    document.body,
  );

const cancelClass = "rounded px-3 py-1.5 hover:bg-white/10";

interface NameDialogProps {
  title: string;
  placeholder: string;
  validate: (name: string) => string | null; // بترجع رسالة الغلط
  onSubmit: (name: string) => void;
  onClose: () => void;
}

export const NameDialog: React.FC<NameDialogProps> = ({
  title,
  placeholder,
  validate,
  onSubmit,
  onClose,
}) => {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <Modal onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const value = name.trim();
          const message = validate(value);
          if (message) return setError(message);
          onSubmit(value);
          onClose();
        }}
      >
        <p className="mb-2 font-medium">{title}</p>
        <input
          autoFocus
          value={name}
          placeholder={placeholder}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          className="w-full rounded border border-white/20 bg-[#1e1e1e] px-2 py-1.5 outline-none focus:border-blue-500"
        />
        {error && <p className="mt-1 text-red-400">{error}</p>}
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={cancelClass}>
            Cancel
          </button>
          <button
            type="submit"
            className="rounded bg-blue-600 px-3 py-1.5 hover:bg-blue-500"
          >
            Create
          </button>
        </div>
      </form>
    </Modal>
  );
};

export const ConfirmDialog: React.FC<{
  message: string;
  onConfirm: () => void;
  onClose: () => void;
}> = ({ message, onConfirm, onClose }) => (
  <Modal onClose={onClose}>
    <p>{message}</p>
    <div className="mt-4 flex justify-end gap-2">
      <button autoFocus onClick={onClose} className={cancelClass}>
        Cancel
      </button>
      <button
        onClick={() => {
          onConfirm();
          onClose();
        }}
        className="rounded bg-red-600 px-3 py-1.5 hover:bg-red-500"
      >
        Delete
      </button>
    </div>
  </Modal>
);
