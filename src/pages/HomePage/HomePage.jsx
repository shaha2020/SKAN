import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';

import { selectIsAuthenticated } from '../../features/auth/authSlice';

import heroImg from '../../assets/images/hero-illustration.png';
import decorImg from '../../assets/images/decor-illustration.png';
import beginnerIcon from '../../assets/images/tariff-beginner.png';
import proIcon from '../../assets/images/tariff-pro.png';
import businessIcon from '../../assets/images/tariff-business.png';
import iconTimer from '../../assets/images/icon-timer.png';
import iconMagnifier from '../../assets/images/icon-magnifier.png';
import iconShield from '../../assets/images/icon-shield.png';

import { ChevronIcon } from './WhyUsIcons';

import styles from './HomePage.module.scss';

const WHY_US_CARDS = [
  {
    id: 1,
    text: 'Высокая и оперативная скорость обработки заявки',
    icon: iconTimer,
  },
  {
    id: 2,
    text: 'Огромная комплексная база данных, обеспечивающая объективный ответ на запрос',
    icon: iconMagnifier,
  },
  {
    id: 3,
    text: 'Защита конфиденциальных сведений, не подлежащих разглашению по федеральному законодательству',
    icon: iconShield,
  },
  {
    id: 4,
    text: 'Анализ тональности публикаций и выявление рисковых упоминаний',
    icon: iconMagnifier,
  },
  {
    id: 5,
    text: 'Гибкая настройка параметров поиска под задачи бизнеса',
    icon: iconTimer,
  },
  {
    id: 6,
    text: 'Регулярные обновления и расширение списка источников',
    icon: iconShield,
  },
];

const TARIFFS = [
  {
    id: 'beginner',
    title: 'Beginner',
    subtitle: 'Для небольшого исследования',
    headerClass: styles.tariffHeaderBeginner,
    icon: beginnerIcon,
    price: '799 ₽',
    oldPrice: '1 200 ₽',
    installment: 'или 150 ₽/мес. при рассрочке на 24 мес.',
    features: [
      'Безлимитная история запросов',
      'Безопасная сделка',
      'Поддержка 24/7',
    ],
  },
  {
    id: 'pro',
    title: 'Pro',
    subtitle: 'Для HR и фрилансеров',
    headerClass: styles.tariffHeaderPro,
    icon: proIcon,
    price: '1 299 ₽',
    oldPrice: '2 600 ₽',
    installment: 'или 279 ₽/мес. при рассрочке на 24 мес.',
    features: [
      'Все пункты тарифа Beginner',
      'Экспорт истории',
      'Рекомендации по приоритетам',
    ],
  },
  {
    id: 'business',
    title: 'Business',
    subtitle: 'Для корпоративных клиентов',
    headerClass: styles.tariffHeaderBusiness,
    icon: businessIcon,
    price: '2 379 ₽',
    oldPrice: '3 700 ₽',
    installment: null,
    features: [
      'Все пункты тарифа Pro',
      'Безлимитное количество запросов',
      'Приоритетная поддержка',
    ],
  },
];

const CURRENT_TARIFF_ID = 'beginner';

const HeroSection = ({ isAuth }) => (
  <section className={styles.hero}>
    <div className={`${styles.container} ${styles.heroContainer}`}>
      <div className={styles.heroText}>
        <h1 className={styles.heroTitle}>
          Сервис по поиску
          <br />
          публикаций
          <br />
          о компании
          <br />
          по его ИНН
        </h1>
        <p className={styles.heroLead}>
          Комплексный анализ публикаций, получение данных
          <br />
          в формате PDF на электронную почту.
        </p>
        {isAuth && (
          <Link to="/search" className={styles.heroCta}>
            Запросить данные
          </Link>
        )}
      </div>
      <img
        src={heroImg}
        alt=""
        aria-hidden="true"
        className={styles.heroImage}
      />
    </div>
  </section>
);

