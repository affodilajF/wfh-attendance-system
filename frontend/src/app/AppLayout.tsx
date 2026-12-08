import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-background pt-3 md:pt-0 md:pl-80">
      <Navbar />
      <Outlet />
    </div>
  );
}
