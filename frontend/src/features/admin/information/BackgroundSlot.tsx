/** Un des trois fonds de la page d'accueil : remplacer ou rétablir l'image par défaut. */
import { useRef, useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { describeApiError } from '../../../shared/api/describe-api-error';
import { newIdempotencyKey } from '../../../shared/api/idempotency';
import { Button } from '../../../shared/ui/Button';
import { DataState } from '../../../shared/ui/DataState';
import { ResponsiveImage } from '../../../shared/ui/ResponsiveImage';
import { uploadImage } from '../content/api/image-api';
import { useBackground, useBackgroundActions } from './api/information-api';

export function BackgroundSlot({ slot }: { slot: number }) {
  const { t } = useI18n();
  const background = useBackground(slot);
  const { replace, reset } = useBackgroundActions(slot);
  const fileInput = useRef<HTMLInputElement>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const choose = async (file: File) => {
    setFailure(null);
    try {
      replace.mutate((await uploadImage(file, newIdempotencyKey())).id);
    } catch (error) {
      setFailure(describeApiError(error, t));
    }
  };
  return (
    <section className="card stack" aria-label={t('background.slot', { slot })}>
      <h3>{t('background.slot', { slot })}</h3>
      <DataState query={background} emptyTitle="state.empty">
        {(data) => (
          <>
            {data.image_url ? <ResponsiveImage src={data.image_url} alt={t('background.slot', { slot })} width={480} height={240} /> : null}
            {data.is_default ? <p className="muted">{t('background.default')}</p> : null}
          </>
        )}
      </DataState>
      <input ref={fileInput} type="file" accept="image/*" className="visually-hidden" aria-label={t('content.image_choose')} onChange={(event) => { const file = event.target.files?.[0]; if (file) void choose(file); }} />
      <div className="row">
        <Button isBusy={replace.isPending} onClick={() => fileInput.current?.click()}>{t('content.image_choose')}</Button>
        <Button isBusy={reset.isPending} onClick={() => reset.mutate()}>{t('background.reset')}</Button>
      </div>
      {failure || replace.error || reset.error ? <p className="field__error" role="alert">{failure ?? describeApiError(replace.error ?? reset.error, t)}</p> : null}
    </section>
  );
}
