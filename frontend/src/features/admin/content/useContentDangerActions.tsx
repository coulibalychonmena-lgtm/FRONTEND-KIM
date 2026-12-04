/** Actions « Masquer » (niveau 1, annulable) et « Supprimer » (niveau 2, corbeille, annulable) d'une fiche. */
import { useNavigate } from 'react-router-dom';
import type { components } from '../../../shared/api/generated-api-types';
import { showUndoToast } from '../../../shared/ui/undo-toast-store';
import { useSensitiveAction } from '../shared/useSensitiveAction';
import { restoreFromTrash } from '../trash/api/trash-api';
import { useContentMutations, type ContentEntry, type ContentWrite } from './api/content-api';
import type { ContentResource } from './content-resources';

type PublicationStatus = components['schemas']['PublicationStatus'];

export function useContentDangerActions(resource: ContentResource, body: ContentWrite, setStatus: (status: PublicationStatus) => void) {
  const navigate = useNavigate();
  const mutations = useContentMutations(resource);
  const { ask, dialog } = useSensitiveAction();

  const setPublication = async (entry: ContentEntry, status: PublicationStatus) => {
    await mutations.update.mutateAsync({ id: entry.id, body: { ...body, status } });
    setStatus(status);
  };
  const askHide = (entry: ContentEntry) => ask({
    level: 1, action: null, objectId: entry.id, objectName: entry.title, requiresTypedName: false,
    consequence: 'content.hide_consequence', confirmLabel: 'content.hide_confirm',
    onConfirm: async () => {
      await setPublication(entry, 'draft');
      showUndoToast(() => setPublication(entry, 'published'));
    },
  });
  const askDelete = (entry: ContentEntry) => ask({
    level: 2, action: 'content_delete', objectId: entry.id, objectName: entry.title, requiresTypedName: true,
    consequence: 'content.delete_consequence', confirmLabel: 'content.delete_confirm',
    onConfirm: async (ticket) => {
      await mutations.remove.mutateAsync({ id: entry.id, ticket });
      showUndoToast(() => restoreFromTrash(entry.id));
      navigate(`/admin/contenus/${resource}`, { replace: true });
    },
  });
  return { askHide, askDelete, dialog };
}
