import { findService } from '../lib/catalog';
import { Icon } from '../lib/icons';
import { FULL_TILE_LOGOS, LOGOS } from '../lib/logos';
import type { Category } from '../lib/types';

/** A category's icon on its pastel tile. */
export function CategoryIcon({ category, size = 'md' }: { category: Pick<Category, 'icon' | 'tone'> | undefined; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={`cat-tile tone-${category?.tone ?? 'grey'} cat-${size}`} aria-hidden="true">
      <Icon name={category?.icon ?? 'dots'} size={size === 'lg' ? 24 : size === 'sm' ? 18 : 21} strokeWidth={1.9} />
    </span>
  );
}

/** A service's official logo on a light tile, a lettered tile when there is no logo file, or the category icon. */
export function ServiceLogo({ serviceId, category, size = 'md' }: { serviceId: string | null; category?: Category; size?: 'sm' | 'md' | 'lg' }) {
  const service = findService(serviceId);
  if (!service) return <CategoryIcon category={category} size={size} />;
  if (service.logo && LOGOS[service.logo]) {
    return (
      <span className={`logo-tile cat-${size}${FULL_TILE_LOGOS.has(service.logo) ? ' logo-full' : ''}`} aria-hidden="true">
        <img src={LOGOS[service.logo]} alt="" draggable={false} />
      </span>
    );
  }
  return (
    <span className={`logo-tile logo-letters cat-${size}`} style={{ background: service.color }} aria-hidden="true">
      {service.letters ?? service.name.slice(0, 1)}
    </span>
  );
}
