import { useId } from "react";

export default function TimePickerField({
  label,
  name,
  value,
  onChange,
  required = false,
  icon: Icon,
  className = "",
  error,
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

      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon className="h-5 w-5 text-gray-400" />
          </div>
        )}

        <input
          id={id}
          type="time"
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full px-4 py-2 border rounded-lg
            focus:outline-none focus:ring-4
            transition duration-200
            ${error ? "border-red-400 focus:ring-red-100" : "border-gray-300 focus:border-primary-500 focus:ring-primary-100"}
            ${Icon ? "pl-10" : ""}`}
        />
      </div>
      {error && <p id={`${id}-error`} role="alert" className="whitespace-pre-line text-red-500 text-xs mt-1 font-medium">{error}</p>}
    </div>
  );
}
