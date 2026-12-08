import { useCallback, useState } from "react";
import { ConfirmDialog } from "./Overlay.jsx";
import { Button } from "./Primitives.jsx";
import { ErrorState } from "./States.jsx";
import { useAction } from "../lib/hooks.js";
import api from "../lib/api.js";

export function DeleteRecord({ path, name, label, message, onDeleted }) {
  const [open, setOpen] = useState(false);
  const action = useAction();
  const close = useCallback(() => setOpen(false), []);
  const remove = async () => {
    const result = await action.run(() => api.del(path));
    setOpen(false);
    if (result) onDeleted();
  };
  return (
    <>
      <div className="row">
        <Button variant="danger" onClick={() => setOpen(true)}>
          {label}
        </Button>
      </div>
      {action.error && <ErrorState error={action.error} compact />}
      <ConfirmDialog
        open={open}
        onClose={action.pending ? undefined : close}
        onConfirm={remove}
        title={label + "?"}
        message={message || name}
        confirmLabel={label}
        danger
        pending={action.pending}
      />
    </>
  );
}
