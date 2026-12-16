import { useEffect, useRef, useState } from 'react';
import extendedLogoUrl from '../../assets/rasnov_shuttle_logo_extended.jpeg';

export interface NavbarProps {
  isAuthenticated?: boolean;
  isAdmin?: boolean;
  userName?: string;
  onLogout?: () => void;
}

// Render global navigation from authentication state supplied by the application.
export function Navbar({
  isAuthenticated = false,
  isAdmin = false,
  userName,
  onLogout,
}: NavbarProps) {
  const [isCompact, setIsCompact] = useState(false);
  const [activePath, setActivePath] = useState(window.location.pathname);
  const lastScrollY = useRef(window.scrollY);
  const transitionLockedUntil = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const scrollDelta = scrollY - lastScrollY.current;
      const now = Date.now();
      lastScrollY.current = scrollY;

      if (now < transitionLockedUntil.current) {
        return;
      }

      setIsCompact((currentlyCompact) => {
        const shouldCompact =
          !currentlyCompact && scrollDelta > 0 && scrollY > 96;
        const shouldExpand =
          currentlyCompact && scrollDelta < 0 && scrollY < 24;

        if (shouldCompact || shouldExpand) {
          transitionLockedUntil.current = now + 350;
          lastScrollY.current = window.scrollY;
          return shouldCompact;
        }

        return currentlyCompact;
      });
    };
    const handleNavigation = () => setActivePath(window.location.pathname);

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('popstate', handleNavigation);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('popstate', handleNavigation);
    };
  }, []);

  const linkClass = (href: string, baseClass = 'navbar__link') =>
    `${baseClass}${activePath === href ? ` ${baseClass}--active` : ''}`;

  const isRomanianActive =
    activePath === '/ro' || (!activePath.startsWith('/en') && activePath !== '/en');

  return (
    <header className={`navbar${isCompact ? ' navbar--compact' : ''}`}>
      <nav
        className="navbar__inner"
        aria-label="Main navigation"
        style={{ backgroundImage: `url("${extendedLogoUrl}")` }}
      >
        <div className="navbar__side navbar__side--left">
          <a
            className={linkClass('/', 'navbar__brand')}
            href="/"
            aria-label="Râșnov Shuttle home"
            aria-current={activePath === '/' ? 'page' : undefined}
          >
            Râșnov Shuttle
          </a>
          <a
            className={`${linkClass('/book')} navbar__link--book`}
            href="/book"
            aria-current={activePath === '/book' ? 'page' : undefined}
          >
            Book Now
          </a>
        </div>

        <div className="navbar__castle-space" aria-hidden="true" />

        <div className="navbar__side navbar__side--right">
          <div className="navbar__language" aria-label="Language selection">
            <a
              className={`navbar__language-link${
                isRomanianActive ? ' navbar__language-link--active' : ''
              }`}
              href="/ro"
              aria-current={isRomanianActive ? 'page' : undefined}
            >
              RO
            </a>
            <span aria-hidden="true">/</span>
            <a
              className={`navbar__language-link${
                !isRomanianActive ? ' navbar__language-link--active' : ''
              }`}
              href="/en"
              aria-current={!isRomanianActive ? 'page' : undefined}
            >
              EN
            </a>
          </div>

          <div className="navbar__links">
            {isAuthenticated ? (
              <>
                <a
                  className={linkClass('/reservations')}
                  href="/reservations"
                  aria-current={
                    activePath === '/reservations' ? 'page' : undefined
                  }
                >
                  My Reservations
                </a>
                {isAdmin && (
                  <>
                    <a
                      className={linkClass('/admin/trains')}
                      href="/admin/trains"
                      aria-current={
                        activePath === '/admin/trains' ? 'page' : undefined
                      }
                    >
                      Manage trains
                    </a>
                    <a
                      className={linkClass('/admin/validate')}
                      href="/admin/validate"
                      aria-current={
                        activePath === '/admin/validate' ? 'page' : undefined
                      }
                    >
                      Validate QR
                    </a>
                  </>
                )}
                <span className="navbar__user" title={userName}>
                  {userName || 'Account'}
                </span>
                <button
                  className="navbar__link navbar__link--action navbar__logout"
                  type="button"
                  onClick={onLogout}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <a
                  className={linkClass('/login')}
                  href="/login"
                  aria-current={activePath === '/login' ? 'page' : undefined}
                >
                  Log in
                </a>
                <a
                  className={`${linkClass('/register')} navbar__link--action`}
                  href="/register"
                  aria-current={activePath === '/register' ? 'page' : undefined}
                >
                  Sign up
                </a>
              </>
            )}
          </div>
        </div>

        <nav className="navbar__secondary" aria-label="Information navigation">
          <div className="navbar__secondary-inner">
            <a
              className={linkClass('/prices', 'navbar__secondary-link')}
              href="/prices"
              aria-current={activePath === '/prices' ? 'page' : undefined}
            >
              Prices
            </a>
            <a
              className={linkClass('/schedule', 'navbar__secondary-link')}
              href="/schedule"
              aria-current={activePath === '/schedule' ? 'page' : undefined}
            >
              Schedule and Route
            </a>
            <a
              className={linkClass(
                '/about-fortress',
                'navbar__secondary-link',
              )}
              href="/about-fortress"
              aria-current={
                activePath === '/about-fortress' ? 'page' : undefined
              }
            >
              About the Fortress
            </a>
            <a
              className={linkClass('/contact', 'navbar__secondary-link')}
              href="/contact"
              aria-current={activePath === '/contact' ? 'page' : undefined}
            >
              Contact
            </a>
          </div>
        </nav>
      </nav>
    </header>
  );
}
