import React, { Suspense, lazy } from 'react';
import { LoginModal } from './components/LoginModal';
import { Shop } from './components/shop/Shop';
import { Toast } from './components/ui/UIComponents';
import { AppProvider, useAppContext } from './store';

// The admin panel brings the chart library with it, so customers do not load it
const Admin = lazy(() => import('./components/admin/Admin'));

const Main = () => {
  const { user, notification } = useAppContext();
  return (
    <>
      {user?.role === 'admin' ? <Suspense fallback={null}><Admin /></Suspense> : <Shop />}
      <LoginModal />
      <div role="status">{notification && <Toast key={notification.message} {...notification} />}</div>
    </>
  );
};

const App: React.FC = () => <AppProvider><Main /></AppProvider>;

export default App;
