export default function FormErrors({ errors, inlineFields = [] }) {
  const remaining = errors.filter((error) => !inlineFields.includes(error.field));
  if (remaining.length === 0) {
    return null;
  }

  return (
    <ul role="alert" className="mb-4 list-inside list-disc rounded-lg bg-danger-50 p-3 text-sm text-danger-700">
      {remaining.map(({ field, code, message }) => (
        <li key={JSON.stringify([field, code, message])}>
          {field === "_request" ? message : `${field}: ${message}`}
        </li>
      ))}
    </ul>
  );
}
