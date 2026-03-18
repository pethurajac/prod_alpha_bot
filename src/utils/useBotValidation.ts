// src/utils/useBotValidation.ts

import { useEffect, useState } from "react";

export interface ValidationOptions {
  validateOnChange?: boolean;
}

export function useBotValidation<TForm>(
  formData: TForm,
  validateFn: (data: TForm) => Record<string, string>,
  options: ValidationOptions = {}
) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (options.validateOnChange) {
      setErrors(validateFn(formData));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData]);

  const validate = () => {
    const nextErrors = validateFn(formData);
    setErrors(nextErrors);
    return nextErrors;
  };

  const clearErrors = () => setErrors({});

  return {
    errors,
    validate,
    clearErrors,
    setErrors,
  };
}
