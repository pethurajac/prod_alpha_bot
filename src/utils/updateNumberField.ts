// src/utils/updateNumericConfig.ts

/**
 * Safely updates numeric config values while typing.
 * Preserves empty + single decimal point inputs.
 * Allows gradual typing of decimals like .5 or 0.123
 */
export const updateNumericConfig = (
  prevConfig: Record<string, any>,
  key: string,
  value: string
) => {
  // allow clearing & typing "." at start
  if (value === "" || value === ".") {
    return { ...prevConfig, [key]: value };
  }

  // only valid decimal numbers
  if (/^\d*\.?\d*$/.test(value)) {
    return { ...prevConfig, [key]: value };
  }

  // invalid — keep old value
  return prevConfig;
};
