import { useState } from "react";
import TextField from "./TextField";
import Message from "./Message";
import { validateProfile } from "../utils/validation";

function ProfileForm({ user, onSave, onCancel }) {
  const isBusiness = user.roles.includes("provider");

  const [values, setValues] = useState({
    name: user.name,
    avatarUrl: user.avatarUrl || "",
    location: user.location || "",
    bio: user.bio || "",
    businessName: user.attributes.businessName || "",
    businessType: user.attributes.businessType || "",
    businessAddress: user.attributes.businessAddress || "",
    openingHours: user.attributes.openingHours || ""
  });

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setValues({ ...values, [name]: value });
    setErrors({ ...errors, [name]: "" });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const newErrors = validateProfile(values);
    setErrors(newErrors);
    setFormError("");

    if (Object.keys(newErrors).length > 0) return;

    const changes = {
      name: values.name.trim(),
      avatarUrl: values.avatarUrl.trim() || null,
      location: values.location.trim(),
      bio: values.bio.trim()
    };

    // Customers have no business details, so we do not send them.
    if (isBusiness) {
      changes.attributes = {
        businessName: values.businessName.trim(),
        businessType: values.businessType.trim(),
        businessAddress: values.businessAddress.trim(),
        openingHours: values.openingHours.trim()
      };
    }

    setSaving(true);

    try {
      await onSave(changes);
    } catch (err) {
      setErrors(err.details || {});
      setFormError(err.message);
      setSaving(false);
    }
  }

  // Shared props for every text field
  function field(name) {
    return {
      name,
      value: values[name],
      error: errors[name],
      onChange: handleChange
    };
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {formError && <Message type="error">{formError}</Message>}

      <TextField label="Name" {...field("name")} />
      <TextField label="Location" maxLength={2000} {...field("location")} />
      <TextField
        label="Photo link (optional)"
        type="url"
        placeholder="https://"
        {...field("avatarUrl")}
      />
      <TextField
        label="About you"
        multiline
        rows={4}
        maxLength={2000}
        {...field("bio")}
      />

      {isBusiness && (
        <>
          <h2>Business details</h2>
          <TextField label="Business name" maxLength={2000} {...field("businessName")} />
          <TextField label="Business type" maxLength={2000} {...field("businessType")} />
          <TextField label="Address" maxLength={2000} {...field("businessAddress")} />
          <TextField
            label="Opening hours"
            hint="For example 09:00–18:00"
            maxLength={2000}
            {...field("openingHours")}
          />
        </>
      )}

      <div className="actions">
        <button className="btn" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save profile"}
        </button>
        <button
          className="btn btn-secondary"
          type="button"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default ProfileForm;
