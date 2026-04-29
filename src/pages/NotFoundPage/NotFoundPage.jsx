import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div
      style={{
        padding: '80px 16px',
        textAlign: 'center',
      }}
    >
      <h1 style={{ fontSize: 64, marginBottom: 12 }}>404</h1>
      <p style={{ marginBottom: 24 }}>Такой страницы не существует</p>
      <Link
        to="/"
        style={{ color: '#5970ff', textDecoration: 'underline' }}
      >
        Вернуться на главную
      </Link>
    </div>
  );
};

export default NotFoundPage;
