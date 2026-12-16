import { type FormEvent, useState } from 'react';
import { Button, Card, ErrorMessage, TextInput } from '../components';
import type { AuthResult } from '../types';

interface LoginPageProps {
  onLogin: (result: AuthResult) => void;
  login: (email: string, password: string) => Promise<AuthResult>;
}

export function LoginPage({ onLogin, login }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      onLogin(await login(email, password));
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'Login failed. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <Card title="Welcome back">
        <p className="auth-page__intro">Log in to manage your train reservations.</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <ErrorMessage label="Login unsuccessful" message={error} />}
          <TextInput
            id="login-email"
            name="email"
            label="Email address"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <TextInput
            id="login-password"
            name="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <Button type="submit" size="large" loading={loading}>
            Log in
          </Button>
        </form>
        <p className="auth-page__footer">
          New here? <a href="/register">Create an account</a>
        </p>
      </Card>
    </main>
  );
}
