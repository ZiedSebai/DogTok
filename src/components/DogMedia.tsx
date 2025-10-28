import { useEffect, useRef, useState } from 'react';

interface DogMediaProps {
  url: string;
  type: 'image' | 'video';
  isActive: boolean;
}

export const DogMedia = ({ url, type, isActive }: DogMediaProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (videoRef.current) {
      if (isActive) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  }, [isActive]);

  if (type === 'video') {
    return (
      <div className="relative w-full h-full flex items-center justify-center bg-black pointer-events-none">
        {!isLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        <video
          ref={videoRef}
          src={url}
          className="max-w-full max-h-full object-contain select-none"
          loop
          muted
          playsInline
          onLoadedData={() => setIsLoaded(true)}
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-black pointer-events-none">
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      <img
        src={url}
        alt="Random dog"
        className="max-w-full max-h-full object-contain select-none"
        onLoad={() => setIsLoaded(true)}
        draggable={false}
      />
    </div>
  );
};
