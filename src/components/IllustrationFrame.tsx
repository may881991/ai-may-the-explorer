import { useState } from 'react';
import { Compass } from 'lucide-react';

interface IllustrationFrameProps {
  src: string;
  alt: string;
  title?: string;
  priority?: boolean;
  fit?: 'cover' | 'contain';
  className?: string;
  imgClassName?: string;
}

export function IllustrationFrame({
  src,
  alt,
  title,
  priority = false,
  fit = 'cover',
  className = '',
  imgClassName = '',
}: IllustrationFrameProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EFE9DD] text-[#263D75] p-6 text-center ${className}`}
      >
        <div className="w-12 h-12 rounded-xl bg-[#263D75]/10 flex items-center justify-center mb-3">
          <Compass className="w-6 h-6 text-[#263D75]" aria-hidden="true" />
        </div>
        {title && (
          <p className="font-display text-sm font-semibold text-[#263D75] max-w-[22ch]">
            {title}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden ${
        fit === 'contain' ? 'bg-[#F7F3EA]' : 'bg-[#EFE9DD]'
      } ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
        className={`w-full h-full ${
          fit === 'contain' ? 'object-contain' : 'object-cover'
        } ${imgClassName}`}
      />
    </div>
  );
}
