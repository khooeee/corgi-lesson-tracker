import { useEffect, useState } from 'react';
import { GardenPreview } from './GardenPreview';

/** Leave the tracker (including any open lesson or book) mounted underneath the preview. */
export function PreviewShortcut() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (!event.metaKey || !event.shiftKey || event.altKey || event.ctrlKey || event.key.toLowerCase() !== 'g') return;
      event.preventDefault();
      if (!event.repeat) setOpen(true);
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);

  return open ? <GardenPreview onClose={() => setOpen(false)} /> : null;
}
