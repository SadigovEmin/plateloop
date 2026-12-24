import "../styles/forms.css";

// One labelled field with its hint and error.
// Use multiline for a textarea; other props go to the input itself.
function TextField({ label, name, error, hint, multiline, ...inputProps }) {
  const Input = multiline ? "textarea" : "input";
  const helpId = `${name}-help`;

  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>

      <Input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? helpId : undefined}
        {...inputProps}
      />

      {(error || hint) && (
        <p id={helpId} className={error ? "field-error" : "field-hint"}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

export default TextField;
