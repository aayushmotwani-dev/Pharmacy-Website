import React, { useState } from 'react';
import { useAppContext } from '../store';
import { Button, Input, Modal } from './ui/UIComponents';

const EMAILS = { customer: 'rahul@example.com', admin: 'admin@shop.com' };

export const LoginModal = () => {
  const { t, isLoginModalOpen, closeLoginModal, login } = useAppContext();
  const [role, setRole] = useState<'customer' | 'admin'>('customer');
  const [email, setEmail] = useState(EMAILS.customer);

  const choose = (next: typeof role) => { setRole(next); setEmail(EMAILS[next]); };

  return (
    <Modal isOpen={isLoginModalOpen} onClose={closeLoginModal} title={t.loginTitle} closeLabel={t.close}>
      <p className="mb-4 text-soft">{t.loginText}</p>
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-sunk p-1">
        {(['customer', 'admin'] as const).map(r => (
          <button
            key={r}
            type="button"
            aria-pressed={role === r}
            onClick={() => choose(r)}
            className={`min-h-11 rounded-md font-bold ${role === r ? 'bg-card text-brand shadow' : 'text-soft hover:text-ink'}`}
          >
            {r === 'customer' ? t.customer : t.owner}
          </button>
        ))}
      </div>
      <form onSubmit={e => { e.preventDefault(); login(email.trim(), role); }} className="space-y-4">
        <Input label={t.email} type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        <Input label={t.password} type="password" defaultValue="password" helperText={t.anyPassword} />
        <Button type="submit" size="lg" className="w-full">{role === 'admin' ? t.loginOwner : t.loginCustomer}</Button>
      </form>
    </Modal>
  );
};
