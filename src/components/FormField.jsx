// Label + control + hint + error message. The control itself is passed as
// children and gets its aria attributes from useForm().field().
export default function FormField({ id, label, required = false, hint, error, children, inline = false }) {
  return (
    <div className="order-form__field">
      {inline ? (
        <label className="order-form__label order-form__agreement" htmlFor={id}>
          {children}
          <span>
            {label}
            {required && <span className="order-form__required" aria-hidden="true"> *</span>}
          </span>
        </label>
      ) : (
        <>
          <label className="order-form__label" htmlFor={id} id={`${id}-label`}>
            {label}
            {required && <span className="order-form__required" aria-hidden="true"> *</span>}
          </label>
          {children}
        </>
      )}
      {hint && <small className="order-form__hint" id={`${id}-hint`}>{hint}</small>}
      {error && <p className="order-form__error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
