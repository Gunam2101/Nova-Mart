import { Package } from 'lucide-react';
import { useState } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Product image wrapper with a clean offline/broken-link fallback placeholder.
 */
export function ProductImage({ src, alt, className = '' }: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-zinc-100 text-zinc-400 ${className}`}
      >
        <Package className="h-8 w-8 stroke-[1.5]" />
        <span className="mt-2 text-xs font-medium text-zinc-500">NOVA MART</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
