import React from 'react';
import { Outlet } from 'react-router-dom';
import { SidebarWrapper } from './Sidebar';

const AdminLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen">
      <SidebarWrapper isAdmin />
      <main className="relative flex-1 min-h-screen overflow-hidden lg:ml-64">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.08),_transparent_24%),radial-gradient(circle_at_bottom_right,_rgba(251,191,36,0.08),_transparent_20%)]" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-6 pt-20 page-enter lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
