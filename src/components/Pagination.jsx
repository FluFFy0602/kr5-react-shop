// Page buttons: «Назад», numbers, «Вперёд». The current page has aria-current="page".
export default function Pagination({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);

  return (
    <nav className="pagination" aria-label="Страницы каталога">
      <button
        className="pagination__button"
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="Предыдущая страница"
      >
        ←
      </button>
      {pages.map((n) => (
        <button
          key={n}
          className="pagination__button"
          type="button"
          onClick={() => onChange(n)}
          aria-current={n === page ? 'page' : undefined}
          aria-label={`Страница ${n}`}
        >
          {n}
        </button>
      ))}
      <button
        className="pagination__button"
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === pageCount}
        aria-label="Следующая страница"
      >
        →
      </button>
    </nav>
  );
}
