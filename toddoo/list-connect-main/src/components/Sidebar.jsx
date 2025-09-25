import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = () => {
  const { user, logout, getUserTasks } = useAuth();
  const allTasks = getUserTasks() || [];

  // Statistiques
  const total = allTasks.length;
  const done = allTasks.filter(t => t.statut === 'fait' || t.statut === 'terminer').length;
  const inProgress = allTasks.filter(t => t.statut === 'en cours').length;
  const waiting = allTasks.filter(t => !['fait', 'terminer', 'en cours'].includes(t.statut)).length;

  return (
    <aside className="w-72 min-h-screen bg-white border-r flex flex-col p-4 shadow-sm">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Gestion des Tâches</h1>
        <div className="flex items-center gap-2 text-gray-700">
          <span className="font-semibold">{user?.nom || user?.name || user?.login || 'Utilisateur'}</span>
          <button onClick={logout} className="ml-auto text-red-600 hover:underline text-sm">Déconnexion</button>
        </div>
      </div>
      <div className="mb-8 space-y-3">
        <div className="flex justify-between items-center bg-blue-100 rounded px-3 py-2">
          <span className="text-blue-800 font-medium">Total</span>
          <span className="text-blue-800 font-bold">{total}</span>
        </div>
        <div className="flex justify-between items-center bg-green-100 rounded px-3 py-2">
          <span className="text-green-800 font-medium">Terminées</span>
          <span className="text-green-800 font-bold">{done}</span>
        </div>
        <div className="flex justify-between items-center bg-yellow-100 rounded px-3 py-2">
          <span className="text-yellow-800 font-medium">En cours</span>
          <span className="text-yellow-800 font-bold">{inProgress}</span>
        </div>
        <div className="flex justify-between items-center bg-purple-100 rounded px-3 py-2">
          <span className="text-purple-800 font-medium">En attente</span>
          <span className="text-purple-800 font-bold">{waiting}</span>
        </div>
      </div>
      {/* Ajoutez ici d'autres éléments de gestion si besoin */}
    </aside>
  );
};

export default Sidebar;
