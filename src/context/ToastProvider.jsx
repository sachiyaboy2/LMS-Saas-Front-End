import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { CheckCircle2, Info, XCircle, X } from "lucide-react";

const ToastContext = createContext(null);
let nextId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((items) => items.filter((item) => item.id !== id));
  }, []);

  const push = useCallback(
    (type, title, message = "") => {
      const id = nextId++;
      setToasts((items) => [...items.slice(-2), { id, type, title, message }]);
      window.setTimeout(() => dismiss(id), 5200);
      return id;
    },
    [dismiss],
  );

  const value = useMemo(
    () => ({
      toasts,
      dismiss,
      toast: {
        success: (title, message) => push("success", title, message),
        error: (title, message) => push("error", title, message),
        info: (title, message) => push("info", title, message),
      },
    }),
    [toasts, dismiss, push],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toasts.map((item) => {
          const Icon = item.type === "success" ? CheckCircle2 : item.type === "error" ? XCircle : Info;
          return (
            <div key={item.id} className={`toast ${item.type}`}>
              <span className="icon-tile">
                <Icon />
              </span>
              <div className="grow">
                <div className="t-title">{item.title}</div>
                {item.message ? <div className="t-msg">{item.message}</div> : null}
              </div>
              <button type="button" className="icon-btn bare" style={{ color: "rgba(255,255,255,.6)", width: 28, height: 28 }} onClick={() => dismiss(item.id)} aria-label="Dismiss">
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}
