'use client';

import { Category } from '../types';
import { CATEGORY_MAP } from '../lib/constants';

export function CategoryBadge({ category }: { category: Category }) {
  const meta = CATEGORY_MAP[category];
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${meta.bgColor} ${meta.textColor}`}
    >
      <span>{meta.icon}</span>
      {category}
    </span>
  );
}
