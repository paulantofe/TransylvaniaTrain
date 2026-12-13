export interface NavbarProps {
  isAuthenticated?: boolean;
  isAdmin?: boolean;
  userName?: string;
}

// Render global navigation from authentication state supplied by the application.
export function Navbar({
  isAuthenticated = false,
  isAdmin = false,
  userName,
}: NavbarProps) {
  return (
    <header className="navbar">
      <nav className="navbar__inner" aria-label="Main navigation">
        <a
          className="navbar__brand"
          href="/"
          aria-label="TransylvaniaTrain home"
        >
          <span className="navbar__brand-mark" aria-hidden="true">
            TT
          </span>
          <span>TransylvaniaTrain</span>
        </a>

        <div className="navbar__links">
          {isAuthenticated ? (
            <>
              <a className="navbar__link" href="/reservations">
                My reservations
              </a>
              {isAdmin && (
                <>
                  <a className="navbar__link" href="/admin/trains">
                    Manage trains
                  </a>
                  <a className="navbar__link" href="/admin/validate">
                    Validate QR
                  </a>
                </>
              )}
              <span className="navbar__user" title={userName}>
                {userName || 'Account'}
              </span>
              <a className="navbar__link navbar__link--action" href="/logout">
                Log out
              </a>
            </>
          ) : (
            <>
              <a className="navbar__link" href="/login">
                Log in
              </a>
              <a className="navbar__link navbar__link--action" href="/register">
                Sign up
              </a>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
