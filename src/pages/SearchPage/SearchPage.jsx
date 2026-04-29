import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import DatePicker, { registerLocale } from 'react-datepicker';
import { ru } from 'date-fns/locale';

import 'react-datepicker/dist/react-datepicker.css';

import { startSearch } from '../../features/search/searchSlice';
import {
  validateInn,
  validateDateRange,
  validateLimit,
} from '../../utils/validation';

import decorDocument from '../../assets/images/search-document.png';
import decorFolders from '../../assets/images/search-folders.png';
import decorMain from '../../assets/images/search-main.png';

import styles from './SearchPage.module.scss';

registerLocale('ru', ru);

const DATEPICKER_PORTAL_ID = 'datepicker-portal';

const DEFAULT_VALUES = {
  inn: '',
  tonality: 'any',
  limit: '',
  startDate: null,
  endDate: null,
  maxFullness: false,
  inBusinessNews: false,
  onlyMainRole: false,
  onlyWithRiskFactors: false,
  includeTechNews: false,
  includeAnnouncements: false,
  includeDigests: false,
};

const TONALITY_OPTIONS = [
  { value: 'any', label: 'Любая' },
  { value: 'positive', label: 'Позитивная' },
  { value: 'negative', label: 'Негативная' },
];

const CHECKBOXES = [
  { name: 'maxFullness', label: 'Признак максимальной полноты' },
  { name: 'inBusinessNews', label: 'Упоминания в бизнес-контексте' },
  { name: 'onlyMainRole', label: 'Главная роль в публикации' },
  { name: 'onlyWithRiskFactors', label: 'Публикации только с риск-факторами' },
  { name: 'includeTechNews', label: 'Включать технические новости рынков' },
  { name: 'includeAnnouncements', label: 'Включать анонсы и календари' },
  { name: 'includeDigests', label: 'Включать сводки новостей' },
];

