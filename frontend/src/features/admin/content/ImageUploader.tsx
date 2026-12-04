/** Ajout d'une image. Kim propose une description (texte alternatif) que l'éditeur peut relire. */
import { useRef, useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { describeApiError } from '../../../shared/api/describe-api-error';
import { newIdempotencyKey } from '../../../shared/api/idempotency';
import { Button } from '../../../shared/ui/Button';
import { ResponsiveImage } from '../../../shared/ui/ResponsiveImage';
import { uploadImage } from './api/image-api';

const PREVIEW_WIDTH = 480;
const PREVIEW_HEIGHT = 320;

interface ImageUploaderProps { currentUrl: string | null; onUploaded: (imageId: string, url: string) => void }

export function ImageUploader({ currentUrl, onUploaded }: ImageUploaderProps) {
  const { t } = useI18n();
  const fileInput = useRef<HTMLInputElement>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [altSuggestion, setAltSuggestion] = useState<string | null>(null);

  const upload = async (file: File) => {
    setIsBusy(true);
    setFailure(null);
    try {
      const stored = await uploadImage(file, newIdempotencyKey());
      setAltSuggestion(stored.alt_suggestion ?? null);
      onUploaded(stored.id, stored.url);
    } catch (error) {
      setFailure(describeApiError(error, t));
    } finally {
      setIsBusy(false);
    }
  };
  return (
    <div className="stack">
      <span className="field__label">{t('content.image')}</span>
      {currentUrl ? <ResponsiveImage src={currentUrl} alt={altSuggestion ?? t('content.image')} width={PREVIEW_WIDTH} height={PREVIEW_HEIGHT} /> : <p className="muted">{t('content.image_none')}</p>}
      {altSuggestion ? <p className="field__help">{t('content.image_alt', { text: altSuggestion })}</p> : null}
      <input ref={fileInput} type="file" accept="image/*" className="visually-hidden" aria-label={t('content.image_choose')} onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); }} />
      <Button isBusy={isBusy} onClick={() => fileInput.current?.click()}>{t('content.image_choose')}</Button>
      {failure ? <p className="field__error" role="alert">{failure}</p> : null}
    </div>
  );
}
