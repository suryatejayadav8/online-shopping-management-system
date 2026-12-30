import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { NotificationContainer } from '../components/NotificationContainer';

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#172C3A]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <NotificationContainer />
    </div>
  );
}
