'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ItemImage } from '@/components/shared/item-image';

/** Token art that tilts toward the pointer, like holding a card to the light. */
export function ThreeDCard({ image, name }: { image: string | null; name: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(useSpring(y), [-0.5, 0.5], ['12deg', '-12deg']);
  const rotateY = useTransform(useSpring(x), [-0.5, 0.5], ['-12deg', '12deg']);

  return (
    <div style={{ perspective: 900 }}>
      <motion.div
        style={{ rotateX, rotateY }}
        onPointerMove={(event) => {
          if (event.pointerType !== 'mouse') return;
          const rect = event.currentTarget.getBoundingClientRect();
          x.set((event.clientX - rect.left) / rect.width - 0.5);
          y.set((event.clientY - rect.top) / rect.height - 0.5);
        }}
        onPointerLeave={() => {
          x.set(0);
          y.set(0);
        }}
        className="overflow-hidden rounded-2xl border-[3px] border-outline shadow-[0_6px_0_0_var(--outline)]"
      >
        <ItemImage src={image} alt={name} eager className="aspect-square w-full" />
      </motion.div>
    </div>
  );
}
