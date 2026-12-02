// Loading indicator and error message for the products request
export default function LoadState({ loading, error, onRetry }) {
  if (loading) {
    return <p className="loader" role="status">Загружаем товары…</p>;
  }
  if (error) {
    return (
      <div className="card error-state" role="alert">
        <h2>Не удалось загрузить товары</h2>
        <p>Проверьте подключение к сети и попробуйте ещё раз. ({error.message})</p>
        <button className="button button--primary" type="button" onClick={onRetry}>Повторить</button>
      </div>
    );
  }
  return null;
}
