import { Outlet } from 'react-router-dom';
import PublicNavbar from '../components/layout/PublicNavbar';
import Footer from '../components/layout/Footer';
import PageTransition from '../components/common/PageTransition';

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-claude-cream">
      <PublicNavbar />
      <main className="flex-1">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />
    </div>
  );
}
