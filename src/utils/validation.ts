export interface CustomerForm {
  name: string;
  phone: string;
}

export type FormErrors = Partial<Record<keyof CustomerForm, string>>;

/** Accepts Indian mobile numbers, with or without spaces or a +91 / 0 prefix. */
export function normalisePhone(input: string): string | null {
  const digits = input.replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export function validateCustomer({ name, phone }: CustomerForm): FormErrors {
  const errors: FormErrors = {};
  if (name.trim().length < 2) errors.name = 'Enter your name (at least 2 letters).';
  if (!normalisePhone(phone)) errors.phone = 'Enter a valid 10-digit mobile number.';
  return errors;
}
