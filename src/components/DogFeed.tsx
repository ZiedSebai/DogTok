import { useEffect, useRef, useCallback } from 'react';
import { useDogFeed } from '../hooks/useDogFeed';
import { DogMedia } from './DogMedia';

export const DogFeed = () => {
  const { dogs, currentIndex, totalLoaded, goToIndex, goToNext, goToPrevious } = useDogFeed();
  const containerRef = useRef<HTMLDivElement>(null);
  const isThrottledRef = useRef(false);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const isPointerDown = useRef(false);
  const lastPointerY = useRef<number | null>(null);

  const scrollToIndex = useCallback((index: number) => {
    const container = containerRef.current;
    if (!container) return;

    isThrottledRef.current = true;
    container.scrollTo({ top: index * window.innerHeight, behavior: 'smooth' });
    setTimeout(() => {
      isThrottledRef.current = false;
    }, 600);
  }, []);

  useEffect(() => {
    scrollToIndex(currentIndex);
  }, [currentIndex, scrollToIndex]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') goToNext();
      else if (e.key === 'ArrowUp' || e.key === 'PageUp') goToPrevious();
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey as any);
  }, [goToNext, goToPrevious]);

  useEffect(() => {
    const container = containerRef.current;

    const handlePointerDown = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      isPointerDown.current = true;
      lastPointerY.current = e.clientY;
      (e.target as Element).setPointerCapture?.(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isPointerDown.current) return;
      if (lastPointerY.current == null) return;
      const currentY = e.clientY;
      const dy = currentY - lastPointerY.current;
      lastPointerY.current = currentY;
      if (container) container.scrollBy({ top: -dy, left: 0, behavior: 'auto' });
    };

    const handlePointerUp = (e: PointerEvent) => {
      isPointerDown.current = false;
      lastPointerY.current = null;
      try {
        (e.target as Element).releasePointerCapture?.(e.pointerId);
      } catch {}
    };

    container?.addEventListener('pointerdown', handlePointerDown as any, { passive: true });
    window.addEventListener('pointermove', handlePointerMove as any);
    window.addEventListener('pointerup', handlePointerUp as any);

    return () => {
      container?.removeEventListener('pointerdown', handlePointerDown as any);
      window.removeEventListener('pointermove', handlePointerMove as any);
      window.removeEventListener('pointerup', handlePointerUp as any);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = Number((entry.target as HTMLElement).dataset.index);
          if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
            goToIndex(idx);
          }
        });
      },
      {
        root: container,
        threshold: [0.6]
      }
    );

    itemRefs.current.forEach((el) => el && observerRef.current?.observe(el));

    return () => {
      observerRef.current?.disconnect();
      observerRef.current = null;
    };
  }, [dogs, goToIndex]);

  if (dogs.length === 0) {
    return (
      <div className="fixed inset-0 bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Loading dogs...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-screen overflow-y-scroll snap-y snap-mandatory scroll-smooth"
      style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
    >
      <style>{`::-webkit-scrollbar { display: none; }`}</style>

      {dogs.map((dog, index) => (
        <div
          key={`${dog.url}-${index}`}
          data-index={index}
          ref={(el) => (itemRefs.current[index] = el)}
          className="h-screen w-full snap-start snap-always flex items-center justify-center bg-gray-900 select-none"
          onDragStart={(e) => e.preventDefault()}
        >
          <DogMedia url={dog.url} type={dog.type} isActive={index === currentIndex} />
        </div>
      ))}

      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
        <h1 className="text-white text-3xl font-bold tracking-wider drop-shadow-lg">
          DogTok
        </h1>
      </div>
    </div>
  );
};
