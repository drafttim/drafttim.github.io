import { navigationItems } from '../../data/navigation';
import type { SectionId } from '../../types';

export const LayoutBackground = () => <div aria-hidden="true" className="archive-band" />;

export function SectionHeader({ activeSection }: { activeSection: SectionId }) {
  const index = navigationItems.findIndex(item => item.id === activeSection) + 1;
  return (
    <div className="archive-index" aria-hidden="true">
      <span>{activeSection}</span>
      <i />
      <span><b>{String(index).padStart(2, '0')}</b> / {String(navigationItems.length).padStart(2, '0')}</span>
    </div>
  );
}
