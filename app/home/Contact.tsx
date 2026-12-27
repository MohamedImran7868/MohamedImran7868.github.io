import { type ComponentProps, useEffect, useRef } from 'react';
import { Icon } from '~/components/Icon';
import { OutLink } from '~/components/OutLink';
import { ResumeLink } from '~/components/ResumeLink';
import { useLanguage } from '~/lib/language';
import { GITHUB_URL, LINKEDIN_URL } from '~/lib/site';
import { useRoom } from '~/state/RoomProvider';
import { Section } from './Section';
import { type Field, useContactForm } from './useContactForm';

const MESSAGE_LIMIT = 2000;

export const Contact = () => {
  const { w } = useLanguage();
  const { room } = useRoom();
  const text = w.contact;
  const { form, values, errors, status, change, submit, startAgain } = useContactForm(() => {
    room.current?.buzz();
    navigator.vibrate?.(30);
  });
  const isSending = status === 'sending';
  const problem = status === 'failed' ? text.errors.failed : status === 'offline' ? text.errors.offline : null;

  const field = (name: Field) => ({
    name,
    label: text[name],
    error: errors[name] && text.errors[name],
    value: values[name],
    readOnly: isSending,
    onChange: (event: { target: { value: string } }) => change(name, event.target.value),
  });

  if (status === 'sent') {
    return (
      <Section place="contact">
        <Sent onAgain={startAgain} />
      </Section>
    );
  }

  return (
    <Section place="contact">
      <h2 id="contact-title">{text.title}</h2>
      <p>{text.text}</p>
      <form ref={form} className="contact-form" noValidate onSubmit={(event) => void submit(event)}>
        <TextField {...field('name')} autoComplete="name" />
        <TextField {...field('email')} type="email" autoComplete="email" />
        <TextField {...field('message')} isLong maxLength={MESSAGE_LIMIT} />
        <label className="hidden-text" aria-hidden="true">
          {text.trap}
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        <div role="alert">
          {problem && (
            <p className="problem">
              <Icon name="warning" />
              {problem}
            </p>
          )}
        </div>
        <button type="submit" className="button wide" aria-disabled={isSending}>
          {isSending ? text.sending : problem ? text.retry : text.send}
        </button>
      </form>
      <ContactLinks />
    </Section>
  );
};

const ContactLinks = () => (
  <div className="contact-links">
    <ResumeLink />
    <OutLink href={GITHUB_URL}>GitHub</OutLink>
    <OutLink href={LINKEDIN_URL}>LinkedIn</OutLink>
  </div>
);

type TextFieldProps = Omit<ComponentProps<'input'>, 'onChange'> & {
  name: Field;
  label: string;
  error?: string;
  isLong?: boolean;
  onChange: (event: { target: { value: string } }) => void;
};

const TextField = ({ name, label, error, isLong, type, ...rest }: TextFieldProps) => {
  const { value, readOnly, maxLength, autoComplete, onChange } = rest;
  const shared = {
    id: `contact-${name}`,
    className: 'field',
    name,
    value,
    readOnly,
    maxLength,
    autoComplete,
    onChange,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `contact-${name}-error` : undefined,
  };
  return (
    <div>
      <label htmlFor={shared.id}>{label}</label>
      {isLong ? <textarea {...shared} rows={2} /> : <input {...shared} type={type} />}
      {error && (
        <p id={`contact-${name}-error`} className="field-error">
          <Icon name="warning" size={16} />
          {error}
        </p>
      )}
    </div>
  );
};

const Sent = ({ onAgain }: { onAgain: () => void }) => {
  const { w } = useLanguage();
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus({ preventScroll: true }), []);
  return (
    <>
      <div className="sent-top">
        <span className="big-tick">
          <Icon name="tick" size={24} />
        </span>
        <h2 id="contact-title" ref={title} tabIndex={-1}>
          {w.contact.sentTitle}
        </h2>
      </div>
      <p>{w.contact.sentText}</p>
      <div className="row">
        <ResumeLink className="button" />
        <button type="button" className="button quiet" onClick={onAgain}>
          {w.contact.again}
        </button>
      </div>
      <ContactLinks />
    </>
  );
};
