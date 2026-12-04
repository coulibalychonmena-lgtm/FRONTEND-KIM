/** Comptes du personnel : inviter, changer le rôle, désactiver. Tout est de niveau 3 (CDC §9.1). */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { Button } from '../../../shared/ui/Button';
import { DataState } from '../../../shared/ui/DataState';
import { SelectField } from '../../../shared/ui/SelectField';
import { StatusBadge } from '../../../shared/ui/StatusBadge';
import { TextField } from '../../../shared/ui/TextField';
import { useSensitiveAction } from '../shared/useSensitiveAction';
import { useStaff, useStaffMutations, type Role, type StaffAccount } from './api/settings-api';

const ROLES: readonly Role[] = ['administrator', 'editor', 'agent'];

export function StaffPanel() {
  const { t } = useI18n();
  const staff = useStaff();
  const { invite, update } = useStaffMutations();
  const { ask, dialog } = useSensitiveAction();
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<Role>('editor');
  const roleOptions = ROLES.map((value) => ({ value, label: t(`role.${value}`) }));

  const askUpdate = (account: StaffAccount, patch: { role?: Role; is_active?: boolean }) => ask({
    level: 3, action: 'staff_update', objectId: account.id, objectName: account.display_name, requiresTypedName: false,
    consequence: 'staff.update_consequence', confirmLabel: 'staff.update_confirm',
    onConfirm: async (ticket) => { await update({ id: account.id, patch, ticket }); },
  });
  return (
    <div className="stack">
      <form className="card stack" onSubmit={(event) => {
        event.preventDefault();
        ask({
          level: 3, action: 'staff_invite', objectId: email, objectName: displayName, requiresTypedName: false,
          consequence: 'staff.invite_consequence', confirmLabel: 'staff.invite_confirm',
          onConfirm: async (ticket) => { await invite({ email: email.trim(), displayName: displayName.trim(), role, ticket }); setEmail(''); setDisplayName(''); },
        });
      }}>
        <h2>{t('staff.invite')}</h2>
        <TextField label={t('login.email')} type="email" required value={email} onValueChange={setEmail} />
        <TextField label={t('staff.name')} required value={displayName} onValueChange={setDisplayName} />
        <SelectField label={t('staff.role')} help={t(`role.help.${role}`)} value={role} options={roleOptions} onValueChange={(value) => setRole(value as Role)} />
        <Button type="submit" variant="primary" disabled={!email.trim() || !displayName.trim()}>{t('staff.invite_button')}</Button>
      </form>
      <DataState query={staff} isEmpty={(items) => items.length === 0} emptyTitle="state.empty">
        {(items) => (
          <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
            {items.map((account) => (
              <li key={account.id} className="card stack">
                <div className="row row--between"><span><strong>{account.display_name}</strong><br /><span className="muted">{account.email}</span></span><StatusBadge label={t(account.is_active ? 'staff.active' : 'staff.inactive')} tone={account.is_active ? 'success' : 'neutral'} /></div>
                <SelectField label={t('staff.role')} value={account.role} options={roleOptions} onValueChange={(value) => askUpdate(account, { role: value as Role })} />
                <Button variant={account.is_active ? 'danger' : 'secondary'} onClick={() => askUpdate(account, { is_active: !account.is_active })}>{t(account.is_active ? 'staff.deactivate' : 'staff.reactivate')}</Button>
              </li>
            ))}
          </ul>
        )}
      </DataState>
      {dialog}
    </div>
  );
}
