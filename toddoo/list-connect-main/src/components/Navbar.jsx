import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout, getUserTasks } = useAuth();
  const allTasks = getUserTasks() || [];

  // Statistiques
  const total = allTasks.length;
  const done = allTasks.filter(t => t.statut === 'fait' || t.statut === 'terminer').length;
  const inProgress = allTasks.filter(t => t.statut === 'en cours').length;
  const waiting = allTasks.filter(t => !['fait', 'terminer', 'en cours'].includes(t.statut)).length;

  return (
    <nav className="w-full bg-white border-b shadow-sm px-6 py-3 flex items-center gap-8 sticky top-0 z-40">
      <div className="flex-1 flex items-center gap-4">
        <span className="text-xl font-bold text-blue-900">Gestion des Tâches</span>
        <span className="text-gray-700 font-medium">{user?.nom || user?.name || user?.login || 'Utilisateur'}</span>
      </div>
      <div className="flex gap-6">
        <div className="flex flex-col items-center">
          <span className="text-xs text-gray-500">Total</span>
          <span className="font-bold text-blue-800">{total}</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xs text-gray-500">Terminées</span>
          <span className="font-bold text-green-700">{done}</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xs text-gray-500">En cours</span>
          <span className="font-bold text-yellow-700">{inProgress}</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xs text-gray-500">En attente</span>
          <span className="font-bold text-purple-700">{waiting}</span>
        </div>
      </div>
      <button onClick={logout} className="ml-8 text-red-600 hover:underline text-sm">Déconnexion</button>
    </nav>
  );
};

export default Navbar;
