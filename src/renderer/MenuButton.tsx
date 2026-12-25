import { useId, useRef, type KeyboardEvent } from 'react';

interface Props {
  label: string;
  items: { label: string; onSelect: () => void }[];
}

/** A ⋯ button that opens a menu under it. Escape or a click elsewhere closes it, as for any popover. */
export function MenuButton({ label, items }: Props) {
  const id = useId();
  const menu = useRef<HTMLDivElement>(null);

  const moveFocus = (event: KeyboardEvent) => {
    // Closing puts focus back on the ⋯ button, and Tab goes on from there.
    if (event.key === 'Tab') return menu.current?.hidePopover();
    const buttons = [...(menu.current?.querySelectorAll('button') ?? [])];
    const current = buttons.findIndex((button) => button === document.activeElement);
    const next = { ArrowDown: current + 1, ArrowUp: current - 1, Home: 0, End: -1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    buttons.at(next % buttons.length)?.focus();
  };

  return (
    <>
      <button aria-label={label} title={label} aria-haspopup="menu" popoverTarget={id}>⋯</button>
      <div
        ref={menu}
        id={id}
        className="menu"
        role="menu"
        aria-label={label}
        popover="auto"
        onToggle={(event) => event.newState === 'open' && menu.current?.querySelector('button')?.focus()}
        onKeyDown={moveFocus}
      >
        {items.map((item) => (
          <button
            key={item.label}
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              menu.current?.hidePopover();
              item.onSelect();
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </>
  );
}
