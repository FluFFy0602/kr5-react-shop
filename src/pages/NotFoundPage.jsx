import { Link, useLocation } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function NotFoundPage() {
  useDocumentTitle('Страница не найдена');
  const { pathname } = useLocation();

  return (
    <section className="card not-found">
      <p className="not-found__code" aria-hidden="true">404</p>
      <h1>Страница не найдена</h1>
      <p>Адреса <code>{pathname}</code> нет на сайте. Возможно, ссылка устарела или в ней опечатка.</p>
      <div className="not-found__actions">
        <Link className="button button--primary" to="/">На главную</Link>
        <Link className="button button--secondary" to="/catalog">В каталог</Link>
      </div>
    </section>
  );
}
