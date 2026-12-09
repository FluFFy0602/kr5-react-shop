import { useModalDialog } from '../hooks/useModalDialog.js';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
export const MOD_KEY = isMac ? '⌘' : 'Ctrl';

// "?" dialog with the list of keyboard shortcuts (handled in hooks/useHotkeys.js)
export default function HotkeysHelp({ open, onClose }) {
  const ref = useModalDialog(open, onClose);

  return (
    <dialog ref={ref} className="fx-dialog hk-dialog" aria-labelledby="hk-title">
      <div className="hk-head">
        <h2 id="hk-title">Горячие клавиши</h2>
        <button className="order-dialog__close" type="button" aria-label="Закрыть" onClick={onClose}>
          <span className="ico ico-close" aria-hidden="true" />
        </button>
      </div>

      <h3 className="hk-title">Общие</h3>
      <dl className="hk-list">
        <dt><kbd>{MOD_KEY}</kbd><kbd>K</kbd></dt>
        <dd>Быстрый поиск</dd>
        <dt><kbd>/</kbd></dt>
        <dd>Быстрый поиск</dd>
        <dt><kbd>T</kbd></dt>
        <dd>Сменить тему</dd>
        <dt><kbd>?</kbd></dt>
        <dd>Эта справка</dd>
        <dt><kbd>Esc</kbd></dt>
        <dd>Закрыть окно или меню</dd>
      </dl>

      <h3 className="hk-title">Переход (нажмите G, затем букву)</h3>
      <dl className="hk-list">
        <dt><kbd>G</kbd><kbd>H</kbd></dt>
        <dd>Главная</dd>
        <dt><kbd>G</kbd><kbd>C</kbd></dt>
        <dd>Каталог</dd>
        <dt><kbd>G</kbd><kbd>F</kbd></dt>
        <dd>Избранное</dd>
        <dt><kbd>G</kbd><kbd>B</kbd></dt>
        <dd>Корзина</dd>
        <dt><kbd>G</kbd><kbd>O</kbd></dt>
        <dd>Оформить заявку</dd>
        <dt><kbd>G</kbd><kbd>A</kbd></dt>
        <dd>О магазине</dd>
        <dt><kbd>G</kbd><kbd>K</kbd></dt>
        <dd>Контакты</dd>
      </dl>
      <p className="section__lead">Клавиши работают и в русской раскладке.</p>
    </dialog>
  );
}
