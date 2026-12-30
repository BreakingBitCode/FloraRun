export const CONTACT_LIMITS = {
  name: { min: 2, max: 80 },
  email: { max: 254 },
  message: { min: 10, max: 2000 },
} as const;

export interface ContactData {
  name: string;
  email: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactData, string>>;

export type ContactResult = { ok: true; data: ContactData } | { ok: false; errors: ContactErrors };

const EMAIL_PATTERN = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Trims and checks the form fields. Errors are in Spanish, ready to show. */
export function validateContact(input: Record<string, unknown>): ContactResult {
  const data: ContactData = {
    // The name goes in the email subject, so it must stay on a single line.
    name: text(input.name).replace(/\s+/g, " "),
    email: text(input.email),
    message: text(input.message),
  };
  const errors: ContactErrors = {};
  const { name, email, message } = CONTACT_LIMITS;

  if (data.name.length < name.min) errors.name = "Escribe tu nombre.";
  else if (data.name.length > name.max) errors.name = `Usa ${name.max} caracteres como máximo.`;

  if (data.email.length > email.max || !EMAIL_PATTERN.test(data.email)) {
    errors.email = "Escribe un email válido, por ejemplo ana@correo.es.";
  }

  if (data.message.length < message.min) {
    errors.message = `Cuéntanos un poco más (mínimo ${message.min} caracteres).`;
  } else if (data.message.length > message.max) {
    errors.message = `Usa ${message.max} caracteres como máximo.`;
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, data };
}
