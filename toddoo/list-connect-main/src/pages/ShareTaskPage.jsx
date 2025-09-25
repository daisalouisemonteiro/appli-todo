import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import SharePrivilegesForm from '../components/SharePrivilegesForm';
import { ArrowLeft } from 'lucide-react';

const ShareTaskPage = () => {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch('http://localhost:3000/users');
        const data = await res.json();
        setUsers(data);
      } catch (e) {
        setUsers([]);
      }
    };
    fetchUsers();
  }, []);

  const { fetchTasks, tasks } = useAuth();
  const handleShare = async (logins) => {
    setLoading(true);
    setError('');
    console.log('Début partage privilèges, logins sélectionnés:', logins);
    try {
      // Pour chaque login, trouver l'userId correspondant
      const selectedUsers = users.filter(u => logins.includes(u.login));
      console.log('Utilisateurs trouvés pour partage:', selectedUsers);
      if (selectedUsers.length === 0) {
        console.error('Aucun utilisateur sélectionné pour le partage');
        setError('Aucun utilisateur sélectionné pour le partage');
        setLoading(false);
        return;
      }
      const canEdit = showEdit;
      const canDelete = showDelete;
      for (const user of selectedUsers) {
        const res = await fetch('http://localhost:3000/todos/privilege', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            todoId: Number(taskId),
            userId: user.id,
            canEdit,
            canDelete
          }),
        });
        if (!res.ok) {
          let msg = '';
          try {
            msg = await res.text();
          } catch {}
          console.error('Erreur API partage privilege:', res.status, msg);
          setError(`Erreur API (${res.status}): ${msg}`);
          setLoading(false);
          return;
        }
      }
      await fetchTasks(); // Rafraîchir la liste des tâches pour mettre à jour le nombre de privilégiés
      // Affiche le nombre de privilégiés pour la tâche partagée
  const sharedTask = tasks.find(t => t.id === Number(taskId));
      if (sharedTask) {
        console.log('Nombre de privilégiés pour la tâche', sharedTask.id, ':', sharedTask.nombrePrivilegies ?? sharedTask.privilegesList?.length ?? 0);
      } else {
        console.log('Tâche non trouvée après partage');
      }
      navigate('/dashboard');
    } catch (e) {
      console.error('Erreur inattendue lors du partage:', e);
      setError("Erreur lors du partage des privilèges");
    } finally {
      setLoading(false);
    }
  };

  const [showDelete, setShowDelete] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="w-full max-w-lg p-6 bg-white rounded-lg shadow-lg relative">
        <button
          onClick={() => navigate('/dashboard')}
          className="absolute left-4 top-4 flex items-center text-black hover:text-gray-700 focus:outline-none z-50"
          title="Retour au dashboard"
        >
          <ArrowLeft className="w-7 h-7 mr-1" />
          <span className="sr-only">Retour</span>
        </button>
        <h2 className="text-2xl font-bold mb-4 text-center">Partager les privilèges sur la tâche</h2>
        <div className="flex gap-6 justify-center mb-4">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={showEdit} onChange={e => setShowEdit(e.target.checked)} />
            Modifier
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={showDelete} onChange={e => setShowDelete(e.target.checked)} />
            Supprimer
          </label>
        </div>
        <SharePrivilegesForm
          users={users}
          onShare={handleShare}
          onClose={() => navigate('/dashboard')}
          loading={loading}
          error={error}
          showEdit={showEdit}
          showDelete={showDelete}
        />
      </div>
    </div>
  );
};

export default ShareTaskPage;
