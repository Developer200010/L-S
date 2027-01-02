export type FormState = {
  ok?: boolean;
  /** Heads the confirmation dialog. */
  title?: string;
  message?: string;
  /** Problems to show under single fields, by field name. */
  errors?: Record<string, string>;
  reference?: string;
  lines?: string[];
  links?: { label: string; href: string }[];
};

export type FormAction = (state: FormState, data: FormData) => Promise<FormState>;
