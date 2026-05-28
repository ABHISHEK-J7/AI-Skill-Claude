import { useEffect, useRef } from 'react';
import { countUp } from '../../utils/animations';

export default function Counter({ value, suffix = '', className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) countUp(ref.current, value, { suffix });
  }, [value, suffix]);
  return <span ref={ref} className={className}>0{suffix}</span>;
}
