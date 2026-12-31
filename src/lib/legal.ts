/**
 * Owner of the website and controller of the contact form data, shown in the legal pages.
 * The repository is public: only add what the organisers agree to publish, and never
 * copy the CONTACT_TO secret here without their permission.
 */
export const OWNER = {
  name: "Asociación Cultural Kabila Alamines de Abu-l-Hassán",
  // Pending from the organisers: fill in these three before publishing.
  taxId: "",
  address: "",
  /** Public address for data protection requests. */
  email: "",
};

export const LEGAL_UPDATED = "31 de diciembre de 2026";

/** The value, or a visible mark while the organisers haven't sent it. */
export function orPending(value: string): string {
  return value || "[pendiente]";
}
