/**
 * Owner of the website and controller of the contact form data, shown in the legal pages.
 * The repository is public: only add what the organisers agree to publish, and never
 * copy the CONTACT_TO secret here without their permission.
 */
export const OWNER = {
  name: "Asociación Cultural Kabila Alamines de Abu-l-Hassán",
  // Pending from the organisers: fill in every empty value. `pnpm run deploy` stops until then.
  taxId: "",
  address: "",
  /** Public address for data protection requests. */
  email: "",
  /** Associations register and number (LSSI-CE art. 10.1.b). Remove if not registered. */
  registry: "",
  /**
   * Provider and country of the mailbox that receives the contact form. If it processes data
   * outside the EEA, add the safeguard to the privacy page.
   */
  mailProvider: "",
};

export const LEGAL_UPDATED = "31 de diciembre de 2026";

/** The value, or a visible mark while the organisers haven't sent it. */
export function orPending(value: string): string {
  return value || "[pendiente]";
}
