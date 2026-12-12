import { useState } from 'react';
import { useRouter } from 'next/router';

// Bundled previews also cover a slow or offline Pinterest CDN. New uploads can render
// from the existing feed even before the next set of local previews is available.
export default function PinPhoto({ pin, large, eager, decorative }) {
  const { basePath } = useRouter();
  const [attempt, setAttempt] = useState(0);
  const [upgrade, setUpgrade] = useState(false);
  const local = pin.local && `${basePath}/photos/${pin.id}.jpg`;
  const previews = [local, pin.big, pin.img].filter(Boolean);
  const sources = upgrade ? [pin.full, ...previews] : previews;
  const src = sources[attempt];
  if (!src) return <span className="photo-offline">No preview</span>;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={decorative ? '' : pin.alt || pin.title || ''}
      loading={eager ? 'eager' : 'lazy'}
      draggable={false}
      decoding="async"
      referrerPolicy="no-referrer"
      onLoad={() => {
        if (large && pin.full && !upgrade) {
          setAttempt(0);
          setUpgrade(true);
        }
      }}
      onError={() => setAttempt((i) => i + 1)}
    />
  );
}
