import { useAction } from "../lib/hooks.js";
import { Button, TextInput, TextArea } from "./Primitives.jsx";
import { ErrorState } from "./States.jsx";

export function RecordForm({ fields, values = {}, submit, onSaved, label = "Save" }) {
  const action = useAction();
  return (
    <form className="stack" onSubmit={async (event) => {
      event.preventDefault();
      const form = Object.fromEntries(new FormData(event.currentTarget));
      const result = await action.run(() => submit(form));
      if (result !== null) onSaved?.(result);
    }}>
      <div className="form-grid">
        {fields.map(({ name, label, options, multiline, ...props }) => {
          const value = values[name] ?? "";
          if (options) return (
            <label key={name} className="field"><span className="field-label">{label}</span>
              <select className="select" name={name} defaultValue={value} {...props}>
                {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
              </select>
            </label>
          );
          const Input = multiline ? TextArea : TextInput;
          return <Input key={name} name={name} label={label} defaultValue={value} error={action.error?.fields?.[name]} {...props} />;
        })}
      </div>
      {action.error && <ErrorState error={action.error} compact />}
      <div className="row"><Button type="submit" loading={action.pending}>{label}</Button></div>
    </form>
  );
}

