'use client';

import {
  ADMIN_PASSWORD_CHANGE_MIN_LENGTH,
  readChangePasswordResponse,
  readErrorResponse,
} from '@bigsale/contracts/client';
import { useState, type FormEvent } from 'react';

interface FormError {
  message: string;
  fields?: Record<string, string>;
}

interface ChangeSuccess {
  sessionsRevoked: number;
}

interface PasswordFieldProps {
  id: string;
  label: string;
  toggleLabel: string;
  value: string;
  autoComplete: 'current-password' | 'new-password';
  visible: boolean;
  error?: string;
  help?: string;
  onChange: (value: string) => void;
  onToggle: () => void;
}

function PasswordField({
  id,
  label,
  toggleLabel,
  value,
  autoComplete,
  visible,
  error,
  help,
  onChange,
  onToggle,
}: PasswordFieldProps) {
  const describedBy = [help ? `${id}-help` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-bold">
        {label}
      </label>
      <div className="relative mt-1">
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className="block min-h-11 w-full rounded-xl border border-ink/30 bg-white py-2 pl-3 pr-28 text-base"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={visible}
          aria-label={`${visible ? 'Slėpti' : 'Rodyti'} ${toggleLabel}`}
          className="absolute inset-y-0 right-0 inline-flex min-h-11 min-w-16 items-center justify-center rounded-r-xl px-3 text-sm font-bold underline decoration-2 underline-offset-2"
        >
          {visible ? 'Slėpti' : 'Rodyti'}
        </button>
      </div>
      {help ? (
        <p id={`${id}-help`} className="mt-1 text-xs text-ink/60">
          {help}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-pop-magenta">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [visible, setVisible] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [error, setError] = useState<FormError | null>(null);
  const [success, setSuccess] = useState<ChangeSuccess | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function toggle(field: keyof typeof visible): void {
    setVisible((current) => ({ ...current, [field]: !current[field] }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (submitting) {
      return;
    }
    setError(null);
    setSuccess(null);

    if (!currentPassword) {
      setError({
        message: 'Įveskite dabartinį slaptažodį.',
        fields: { currentPassword: 'Dabartinis slaptažodis yra privalomas.' },
      });
      return;
    }
    if (newPassword.length < ADMIN_PASSWORD_CHANGE_MIN_LENGTH) {
      setError({
        message: `Naujas slaptažodis turi būti bent ${ADMIN_PASSWORD_CHANGE_MIN_LENGTH} simbolių.`,
        fields: {
          newPassword: `Bent ${ADMIN_PASSWORD_CHANGE_MIN_LENGTH} simboliai.`,
        },
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setError({
        message: 'Nauji slaptažodžiai nesutampa.',
        fields: { confirmPassword: 'Pakartokite tą patį naują slaptažodį.' },
      });
      return;
    }
    if (newPassword === currentPassword) {
      setError({
        message: 'Naujas slaptažodis turi skirtis nuo dabartinio.',
        fields: { newPassword: 'Pasirinkite kitą slaptažodį.' },
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (response.status === 401) {
        window.location.assign(
          '/admin/login?returnUrl=/admin/account&reason=session-expired',
        );
        return;
      }

      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (response.ok) {
        const parsed = readChangePasswordResponse(payload);
        if (!parsed) {
          setError({ message: 'API grąžino netikėtą atsakymą.' });
          return;
        }
        setSuccess({ sessionsRevoked: parsed.sessionsRevoked });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setVisible({ current: false, next: false, confirm: false });
        return;
      }

      const parsedError = readErrorResponse(payload);
      setError(
        parsedError
          ? {
              message: parsedError.error.message,
              fields: parsedError.error.fields,
            }
          : { message: 'Nepavyko pakeisti slaptažodžio. Bandykite dar kartą.' },
      );
    } catch {
      setError({
        message: 'Nepavyko pakeisti slaptažodžio. Patikrinkite ryšį ir bandykite dar kartą.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
      <PasswordField
        id="current-password"
        label="Dabartinis slaptažodis"
        toggleLabel="dabartinį slaptažodį"
        value={currentPassword}
        autoComplete="current-password"
        visible={visible.current}
        error={error?.fields?.currentPassword}
        onChange={setCurrentPassword}
        onToggle={() => toggle('current')}
      />

      <PasswordField
        id="new-password"
        label="Naujas slaptažodis"
        toggleLabel="naują slaptažodį"
        value={newPassword}
        autoComplete="new-password"
        visible={visible.next}
        error={error?.fields?.newPassword}
        help={`Bent ${ADMIN_PASSWORD_CHANGE_MIN_LENGTH} simboliai. Jokių privalomų didžiųjų raidžių, skaičių ar specialiųjų simbolių.`}
        onChange={setNewPassword}
        onToggle={() => toggle('next')}
      />

      <PasswordField
        id="confirm-password"
        label="Pakartokite naują slaptažodį"
        toggleLabel="pakartotą slaptažodį"
        value={confirmPassword}
        autoComplete="new-password"
        visible={visible.confirm}
        error={error?.fields?.confirmPassword}
        onChange={setConfirmPassword}
        onToggle={() => toggle('confirm')}
      />

      <div aria-live="polite" className="space-y-3">
        {error ? (
          <div role="alert" className="rounded-xl border border-pop-magenta/40 bg-paper p-3">
            <p className="text-sm font-bold text-pop-magenta">{error.message}</p>
          </div>
        ) : null}
        {success ? (
          <div role="status" className="rounded-xl border border-pop-blue/40 bg-paper p-3">
            <p className="text-sm font-bold">Slaptažodis pakeistas.</p>
            <p className="mt-1 text-sm text-ink/70">
              {success.sessionsRevoked > 0
                ? `Atjungta kitų aktyvių sesijų: ${success.sessionsRevoked}.`
                : 'Kitų aktyvių sesijų nebuvo.'}
            </p>
          </div>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-pop-yellow px-5 text-base font-black text-ink ring-2 ring-ink disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {submitting ? 'Keičiama…' : 'Pakeisti slaptažodį'}
      </button>
    </form>
  );
}
