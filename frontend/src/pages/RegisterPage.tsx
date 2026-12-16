import { type FormEvent, useState } from 'react';
import { Button, Card, ErrorMessage, TextInput } from '../components';
import type { AuthResult } from '../types';

interface RegisterPageProps {
  onRegister: (result: AuthResult) => void;
  register: (input: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => Promise<AuthResult>;
}

export function RegisterPage({ onRegister, register }: RegisterPageProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    try {
      onRegister(await register({ firstName, lastName, email, password }));
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Sign-up failed. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <Card title="Create your account">
        <p className="auth-page__intro">Sign up to reserve seats and view tickets.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <ErrorMessage label="Sign-up unsuccessful" message={error} />}
          <div className="auth-form__row">
            <TextInput
              id="register-first-name"
              name="firstName"
              label="First name"
              autoComplete="given-name"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              required
            />
            <TextInput
              id="register-last-name"
              name="lastName"
              label="Last name"
              autoComplete="family-name"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              required
            />
          </div>
          <TextInput
            id="register-email"
            name="email"
            label="Email address"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <TextInput
            id="register-password"
            name="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <TextInput
            id="register-confirm-password"
            name="confirmPassword"
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
          <Button type="submit" size="large" loading={loading}>
            Create account
          </Button>
        </form>
        <p className="auth-page__footer">
          Already have an account? <a href="/login">Log in</a>
        </p>
      </Card>
    </main>
  );
}
