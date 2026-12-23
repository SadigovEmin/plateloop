function isImageAddress(value) {
  if (value.startsWith("/images/")) return true;

  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

// Returns an object with errors: { fieldName: "message" }.
// An empty object means that the form is valid.
export function validateProfile(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = "Enter your name.";
  } else if (values.name.length > 120) {
    errors.name = "Name can have at most 120 characters.";
  }

  if (values.avatarUrl.trim() && !isImageAddress(values.avatarUrl.trim())) {
    errors.avatarUrl = "Enter a link that starts with http:// or https://.";
  }

  return errors;
}
