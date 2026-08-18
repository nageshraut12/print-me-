import React, { useEffect, useState } from 'react';
import { CustomerPortal } from './components/user/CustomerPortal.js';
import { AdminPortal } from './components/admin/AdminPortal.js';

export const App: React.FC = () => {
  const [view, setView] = useState<'customer' | 'admin'>(() => {
    // Detect from path or search query
    const pathname = window.location.pathname;
    const search = new URLSearchParams(window.location.search);
    if (pathname.startsWith('/admin') || search.get('view') === 'admin') {
      return 'admin';
    }
    return 'customer';
  });

  const [shopId, setShopId] = useState<string>('shop_xerox_1042');

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const shopParam = search.get('shop');
    if (shopParam) {
      setShopId(shopParam);
    }
  }, []);

  // Update browser history URL cleanly without full reload
  const navigateToAdmin = () => {
    setView('admin');
    window.history.pushState({}, '', '/admin');
  };

  const navigateToCustomer = () => {
    setView('customer');
    window.history.pushState({}, '', `/?shop=${shopId}`);
  };

  // Listen to popstate (browser back/forward)
  useEffect(() => {
    const handlePopState = () => {
      if (window.location.pathname.startsWith('/admin')) {
        setView('admin');
      } else {
        setView('customer');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return view === 'admin' ? (
    <AdminPortal
      initialShopId={shopId}
      onNavigateCustomer={navigateToCustomer}
    />
  ) : (
    <CustomerPortal
      initialShopId={shopId}
      onNavigateAdmin={navigateToAdmin}
    />
  );
};
