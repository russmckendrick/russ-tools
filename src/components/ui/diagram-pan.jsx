import { useLayoutEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './button';

export function DiagramPan({ host, drawing }) {
  const [edges, setEdges] = useState({ left: false, right: false });
  useLayoutEffect(() => {
    const el = host.current;
    const update = () => {
      const left = el.scrollLeft > 1;
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setEdges((old) => old.left === left && old.right === right ? old : { left, right });
    };
    update();
    el.addEventListener('scroll', update);
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [host, drawing]);

  const pan = (direction) => {
    const el = host.current;
    el.scrollBy({ left: direction * el.clientWidth * 0.75 });
  };

  return (
    <div className="flex items-center justify-between gap-2 border-t border-outline px-3 py-2 font-sans text-body-sm text-on-surface-muted">
      <Button variant="outline" size="icon" aria-label="Scroll diagram left" disabled={!edges.left} onClick={() => pan(-1)}>
        <ChevronLeft />
      </Button>
      <span>Scroll sideways</span>
      <Button variant="outline" size="icon" aria-label="Scroll diagram right" disabled={!edges.right} onClick={() => pan(1)}>
        <ChevronRight />
      </Button>
    </div>
  );
}
