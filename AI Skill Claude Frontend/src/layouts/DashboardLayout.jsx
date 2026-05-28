import { Outlet } from 'react-router-dom';
import DashboardSidebar from '../components/layout/DashboardSidebar';
import PageTransition from '../components/common/PageTransition';

export default function DashboardLayout({ variant }) {
  return (
    <div className="flex min-h-screen bg-claude-cream">
      <DashboardSidebar variant={variant} />
      <div className="flex-1 flex flex-col min-w-0">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </div>
    </div>
  );
}
