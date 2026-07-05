import { useReveal } from '../lib/hooks.js';

/** Wrapper that fades/slides its children in on scroll. */
export default function Reveal({ as: Tag = 'div', delay, className = '', children, ...rest }) {
  const ref = useReveal();
  return (
    <Tag ref={ref} className={`reveal ${className}`} data-delay={delay} {...rest}>
      {children}
    </Tag>
  );
}
