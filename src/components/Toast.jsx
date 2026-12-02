import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

// Pop-up notification about a successful action. The region is always in the
// DOM (role="status"), so screen readers announce every new message.
const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [message, setMessage] = useState({ text: '', key: 0 });
  const timer = useRef(0);

  const showToast = useCallback((text) => {
    setMessage((prev) => ({ text, key: prev.key + 1 }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage((prev) => ({ ...prev, text: '' })), 4000);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div role="status" aria-live="polite">
        {message.text && (
          <p className="success-message" key={message.key}>
            <span className="ico ico-check" aria-hidden="true" />
            <span className="success-message__text">{message.text}</span>
          </p>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
