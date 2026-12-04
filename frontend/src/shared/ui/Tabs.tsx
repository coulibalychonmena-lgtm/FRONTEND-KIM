/** Onglets accessibles (flèches gauche/droite). Le contenu du panneau actif est fourni par l'appelant. */
import { useId, type KeyboardEvent, type ReactNode } from 'react';

interface TabItem { id: string; label: string }

interface TabsProps {
  tabs: readonly TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  children: ReactNode;
}

export function Tabs({ tabs, activeId, onChange, children }: TabsProps) {
  const baseId = useId();
  const moveFocus = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    const target = tabs[(index + step + tabs.length) % tabs.length];
    if (step === 0 || !target) return;
    event.preventDefault();
    onChange(target.id);
    document.getElementById(`${baseId}-${target.id}`)?.focus();
  };
  return (
    <div>
      <div role="tablist" className="tabs">
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            id={`${baseId}-${tab.id}`}
            role="tab"
            type="button"
            className="tabs__tab"
            aria-selected={tab.id === activeId}
            aria-controls={`${baseId}-panel`}
            tabIndex={tab.id === activeId ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => moveFocus(event, index)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-${activeId}`}>{children}</div>
    </div>
  );
}
