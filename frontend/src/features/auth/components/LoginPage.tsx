/**
 * Connexion du personnel : e-mail + mot de passe, puis code temporaire si le serveur l'exige.
 * Ce que je ne fais pas : décider qui doit avoir la double vérification (le serveur le dit).
 */
import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useI18n } from '../../../i18n/i18n';
import { describeApiError } from '../../../shared/api/describe-api-error';
import { sessionStore } from '../../../shared/api/auth-session';
import { useStore } from '../../../shared/hooks/create-store';
import { Button } from '../../../shared/ui/Button';
import { LanguageSwitcher } from '../../../shared/ui/LanguageSwitcher';
import { TextField } from '../../../shared/ui/TextField';
import { login, verifyTwoFactor } from '../api/auth-api';

export function LoginPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const session = useStore(sessionStore);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  if (session.status === 'authenticated') return <Navigate to="/admin" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setIsBusy(true);
    setFailure(null);
    try {
      if (challengeId === null) {
        const outcome = await login(email.trim(), password);
        if (outcome.kind === 'two_factor_required') setChallengeId(outcome.challengeId);
        else navigate('/admin', { replace: true });
      } else {
        await verifyTwoFactor(challengeId, code.trim());
        navigate('/admin', { replace: true });
      }
    } catch (error) {
      setFailure(describeApiError(error, t));
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <main id="main-content" className="public__main" style={{ maxInlineSize: '28rem' }}>
      <div className="row row--between"><span className="admin__brand">Kim</span><LanguageSwitcher /></div>
      <h1>{t('login.title')}</h1>
      <form className="stack" onSubmit={(event) => void submit(event)}>
        {challengeId === null ? (
          <>
            <TextField label={t('login.email')} type="email" autoComplete="username" required value={email} onValueChange={setEmail} />
            <TextField label={t('login.password')} type="password" autoComplete="current-password" required value={password} onValueChange={setPassword} />
          </>
        ) : (
          <TextField label={t('login.code')} help={t('login.code_help')} inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={code} onValueChange={(value) => setCode(value.replace(/\D/g, ''))} />
        )}
        {failure ? <p className="field__error" role="alert">{failure}</p> : null}
        <Button type="submit" variant="primary" isBusy={isBusy}>{challengeId === null ? t('login.submit') : t('login.verify')}</Button>
      </form>
    </main>
  );
}
