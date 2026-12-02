import { useInView } from '../hooks/useInView.js';

// Block slides in when it scrolls into view (.reveal / .is-revealed in features.css)
export default function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const [ref, inView] = useInView();
  return (
    <Tag
      ref={ref}
      className={`reveal${inView ? ' is-revealed' : ''}${className ? ` ${className}` : ''}`}
      style={delay ? { '--d': `${delay}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
