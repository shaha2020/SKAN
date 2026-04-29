import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import {
  setCredentials,
  selectIsAuthenticated,
} from '../../features/auth/authSlice';
import { useLoginMutation } from '../../features/api/authApi';

import { GoogleIcon, FacebookIcon, YandexIcon } from './SocialIcons';
import lockImg from '../../assets/images/lock.png';
import authIllustration from '../../assets/images/auth-illustration.png';
import styles from './LoginPage.module.scss';

const TABS = { LOGIN: 'login', REGISTER: 'register' };

const LoginPage = () => {
  const [activeTab, setActiveTab] = useState(TABS.LOGIN);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(null);
  const [passwordError, setPasswordError] = useState(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isAuth = useSelector(selectIsAuthenticated);
  const [loginRequest, { isLoading }] = useLoginMutation();

  useEffect(() => {
    if (isAuth) navigate('/', { replace: true });
  }, [isAuth, navigate]);

  const canSubmit =
    activeTab === TABS.LOGIN &&
    login.trim().length > 0 &&
    password.length > 0 &&
    !isLoading;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setLoginError(null);
    setPasswordError(null);

    try {
      const response = await loginRequest({
        login: login.trim(),
        password,
      }).unwrap();

      dispatch(
        setCredentials({
          accessToken: response.accessToken,
          expire: response.expire,
        }),
      );
      navigate('/', { replace: true });
    } catch (err) {
      const status = err?.status;
      if (status === 400 || status === 401 || status === 403) {
        setPasswordError('Неправильный пароль');
      } else if (status === 'FETCH_ERROR') {
        setLoginError('Нет связи с сервером, попробуйте позже');
      } else {
        setLoginError('Что-то пошло не так, попробуйте ещё раз');
      }
    }
  };

  const handleLoginChange = (e) => {
    setLogin(e.target.value);
    if (loginError) setLoginError(null);
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (passwordError) setPasswordError(null);
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.title}>
          Для оформления подписки
          <br />
          на тариф, необходимо
          <br />
          авторизоваться.
        </h1>

        <img
          src={authIllustration}
          alt="Иллюстрация: два человека держат ключ"
          className={styles.illustration}
        />

        <div className={styles.cardWrap}>
          <img
            src={lockImg}
            alt=""
            aria-hidden="true"
            className={styles.lock}
          />
          <div className={styles.card}>
            <div className={styles.tabs} role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === TABS.LOGIN}
                className={`${styles.tab} ${
                  activeTab === TABS.LOGIN ? styles.tabActive : ''
                }`}
                onClick={() => setActiveTab(TABS.LOGIN)}
              >
                Войти
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === TABS.REGISTER}
                className={`${styles.tab} ${
                  activeTab === TABS.REGISTER ? styles.tabActive : ''
                }`}
                onClick={() => setActiveTab(TABS.REGISTER)}
              >
                Зарегистрироваться
              </button>
            </div>

            {activeTab === TABS.LOGIN ? (
              <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <div className={styles.field}>
                  <label htmlFor="login" className={styles.label}>
                    Логин или номер телефона:
                  </label>
                  <input
                    id="login"
                    name="login"
                    type="text"
                    autoComplete="username"
                    className={`${styles.input} ${
                      loginError ? styles.inputError : ''
                    }`}
                    value={login}
                    onChange={handleLoginChange}
                    aria-invalid={Boolean(loginError)}
                  />
                  {loginError && (
                    <span className={styles.errorText}>{loginError}</span>
                  )}
                </div>

                <div className={styles.field}>
                  <label htmlFor="password" className={styles.label}>
                    Пароль:
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    className={`${styles.input} ${
                      passwordError ? styles.inputError : ''
                    }`}
                    value={password}
                    onChange={handlePasswordChange}
                    aria-invalid={Boolean(passwordError)}
                  />
                  {passwordError && (
                    <span className={styles.errorText}>{passwordError}</span>
                  )}
                </div>

                <button
                  type="submit"
                  className={styles.submit}
                  disabled={!canSubmit}
                >
                  {isLoading ? 'Входим…' : 'Войти'}
                </button>

                <a href="#restore" className={styles.restore}>
                  Восстановить пароль
                </a>
              </form>
            ) : (
              <div className={styles.registerStub}>
                <p>Регистрация появится в ближайшее время.</p>
              </div>
            )}

            <div className={styles.socials}>
              <p className={styles.socialsLabel}>Войти через:</p>
              <div className={styles.socialsRow}>
                <button type="button" className={styles.socialBtn} disabled>
                  <GoogleIcon />
                  <span>Google</span>
                </button>
                <button type="button" className={styles.socialBtn} disabled>
                  <FacebookIcon />
                  <span>facebook</span>
                </button>
                <button type="button" className={styles.socialBtn} disabled>
                  <YandexIcon />
                  <span>Яндекс</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
