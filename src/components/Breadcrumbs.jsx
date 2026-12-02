import { Link } from 'react-router-dom';

// items: [{ to, label }], the last one is the current page
export default function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Хлебные крошки">
      <ol className="breadcrumbs__list">
        {items.map((item, index) => (
          <li className="breadcrumbs__item" key={item.label}>
            {index < items.length - 1 ? (
              <Link className="breadcrumbs__link" to={item.to}>{item.label}</Link>
            ) : (
              <span className="breadcrumbs__current" aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
