import { Heart } from 'lucide-react';

const FLOATING_POSITIONS = [
  { left: '6%', top: '18%', delay: '0s', size: 16 },
  { left: '88%', top: '14%', delay: '1.8s', size: 14 },
  { left: '14%', top: '72%', delay: '3.2s', size: 18 },
  { left: '92%', top: '65%', delay: '4.5s', size: 15 },
  { left: '52%', top: '8%', delay: '2.4s', size: 12 },
];

export function FloatingHearts() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {FLOATING_POSITIONS.map((item, idx) => (
        <div
          key={idx}
          className="absolute animate-float-slow text-[#B84A6F]/25 dark:text-[#E67A9E]/20"
          style={{
            left: item.left,
            top: item.top,
            animationDelay: item.delay,
          }}
        >
          <Heart size={item.size} fill="currentColor" strokeWidth={1.5} />
        </div>
      ))}
    </div>
  );
}
