import Logo from '../Logo/Logo';
import styles from './Footer.module.scss';

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.logoBlock}>
          <Logo variant="light" size={141} />
        </div>

        <address className={styles.contacts}>
          <p className={styles.line}>г. Москва, Цветной б-р, 40</p>
          <p className={styles.line}>
            <a href="tel:+74957712111">+7 495 771 21 11</a>
          </p>
          <p className={styles.line}>
            <a href="mailto:info@skan.ru">info@skan.ru</a>
          </p>
        </address>

        <p className={styles.copyright}>Copyright. {year}</p>
      </div>
    </footer>
  );
};

export default Footer;
