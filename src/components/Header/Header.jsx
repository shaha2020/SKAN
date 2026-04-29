import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';

import { logout, selectIsAuthenticated } from '../../features/auth/authSlice';
import { useGetAccountInfoQuery } from '../../features/api/accountApi';
import Logo from '../Logo/Logo';
import Loader from '../Loader/Loader';
import styles from './Header.module.scss';

const NAV_LINKS = [
  { to: '/', label: 'Главная', end: true },
  { to: '/tariffs', label: 'Тарифы' },
  { to: '/faq', label: 'FAQ' },
];

// Панель с лимитами аккаунта.
const AccountInfoPanel = ({ compact = false }) => {
  const { data, isLoading, isError } = useGetAccountInfoQuery();

  if (isLoading) {
    return (
      <div
        className={`${styles.limits} ${styles.limitsLoading} ${
          compact ? styles.limitsCompact : ''
        }`}
      >
        <Loader size="sm" />
      </div>
    );
  }

  if (isError || !data?.eventFiltersInfo) return null;

  const { usedCompanyCount, companyLimit } = data.eventFiltersInfo;

  return (
    <div
      className={`${styles.limits} ${compact ? styles.limitsCompact : ''}`}
    >
      <div className={styles.limitsRow}>
        <span className={styles.limitsLabel}>Использовано компаний</span>
        <span className={styles.limitsUsed}>{usedCompanyCount}</span>
      </div>
      <div className={styles.limitsRow}>
        <span className={styles.limitsLabel}>Лимит по компаниям</span>
        <span className={styles.limitsTotal}>{companyLimit}</span>
      </div>
    </div>
  );
};

const UserPanel = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/', { replace: true });
  };

  return (
    <div className={styles.user}>
      <div className={styles.userInfo}>
        <span className={styles.userName}>Алексей А.</span>
        <button
          type="button"
          className={styles.logoutBtn}
          onClick={handleLogout}
        >
          Выйти
        </button>
      </div>
      <div className={styles.avatar} aria-hidden="true">
        <span>АА</span>
      </div>
    </div>
  );
};

const GuestPanel = () => (
  <div className={styles.guest}>
    <a href="#register" className={styles.registerLink}>
      Зарегистрироваться
    </a>
    <span className={styles.divider} aria-hidden="true" />
    <Link to="/login" className={styles.loginBtn}>
      Войти
    </Link>
  </div>
);

const Header = () => {
  const isAuth = useSelector(selectIsAuthenticated);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  // Блокируем прокрутку, пока открыто мобильное меню.
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMenuOpen]);

  const handleMobileLogout = () => {
    dispatch(logout());
    closeMenu();
    navigate('/', { replace: true });
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link
          to="/"
          className={styles.logoLink}
          aria-label="СКАН — на главную"
          onClick={closeMenu}
        >
          <Logo width={141} height={90} />
        </Link>

        <nav
          className={styles.nav}
          aria-label="Основная навигация"
        >
          <ul className={styles.navList}>
            {NAV_LINKS.map(({ to, label, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.right}>
          {isAuth && (
            <div className={styles.limitsDesktop}>
              <AccountInfoPanel />
            </div>
          )}
          {isAuth ? (
            <div className={styles.userDesktop}>
              <UserPanel />
            </div>
          ) : (
            <div className={styles.guestDesktop}>
              <GuestPanel />
            </div>
          )}
        </div>

        {/* Мобильная область: лимиты + бургер */}
        <div className={styles.mobileControls}>
          {isAuth && <AccountInfoPanel compact />}
          <button
            type="button"
            className={`${styles.burger} ${isMenuOpen ? styles.burgerOpen : ''}`}
            aria-label={isMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {/* Выпадающее мобильное меню */}
      <div
        className={`${styles.mobileMenu} ${
          isMenuOpen ? styles.mobileMenuOpen : ''
        }`}
      >
        <ul className={styles.mobileNavList}>
          {NAV_LINKS.map(({ to, label, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `${styles.mobileNavLink} ${
                    isActive ? styles.mobileNavLinkActive : ''
                  }`
                }
                onClick={closeMenu}
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className={styles.mobileActions}>
          {isAuth ? (
            <>
              <span className={styles.mobileUserName}>Алексей А.</span>
              <button
                type="button"
                className={styles.mobileLogout}
                onClick={handleMobileLogout}
              >
                Выйти
              </button>
            </>
          ) : (
            <>
              <a
                href="#register"
                className={styles.mobileRegister}
                onClick={closeMenu}
              >
                Зарегистрироваться
              </a>
              <Link
                to="/login"
                className={styles.mobileLogin}
                onClick={closeMenu}
              >
                Войти
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
