import './styles.css';
import { useEffect, useState } from 'react';
import {
  Button,
  ErrorMessage,
  LoadingSpinner,
  Navbar,
  PageContainer,
} from './components';
import {
  AboutFortressPage,
  BookPage,
  ContactPage,
  LoginPage,
  ManageTrainsPage,
  PricesPage,
  RegisterPage,
} from './pages';
import { getCurrentUser, login, register } from './services';
import type { AuthResult, AuthUser } from './types';

export function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', handlePopState);

    const token = localStorage.getItem('transylvania_train_auth');
    if (!token) {
      setAuthReady(true);
      return () => window.removeEventListener('popstate', handlePopState);
    }

    getCurrentUser(token)
      .then(setUser)
      .catch(() => localStorage.removeItem('transylvania_train_auth'))
      .finally(() => setAuthReady(true));

    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  function navigate(nextPath: string) {
    window.history.pushState({}, '', nextPath);
    setPath(nextPath);
  }

  function completeAuthentication(result: AuthResult) {
    localStorage.setItem('transylvania_train_auth', result.token);
    setUser(result.user);
    navigate('/');
  }

  function logout() {
    localStorage.removeItem('transylvania_train_auth');
    setUser(null);
    navigate('/');
  }

  if (!authReady) {
    return (
      <>
        <Navbar />
        <PageContainer className="app-shell">
          <LoadingSpinner label="Checking your session" />
        </PageContainer>
      </>
    );
  }

  return (
    <>
      <Navbar
        isAuthenticated={Boolean(user)}
        isAdmin={user?.role === 'ADMIN'}
        userName={user ? `${user.firstName} ${user.lastName}` : undefined}
        onLogout={logout}
      />
      {path === '/login' ? (
        <LoginPage onLogin={completeAuthentication} login={login} />
      ) : path === '/register' ? (
        <RegisterPage onRegister={completeAuthentication} register={register} />
      ) : path === '/admin/trains' ? (
        user?.role === 'ADMIN' ? (
          <ManageTrainsPage
            token={localStorage.getItem('transylvania_train_auth') ?? ''}
          />
        ) : (
          <PageContainer className="app-shell">
            <ErrorMessage
              fullPage
              label="Admin access required"
              message={
                user
                  ? 'You do not have permission to manage trains.'
                  : 'Please log in with an administrator account to continue.'
              }
            />
          </PageContainer>
        )
        ) : path === '/book' ? (
   <BookPage
     user={user}
     token={localStorage.getItem('transylvania_train_auth')}
   />
      ) : path === '/contact' ? (
        <ContactPage />
      ) : path === '/prices' ? (
        <PricesPage />
      ) : path === '/about-fortress' ? (
        <AboutFortressPage />
      ) : (
        <PageContainer className="app-shell">
          <p className="eyebrow">Train reservations</p>
          <h1>Welcome to TransylvaniaTrain</h1>
          {user ? (
            <p>
              Signed in as {user.firstName}. Your account is ready for booking
              reservations.
            </p>
          ) : (
            <p>Explore train schedules and sign in to reserve your seat.</p>
          )}
          <Button onClick={() => navigate('/book')}>Reserve a seat</Button>
        </PageContainer>
      )}
    </>
  );
}
