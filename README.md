# СКАН — фронтенд сервиса поиска публикаций по ИНН

B2B-сервис для поиска публикаций о компаниях в СМИ по ИНН.
Реализована клиентская часть: авторизация по токену, форма поиска,
вывод результатов с ленивой подгрузкой.

## Стек

- **React 19** + **Vite** — UI и сборка
- **Redux Toolkit + RTK Query** — state-менеджмент и кеширование HTTP-запросов
- **React Router v6** — роутинг и защищённые маршруты
- **SCSS Modules** — изолированные стили
- **Swiper** — карусели
- **date-fns** — работа с датами

## Архитектура

```
src/
├── app/                  # конфиг Redux store
├── components/           # переиспользуемые UI-компоненты
│   ├── Header/           # шапка (3 состояния)
│   ├── Footer/
│   ├── Layout/           # <header>/<main>/<footer>
│   ├── Logo/
│   ├── Loader/
│   └── ProtectedRoute/   # приватные маршруты
├── features/             # бизнес-логика (Redux slices + API)
│   ├── api/              # baseApi + injectEndpoints
│   ├── auth/             # authSlice (localStorage)
│   └── search/           # searchSlice (параметры + результаты)
├── pages/                # страницы приложения
├── router/               # конфиг роутинга
├── styles/               # глобальные стили, переменные, миксины
└── utils/                # валидация ИНН, дат, лимита
```

## Разработка

```bash
npm install
npm run dev     # dev-сервер (http://localhost:5173)
npm run build   # production-сборка
npm run lint    # проверка ESLint
npm run preview # предпросмотр build-а
```

## API

Базовый URL: `https://gateway.scan-interfax.ru/api/v1`.
Описание [в Swagger](https://gateway.scan-interfax.ru/index.html).

Используемые эндпоинты:


| Метод | Путь                     | Назначение                     |
| ----- | ------------------------ | ------------------------------ |
| POST  | /account/login           | авторизация, получение токена  |
| GET   | /account/info            | информация о лимитах аккаунта  |
| POST  | /objectsearch/histograms | сводка публикаций по периодам  |
| POST  | /objectsearch            | список ID найденных публикаций |
| POST  | /documents               | содержимое публикаций по ID    |


Токен сохраняется в `localStorage` (ключ `scan.auth`) вместе с датой истечения,
благодаря чему пользователю не нужно авторизовываться заново после обновления
страницы. RTK Query самостоятельно кеширует идентичные запросы — это покрывает
требование «чтобы пользователь не отсылал по многу раз один и тот же запрос».