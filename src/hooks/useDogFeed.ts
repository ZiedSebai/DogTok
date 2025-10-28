import { useState, useEffect, useCallback, useRef } from 'react';

interface DogMedia {
  url: string;
  type: 'image' | 'video';
}

export const useDogFeed = () => {
  const [dogs, setDogs] = useState<DogMedia[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const loadingRef = useRef(false);
  const cacheRef = useRef<Set<string>>(new Set());

  const getMediaType = (url: string): 'image' | 'video' => {
    const extension = url.split('.').pop()?.toLowerCase();
    if (extension === 'mp4' || extension === 'webm') {
      return 'video';
    }
    return 'image';
  };

  const fetchDog = useCallback(async (): Promise<DogMedia | null> => {
    try {
      const response = await fetch('https://random.dog/woof.json');
      const data = await response.json();

      if (data.url && !cacheRef.current.has(data.url)) {
        cacheRef.current.add(data.url);
        return {
          url: data.url,
          type: getMediaType(data.url)
        };
      }

      return await fetchDog();
    } catch (error) {
      console.error('Error fetching dog:', error);
      return null;
    }
  }, []);

  const loadNextDog = useCallback(async () => {
    if (loadingRef.current) return;

    loadingRef.current = true;
    setIsLoading(true);

    const newDog = await fetchDog();

    if (newDog) {
      setDogs(prev => [...prev, newDog]);
    }

    setIsLoading(false);
    loadingRef.current = false;
  }, [fetchDog]);

  const prefetchNext = useCallback(async () => {
    if (currentIndex >= dogs.length - 2 && !loadingRef.current) {
      await loadNextDog();
    }
  }, [currentIndex, dogs.length, loadNextDog]);

  useEffect(() => {
    const initFeed = async () => {
      const firstDog = await fetchDog();
      if (firstDog) {
        setDogs([firstDog]);
      }

      const secondDog = await fetchDog();
      if (secondDog) {
        setDogs(prev => [...prev, secondDog]);
      }
    };

    initFeed();
  }, [fetchDog]);

  useEffect(() => {
    prefetchNext();
  }, [prefetchNext]);

  const goToNext = useCallback(() => {
    if (currentIndex < dogs.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      loadNextDog();
      setCurrentIndex(prev => prev + 1);
    }
  }, [currentIndex, dogs.length, loadNextDog]);

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  }, [currentIndex]);

  const goToIndex = useCallback((index: number) => {
    if (index >= 0 && index < dogs.length) {
      setCurrentIndex(index);
    } else if (index >= dogs.length) {
      loadNextDog();
      setCurrentIndex(index);
    }
  }, [dogs.length, loadNextDog]);

  return {
    dogs,
    currentDog: dogs[currentIndex],
    currentIndex,
    totalLoaded: dogs.length,
    isLoading,
    goToNext,
    goToPrevious,
    goToIndex,
    canGoPrevious: currentIndex > 0
  };
};
