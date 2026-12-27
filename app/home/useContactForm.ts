import { type FormEvent, useRef, useState } from 'react';

const SERVICE = 'service_t8aoi7x';
const TEMPLATE = 'template_8hm7fjv';
const PUBLIC_KEY = 'LKz3fqE9oYlqBSyKn';
const LONGEST_WAIT = 10_000;

export type Field = 'name' | 'email' | 'message';
type Status = 'idle' | 'sending' | 'sent' | 'failed' | 'offline';
type Errors = Partial<Record<Field, true>>;

const fields: Field[] = ['name', 'email', 'message'];
const empty: Record<Field, string> = { name: '', email: '', message: '' };

const isMissing: Record<Field, (value: string) => boolean> = {
  name: (value) => !value.trim(),
  email: (value) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
  message: (value) => !value.trim(),
};

const sendEmail = async (values: Record<Field, string>) => {
  const { send } = await import('@emailjs/browser');
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tooLong = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('The email service took too long')), LONGEST_WAIT);
  });
  await Promise.race([send(SERVICE, TEMPLATE, values, { publicKey: PUBLIC_KEY }), tooLong]).finally(() => clearTimeout(timer));
};

export const useContactForm = (onSent: () => void) => {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const form = useRef<HTMLFormElement>(null);

  const change = (field: Field, value: string) => {
    setValues((before) => ({ ...before, [field]: value }));
    if (errors[field] && !isMissing[field](value)) setErrors((before) => ({ ...before, [field]: undefined }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending') return;
    const wrong = fields.filter((field) => isMissing[field](values[field]));
    setErrors(Object.fromEntries(wrong.map((field) => [field, true])));
    const [first] = wrong;
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    // Only robots fill in the hidden field. They are told it worked.
    if (new FormData(event.currentTarget).get('website')) {
      setStatus('sent');
      return;
    }

    setStatus('sending');
    try {
      await sendEmail(values);
      // The text is cleared only after the service said yes.
      setValues(empty);
      setStatus('sent');
      onSent();
    } catch (error) {
      console.error('The contact form did not send', error);
      setStatus(navigator.onLine ? 'failed' : 'offline');
    }
  };

  return { form, values, errors, status, change, submit, startAgain: () => setStatus('idle') };
};
