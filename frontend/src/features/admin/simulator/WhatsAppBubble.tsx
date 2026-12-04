/**
 * Aperçu fidèle d'un message WhatsApp sortant : texte, image, boutons (≤ 3) ou liste.
 * Qui m'appelle : le simulateur et l'éditeur de menus (aperçu avant publication, CDC §8.5).
 * Ce que je ne fais pas : envoyer quoi que ce soit.
 */
import type { components } from '../../../shared/api/generated-api-types';

type Outbound = components['schemas']['WhatsAppOutbound'];

export function WhatsAppBubble({ message, onChoose }: { message: Outbound; onChoose?: (id: string) => void }) {
  return (
    <div className="bubble">
      {message.image_url ? <img src={message.image_url} alt="" loading="lazy" decoding="async" /> : null}
      <div>{message.body}</div>
      {message.kind === 'buttons' ? message.buttons?.map((button) => (
        <button key={button.id} type="button" className="bubble-action" style={{ inlineSize: '100%' }} onClick={() => onChoose?.(button.id)}>{button.title}</button>
      )) : null}
      {message.kind === 'list' ? (
        <>
          <span className="bubble-action">☰ {message.list_button_label}</span>
          <ul style={{ margin: 0, paddingInlineStart: 'var(--space-4)' }}>
            {message.rows?.map((row) => (
              <li key={row.id}><button type="button" className="button button--quiet" onClick={() => onChoose?.(row.id)}>{row.title}</button>{row.description ? <span className="muted"> — {row.description}</span> : null}</li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
