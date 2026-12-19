import { Outlet } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { ToastContainer } from '../ui/ToastContainer';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

/**
 * Shared application shell wrapping every route with live cart count, navigation, footer, and toasts.
 */
export function Layout() {
  const { itemCount } = useCart();

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-zinc-900">
      <Navbar cartCount={itemCount} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
}
