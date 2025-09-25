import React from 'react';
import AppHeader from '../components/AppHeader';
import { Outlet } from 'react-router-dom';

const TaskLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
  <AppHeader />
      <main className="flex-1 flex items-center justify-center">
        <Outlet />
      </main>
    </div>
  );
};

export default TaskLayout;
