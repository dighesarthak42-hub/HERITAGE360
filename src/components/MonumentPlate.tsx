import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import type { MonumentVisualType } from '../data/heritageData';

interface MonumentMediaProps {
  visualType?: MonumentVisualType;
  image: string;
  fallbackUrl?: string;
  alt: string;
  title: string;
  plate?: string;
  coordinates?: string;
  className?: string;
  aspectClass?: string;
  objectPositionClass?: string;
  hoverZoom?: boolean;
}

/**
 * Renders verified real monument photographs with a two-tier graceful fallback:
 * 1. Primary: locally bundled verified Wikimedia Commons photograph (/src/assets/monuments/<id>.jpg)
 * 2. Secondary: verified direct Wikimedia Commons URL (imageSourceUrl)
 * 3. Tertiary: clean archival placeholder card if both sources fail offline
 */
export const MonumentMedia: React.FC<MonumentMediaProps> = ({
  image,
  fallbackUrl,
  alt,
  title,
  className = '',
  aspectClass = 'aspect-[4/3]',
  objectPositionClass = 'object-center',
  hoverZoom = true,
}) => {
  const [stage, setStage] = useState<'primary' | 'fallback' | 'failed'>('primary');

  useEffect(() => {
    setStage('primary');
  }, [image, fallbackUrl]);

  const handleError = () => {
    if (stage === 'primary' && fallbackUrl && fallbackUrl !== image) {
      setStage('fallback');
    } else {
      setStage('failed');
    }
  };

  if (stage === 'failed') {
    return (
      <div
        role="img"
        aria-label={alt || `${title} photograph unavailable`}
        className={`flex flex-col items-center justify-center gap-2 bg-[#0E1A2B] px-4 text-center text-[#DFC389]/80 ${aspectClass} ${className}`}
      >
        <ImageOff className="h-6 w-6 text-[#C9A45C]/70" aria-hidden="true" />
        <p className="font-serif text-[15px] leading-snug text-[#F8F4EC]/90">{title}</p>
        <p className="text-[10px] tracking-[0.12em] text-[#DFC389]/60 uppercase">
          Photograph unavailable
        </p>
      </div>
    );
  }

  const activeSrc = stage === 'primary' ? image : (fallbackUrl ?? image);

  return (
    <div className={`overflow-hidden bg-[#0E1A2B] ${aspectClass} ${className}`}>
      <img
        src={activeSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={handleError}
        className={`h-full w-full object-cover ${objectPositionClass} ${
          hoverZoom
            ? 'transition-transform duration-700 ease-out group-hover:scale-[1.045]'
            : ''
        }`}
      />
    </div>
  );
};