const WhyUsSection = () => (
  <section className={styles.whyUs}>
    <div className={styles.container}>
      <h2 className={styles.sectionTitle}>Почему именно мы</h2>

      <div className={styles.carouselWrap}>
        <button
          type="button"
          className={`${styles.carouselArrow} ${styles.carouselArrowLeft}`}
          aria-label="Предыдущая карточка"
        >
          <ChevronIcon direction="left" />
        </button>
        <button
          type="button"
          className={`${styles.carouselArrow} ${styles.carouselArrowRight}`}
          aria-label="Следующая карточка"
        >
          <ChevronIcon direction="right" />
        </button>

        <Swiper
          modules={[Navigation]}
          navigation={{
            prevEl: `.${styles.carouselArrowLeft}`,
            nextEl: `.${styles.carouselArrowRight}`,
          }}
          spaceBetween={16}
          slidesPerView={1}
          breakpoints={{
            768: { slidesPerView: 2, spaceBetween: 20 },
            1024: { slidesPerView: 3, spaceBetween: 24 },
          }}
          className={styles.carousel}
        >
          {WHY_US_CARDS.map(({ id, text, icon }) => (
            <SwiperSlide key={id}>
              <article className={styles.whyCard}>
                <img
                  src={icon}
                  alt=""
                  aria-hidden="true"
                  className={styles.whyIcon}
                />
                <p className={styles.whyText}>{text}</p>
              </article>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  </section>
);

const DecorSection = () => (
  <section className={styles.decor} aria-hidden="true">
    <div className={styles.container}>
      <img src={decorImg} alt="" className={styles.decorImage} />
    </div>
  </section>
);

const TariffCard = ({ tariff, isCurrent }) => (
  <article
    className={`${styles.tariffCard} ${
      isCurrent ? styles.tariffCardCurrent : ''
    }`}
    data-tariff={tariff.id}
  >
    <div className={`${styles.tariffHeader} ${tariff.headerClass}`}>
      <div className={styles.tariffHeaderText}>
        <h3 className={styles.tariffTitle}>{tariff.title}</h3>
        <p className={styles.tariffSubtitle}>{tariff.subtitle}</p>
      </div>
      <img
        src={tariff.icon}
        alt=""
        aria-hidden="true"
        className={styles.tariffIcon}
      />
    </div>

    <div className={styles.tariffBody}>
      {isCurrent && (
        <span className={styles.tariffBadge}>Текущий тариф</span>
      )}

      <div className={styles.tariffPrice}>
        <span className={styles.tariffPriceCurrent}>{tariff.price}</span>
        <span className={styles.tariffPriceOld}>{tariff.oldPrice}</span>
      </div>

      {tariff.installment && (
        <p className={styles.tariffInstallment}>{tariff.installment}</p>
      )}

      <p className={styles.tariffFeaturesTitle}>В тариф входит:</p>
      <ul className={styles.tariffFeatures}>
        {tariff.features.map((f) => (
          <li key={f} className={styles.tariffFeature}>
            {f}
          </li>
        ))}
      </ul>

      <button
        type="button"
        className={`${styles.tariffBtn} ${
          isCurrent ? styles.tariffBtnCurrent : ''
        }`}
      >
        {isCurrent ? 'Перейти в личный кабинет' : 'Подробнее'}
      </button>
    </div>
  </article>
);

const TariffsSection = ({ isAuth }) => (
  <section className={styles.tariffs} id="tariffs">
    <div className={styles.container}>
      <h2 className={styles.sectionTitle}>Наши тарифы</h2>
      <div className={styles.tariffsGrid}>
        {TARIFFS.map((tariff) => (
          <TariffCard
            key={tariff.id}
            tariff={tariff}
            isCurrent={isAuth && tariff.id === CURRENT_TARIFF_ID}
          />
        ))}
      </div>
    </div>
  </section>
);

const HomePage = () => {
  const isAuth = useSelector(selectIsAuthenticated);

  return (
    <div className={styles.page}>
      <HeroSection isAuth={isAuth} />
      <WhyUsSection />
      <DecorSection />
      <TariffsSection isAuth={isAuth} />
    </div>
  );
};

export default HomePage;
