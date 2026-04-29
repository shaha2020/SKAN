import logoDefault from '../../assets/images/logo.png';
import logoLight from '../../assets/images/logo-light.png';
import styles from './Logo.module.scss';

const Logo = ({ variant = 'default', size, width, height }) => {
  const src = variant === 'light' ? logoLight : logoDefault;
  const finalWidth = width ?? size ?? 44;
  const finalHeight = height ?? size ?? 44;

  return (
    <span className={styles.logo} aria-label="СКАН — на главную">
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className={styles.image}
        style={{ width: finalWidth, height: finalHeight }}
      />
    </span>
  );
};

export default Logo;
