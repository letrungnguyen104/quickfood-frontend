import { useState } from "react";
import { normalizeApiError } from "../services/apiError";
import { Toast } from "../utils/toast";

export default function useApiFormErrors() {
  const [errors, setErrors] = useState([]);

  function showError(error) {
    const failure = normalizeApiError(error);
    setErrors(failure.errors);
    if (failure.errors.length === 0) {
      Toast.error(failure.message);
    }
  }

  function captureInvalid(event) {
    const field = event.target.name;
    if (!field) return;
    event.preventDefault();
    const message = event.target.validationMessage;
    setErrors((current) => [
      ...current.filter((error) => error.field !== field),
      { field, code: "INVALID_VALUE", message },
    ]);
  }

  return {
    errors,
    showError,
    captureInvalid,
    reset: () => setErrors([]),
    clear: (field) => setErrors((current) => current.filter((error) => error.field !== field)),
    forField: (field) => errors.filter((error) => error.field === field).map((error) => error.message).join("\n"),
  };
}