const SearchPage = () => {
  const [values, setValues] = useState(DEFAULT_VALUES);
  const [touched, setTouched] = useState({});
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const errors = useMemo(() => {
    return {
      inn: validateInn(values.inn),
      limit: validateLimit(values.limit),
      dates: validateDateRange(values.startDate, values.endDate),
    };
  }, [values.inn, values.limit, values.startDate, values.endDate]);

  const isValid = !errors.inn && !errors.limit && !errors.dates;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((v) => ({
      ...v,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
  };

  const handleDateChange = (name) => (date) => {
    setValues((v) => ({ ...v, [name]: date }));
    setTouched((t) => ({ ...t, [name]: true }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValid) {
      setTouched({
        inn: true,
        limit: true,
        startDate: true,
        endDate: true,
      });
      return;
    }

    const payload = {
      inn: values.inn.trim(),
      tonality: values.tonality,
      limit: Number(values.limit),
      startDate: values.startDate,
      endDate: values.endDate,
      maxFullness: values.maxFullness,
      inBusinessNews: values.inBusinessNews,
      onlyMainRole: values.onlyMainRole,
      onlyWithRiskFactors: values.onlyWithRiskFactors,
      excludeTechNews: !values.includeTechNews,
      excludeAnnouncements: !values.includeAnnouncements,
      excludeDigests: !values.includeDigests,
    };

    dispatch(startSearch(payload));
    navigate('/results');
  };

  const showInnError = touched.inn && errors.inn;
  const showLimitError = touched.limit && errors.limit;
  const showDatesError =
    (touched.startDate || touched.endDate) && errors.dates;

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={`${styles.container} ${styles.heroContainer}`}>
          <div className={styles.heroText}>
            <h1 className={styles.heroTitle}>
              Найдите необходимые
              <br />
              данные в пару кликов.
            </h1>
            <p className={styles.heroLead}>
              Задайте параметры поиска.
              <br />
              Чем больше заполните, тем точнее поиск
            </p>
          </div>
          <div className={styles.heroDecor} aria-hidden="true">
            <img
              src={decorDocument}
              alt=""
              className={styles.decorDocument}
            />
            <img
              src={decorFolders}
              alt=""
              className={styles.decorFolders}
            />
          </div>
        </div>
      </section>

      <section className={styles.formSection}>
        <div className={`${styles.container} ${styles.formContainer}`}>
          <form
            className={styles.card}
            onSubmit={handleSubmit}
            noValidate
          >
            <div className={styles.grid}>
              {/* Левая колонка — основные поля */}
              <div className={styles.col}>
                <div className={styles.field}>
                  <label htmlFor="inn" className={styles.label}>
                    ИНН компании
                    <span className={styles.required}>*</span>
                  </label>
                  <input
                    id="inn"
                    name="inn"
                    type="text"
                    inputMode="numeric"
                    placeholder="10 цифр"
                    className={`${styles.input} ${
                      showInnError ? styles.inputError : ''
                    }`}
                    value={values.inn}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(showInnError)}
                    maxLength={12}
                  />
                  {showInnError && (
                    <span className={styles.errorText}>{errors.inn}</span>
                  )}
                </div>

                <div className={styles.field}>
                  <label htmlFor="tonality" className={styles.label}>
                    Тональность
                  </label>
                  <select
                    id="tonality"
                    name="tonality"
                    className={styles.select}
                    value={values.tonality}
                    onChange={handleChange}
                  >
                    {TONALITY_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="limit" className={styles.label}>
                    Количество документов в выдаче
                    <span className={styles.required}>*</span>
                  </label>
                  <input
                    id="limit"
                    name="limit"
                    type="number"
                    min="1"
                    max="1000"
                    placeholder="От 1 до 1000"
                    className={`${styles.input} ${
                      showLimitError ? styles.inputError : ''
                    }`}
                    value={values.limit}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(showLimitError)}
                  />
                  {showLimitError && (
                    <span className={styles.errorText}>{errors.limit}</span>
                  )}
                </div>

                <div className={styles.field}>
                  <span className={styles.label}>
                    Диапазон поиска
                    <span className={styles.required}>*</span>
                  </span>
                  <div className={styles.dates}>
                    <DatePicker
                      fixedHeight
                      locale="ru"
                      dateFormat="dd.MM.yyyy"
                      placeholderText="Дата начала"
                      selected={values.startDate}
                      onChange={handleDateChange('startDate')}
                      selectsStart
                      startDate={values.startDate}
                      endDate={values.endDate}
                      maxDate={values.endDate || new Date()}
                      showPopperArrow={false}
                      popperPlacement="bottom-start"
                      portalId={DATEPICKER_PORTAL_ID}
                      popperClassName={styles.datePopper}
                      wrapperClassName={styles.dateWrap}
                      className={`${styles.input} ${styles.dateInput} ${
                        showDatesError ? styles.inputError : ''
                      }`}
                    />
                    <DatePicker
                      fixedHeight
                      locale="ru"
                      dateFormat="dd.MM.yyyy"
                      placeholderText="Дата конца"
                      selected={values.endDate}
                      onChange={handleDateChange('endDate')}
                      selectsEnd
                      startDate={values.startDate}
                      endDate={values.endDate}
                      minDate={values.startDate || undefined}
                      maxDate={new Date()}
                      showPopperArrow={false}
                      popperPlacement="bottom-start"
                      portalId={DATEPICKER_PORTAL_ID}
                      popperClassName={styles.datePopper}
                      wrapperClassName={styles.dateWrap}
                      className={`${styles.input} ${styles.dateInput} ${
                        showDatesError ? styles.inputError : ''
                      }`}
                    />
                  </div>
                  {showDatesError && (
                    <span className={styles.errorText}>{errors.dates}</span>
                  )}
                </div>
              </div>

              {/* Правая колонка — чекбоксы и кнопка */}
              <div className={styles.col}>
                <div className={styles.checkboxes}>
                  {CHECKBOXES.map(({ name, label }) => (
                    <label key={name} className={styles.checkLabel}>
                      <input
                        type="checkbox"
                        name={name}
                        className={styles.checkbox}
                        checked={values[name]}
                        onChange={handleChange}
                      />
                      <span className={styles.checkBox} aria-hidden="true" />
                      <span className={styles.checkText}>{label}</span>
                    </label>
                  ))}
                </div>

                <button
                  type="submit"
                  className={styles.submit}
                  disabled={!isValid}
                  title={
                    !isValid
                      ? 'Заполните обязательные поля корректно'
                      : undefined
                  }
                >
                  Поиск
                </button>

                <p className={styles.requiredNote}>
                  <span className={styles.required}>*</span> Обязательные к
                  заполнению поля
                </p>
              </div>
            </div>
          </form>

          <img
            src={decorMain}
            alt=""
            aria-hidden="true"
            className={styles.decorMain}
          />
        </div>
      </section>
    </div>
  );
};

export default SearchPage;
