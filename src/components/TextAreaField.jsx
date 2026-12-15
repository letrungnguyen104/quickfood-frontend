import { useId } from "react";

export default function TextAreaField({
  label,
  name,
  value,
  onChange,
  placeholder,
  rows = 3,
  required = false,
  error,
  className = "",
}) {
  const id = useId();
  return (
    <div className={`mb-4 w-full ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-sm font-semibold mb-2 text-gray-700">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <textarea
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        placeholder={placeholder}
        className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-4 transition duration-200 resize-y ${
          error
            ? "border-red-400 focus:ring-red-100"
            : "border-gray-300 focus:border-primary-500 focus:ring-primary-100"
        }`}
      />

      {error && (
        <p id={`${id}-error`} role="alert" className="whitespace-pre-line text-red-500 text-xs mt-1 font-medium">
          {error}
        </p>
      )}
    </div>
  );
}
