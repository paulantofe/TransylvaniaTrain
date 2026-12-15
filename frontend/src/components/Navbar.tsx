import logoUrl from '../../assets/ransnov_shuttle_logo.svg';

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
          aria-label="Râșnov Shuttle home"
        >
          <img
            className="navbar__brand-logo"
            src={logoUrl}
            alt="Râșnov Shuttle logo"
          />
          <span>Râșnov Shuttle</span>
        </a>

        <div className="navbar__main-links">
          <a className="navbar__link" href="/book">
            Book
          </a>
        </div>

        <div className="navbar__actions">
          <div className="navbar__language" aria-label="Language selection">
            <a
              className="navbar__language-link navbar__language-link--active"
              href="/ro"
              aria-current="page"
            >
              RO
            </a>
            <span aria-hidden="true">/</span>
            <a className="navbar__language-link" href="/en">
              EN
            </a>
          </div>

          <div className="navbar__links">
            {isAuthenticated ? (
                <>
                  <a className="navbar__link" href="/reservations">
                    My Reservations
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
                  <a
                    className="navbar__link navbar__link--action"
                    href="/register"
                  >
                    Sign up
                  </a>
                </>
              )}
          </div>
        </div>
      </nav>

      <nav className="navbar__secondary" aria-label="Information navigation">
        <div className="navbar__secondary-inner">
          <a className="navbar__secondary-link" href="/prices">
            Prices
          </a>
          <a className="navbar__secondary-link" href="/schedule">
            Schedule and Route
          </a>
          <a className="navbar__secondary-link" href="/contact">
            Contact
          </a>
          <a className="navbar__secondary-link" href="/about-fortress">
            About the Fortress
          </a>
        </div>
      </nav>
    </header>
  );
}
