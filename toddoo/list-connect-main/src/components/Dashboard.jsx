import React, { useState, useRef, useEffect } from 'react';
import { LogOut, User, Users, Pencil, Trash2, Archive, Share2, History, Play, Mic, Pause } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import AddTaskForm from './AddTaskForm';
import { Dialog, DialogTrigger, DialogContent } from './ui/dialog';

const TaskManagementInterface = () => {
  const { user, logout, getUserTasks, userTasks, fetchUserTasks } = useAuth();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const tasksPerPage = 6;
  const { updateTask } = useAuth();
  const [deleteDialogTaskId, setDeleteDialogTaskId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showOnlyMine, setShowOnlyMine] = useState(false);
  const [playingTasks, setPlayingTasks] = useState(new Set());

  console.log(
    'NOM UTILISATEUR CONNECTÉ (Dashboard):',
    user?.nom || user?.name || user?.login || 'Utilisateur'
  );

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const allTasks = getUserTasks() || [];
  const displayedTasks = showOnlyMine ? userTasks : allTasks;

  useEffect(() => {
    if (showOnlyMine && user) {
      fetchUserTasks();
    }
  }, [showOnlyMine, user, fetchUserTasks]);

  const sortedTasks = displayedTasks.sort((a, b) => {
    const userId = user?.id;
    const userLogin = user?.login;

    const hasPrivileges = (task) => {
      if (!userLogin) return false;
      const privilegesList = Array.isArray(task.privilegesList) ? task.privilegesList : [];
      return privilegesList.includes(userLogin);
    };

    const aIsOwner = a.user_id === userId;
    const bIsOwner = b.user_id === userId;

    if (aIsOwner && !bIsOwner) return -1;
    if (!aIsOwner && bIsOwner) return 1;

    const aHasPrivileges = hasPrivileges(a);
    const bHasPrivileges = hasPrivileges(b);

    if (aHasPrivileges && !bHasPrivileges) return -1;
    if (!aHasPrivileges && bHasPrivileges) return 1;

    const aDate = new Date(a.created_at || a.id);
    const bDate = new Date(b.created_at || b.id);
    return bDate - aDate;
  });

  const indexOfLastTask = currentPage * tasksPerPage;
  const indexOfFirstTask = indexOfLastTask - tasksPerPage;
  const currentTasks = sortedTasks.slice(indexOfFirstTask, indexOfLastTask);

  const totalPages = Math.ceil(sortedTasks.length / tasksPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };


  const getStatusColor = (completed) => {
    return completed ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800";
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">

      {/* Contenu principal */}
      <main className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistiques rapides */}
        <div className="flex flex-wrap justify-between gap-6 mb-8 w-full">
          <div className="flex-1 min-w-[200px] bg-blue-100 rounded-lg shadow-sm p-6">
            <div className="text-2xl font-bold text-blue-800">{allTasks.length}</div>
            <div className="text-sm text-blue-700">Total des tâches</div>
          </div>
          <div className="flex-1 min-w-[200px] bg-green-100 rounded-lg shadow-sm p-6">
            <div className="text-2xl font-bold text-green-800">
              {allTasks.filter(task => task.statut === 'terminé' || task.statut === 'fait').length}
            </div>
            <div className="text-sm text-green-700">Tâches terminées</div>
          </div>
          <div className="flex-1 min-w-[200px] bg-yellow-100 rounded-lg shadow-sm p-6">
            <div className="text-2xl font-bold text-yellow-800">
              {allTasks.filter(task => task.statut === 'en cours').length}
            </div>
            <div className="text-sm text-yellow-700">En cours</div>
          </div>
          <div className="flex-1 min-w-[200px] bg-purple-100 rounded-lg shadow-sm p-6">
            <div className="text-2xl font-bold text-purple-800">
              {allTasks.filter(task => task.statut === 'archive').length}
            </div>
            <div className="text-sm text-purple-700">Archivées</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm overflow-hidden w-full">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Liste des Tâches</h2>
              <div className="flex gap-2">
                <Button
                  className="bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold px-4 py-2 rounded shadow"
                  type="button"
                  onClick={() => setShowOnlyMine((v) => !v)}
                >
                  Mes tâches
                </Button>
                <Button
                  className="bg-blue-950 hover:bg-blue- text-white font-semibold px-4 py-2 rounded shadow"
                  type="button"
                  onClick={() => navigate('/form')}
                >
                  Nouvelle tâche
                </Button>
              </div>
          </div>

          {/* Affichage des tâches en cartes */}
          <div className="w-full px-6 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-6" style={{minHeight: `calc(${tasksPerPage/3}*19rem)`}}>
              {[...currentTasks, ...Array(tasksPerPage - currentTasks.length).fill(null)].map((task, idx) => {
                if (!task) {
                  return <div key={"empty-"+idx} className="bg-transparent rounded-lg p-4 h-72 min-h-[18rem] w-full" />;
                }
                const userId = user?.id;
                const userLogin = user?.login;
                const isOwner = task.user_id === userId;
                const hasPrivileges = userLogin && Array.isArray(task.privilegesList) && task.privilegesList.includes(userLogin);
                const getBorderColor = () => {
                  if (isOwner) return "border-l-4 border-l-blue-500";
                  if (hasPrivileges) return "border-l-4 border-l-green-500";
                  return "border-l-4 border-l-blue-950";
                };

                return (
                  <div
                    key={task.id}
                    className={` rounded-lg shadow border ${getBorderColor()}`}
                    style={{
                      height: '600px',
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      padding: '16px',
                      minWidth: '400px'
                    }}
                  >
                    {/* Image - 80% de la hauteur */}
                    <div style={{ height: '80%', backgroundColor: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
                      {task.image ? (
                        <>
                          {console.log('Task image URL:', task.image)}
                          <img
                            src={`http://localhost:3000${task.image}`}
                            alt="Task"
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => console.log('Image load error for:', task.image)}
                          />
                        </>
                      ) : (
                        <span className="text-gray-500">Aucune image</span>
                      )}
                    </div>
                    {/* En-tête - Hauteur fixe 30px */}
                    <div style={{ height: '30px', display: 'flex', flexDirection: 'column', marginBottom: '8px' }}>
                      <div className="flex items-start gap-2" style={{ height: '24px', marginBottom: '4px' }}>
                        <h3 
                          className="text-base font-bold text-gray-900 flex-1" 
                          title={task.title}
                          style={{ 
                            overflow: 'hidden', 
                            textOverflow: 'ellipsis', 
                            whiteSpace: 'nowrap',
                            lineHeight: '24px',
                            color: '#111827',
                            zIndex: 10,
                            position: 'relative'
                          }}
                        >
                          {task.title}
                        </h3>
                        <div className="flex gap-1" style={{ flexShrink: 0, zIndex: 10, position: 'relative' }}>
                          {isOwner && (
                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full" style={{ whiteSpace: 'nowrap', backgroundColor: '#dbeafe', color: '#1e40af' }}>
                              Mes tâches
                            </span>
                          )}
                          {hasPrivileges && !isOwner && (
                            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full" style={{ whiteSpace: 'nowrap', backgroundColor: '#dcfce7', color: '#166534' }}>
                              Avec privilèges
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Zone de contenu - Hauteur flexible */}
                    <div style={{ flex: '1', display: 'flex', flexDirection: 'row', minHeight: 0, zIndex: 10, position: 'relative', marginBottom: '32px' }}>
                      <div style={{ flex: 1 }}>
                        <p
                          className="text-sm text-gray-700"
                          title={task.description}
                          style={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            lineHeight: '1.4',
                            height: '2.8em',
                            color: '#374151',
                            backgroundColor: 'transparent',
                            marginBottom: '8px'
                          }}
                        >
                          {task.description}
                        </p>
                        {(task.dateDebut || task.dateFin) && (
                          <div className="text-xs text-gray-600 mb-2 space-y-1 mt-4">
                            {task.dateDebut && <div><strong className="text-black">Début:</strong> {new Date(task.dateDebut).toLocaleString('fr-FR')}</div>}
                            {task.dateFin && <div><strong className="text-black">Fin:</strong> {new Date(task.dateFin).toLocaleString('fr-FR')}</div>}
                            {task.audio && (
                              <div className="mt-2">
                                <button
                                  onClick={() => {
                                    const audio = document.querySelector(`audio[data-task-id="${task.id}"]`);
                                    if (audio) {
                                      if (audio.paused) {
                                        audio.play();
                                      } else {
                                        audio.pause();
                                      }
                                    }
                                  }}
                                  className="text-blue-600 hover:text-blue-800"
                                >
                                  <Play className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                        {task.audio && (
                          <audio
                            controls
                            data-task-id={task.id}
                            style={{ width: '100%', height: '30px' }}
                            onTimeUpdate={(e) => {
                              const audio = e.target;
                              const taskId = audio.getAttribute('data-task-id');
                              const timeSpan = document.querySelector(`.time-display[data-task-id="${taskId}"]`);
                              if (timeSpan) {
                                timeSpan.textContent = formatTime(audio.currentTime);
                              }
                              const progress = document.querySelector(`.progress-bar[data-task-id="${taskId}"] div`);
                              if (progress && audio.duration) {
                                progress.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
                              }
                            }}
                            onEnded={() => {
                              const taskId = task.id;
                              setPlayingTasks(prev => {
                                const newSet = new Set(prev);
                                newSet.delete(taskId);
                                return newSet;
                              });
                            }}
                          >
                            <source src={`http://localhost:3000${task.audio}`} type="audio/wav" />
                            Votre navigateur ne supporte pas l'élément audio.
                          </audio>
                        )}
                      </div>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.statut)}`}
                        style={{
                          alignSelf: 'flex-start',
                          marginLeft: '8px',
                          backgroundColor: task.statut === 'terminé' || task.statut === 'fait' ? '#dcfce7' : '#fef3c7',
                          color: task.statut === 'terminé' || task.statut === 'fait' ? '#166534' : '#92400e'
                        }}
                      >
                        {task.statut}
                      </span>
                    </div>

                    {/* Footer - Hauteur fixe 50px */}
                    <div style={{ height: '50px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', zIndex: 10, position: 'relative' }}>
                      {/* Info utilisateurs et actions */}
                      <div className="flex flex-col" style={{ height: '50px' }}>
                        <div className="flex items-center justify-between" style={{ height: '20px' }}>
                          <div className="flex items-center space-x-2">
                            <Users className="w-4 h-4 text-black" />
                            <span className="text-xs bg-gray-100 text-gray-700 rounded px-2 py-0.5" style={{ backgroundColor: '#f3f4f6', color: '#374151' }}>
                              {typeof task.nombrePrivilegies === 'number'
                                ? task.nombrePrivilegies
                                : Array.isArray(task.privilegesList)
                                  ? task.privilegesList.length
                                  : 0}
                            </span>
                          </div>
                          {((task.userId === user?.id) || (Array.isArray(task.privilegesList) && task.privilegesList.includes(user?.login))) && (
                            <div className="flex items-center gap-1">
                              <button
                                title="Modifier"
                                className="p-1 rounded hover:bg-blue-100"
                                style={{ backgroundColor: 'transparent' }}
                                onClick={() => navigate('/form', { state: { isEdit: true, task } })}
                              >
                                <Pencil className="w-4 h-4 text-blue-600" style={{ color: '#2563eb' }} />
                              </button>
                              <button
                                title="Supprimer"
                                className="p-1 rounded hover:bg-red-100"
                                style={{ backgroundColor: 'transparent' }}
                                onClick={async () => {
                                  console.log('Changing status to terminé for task:', task.id);
                                  try {
                                    await updateTask(task.id, { statut: 'terminé' });
                                    console.log('Status changed successfully');
                                  } catch (error) {
                                    console.error('Error changing status:', error);
                                  }
                                }}
                            >
                              <Trash2 className="w-4 h-4 text-red-600" style={{ color: '#dc2626' }} />
                            </button>
                            <button
                              title="Archiver"
                              className="p-1 rounded hover:bg-gray-100"
                              style={{ backgroundColor: 'transparent' }}
                              onClick={async () => {
                                console.log('Changing status to archive for task:', task.id);
                                try {
                                  await updateTask(task.id, { statut: 'archive' });
                                  console.log('Status changed to archive successfully');
                                } catch (error) {
                                  console.error('Error changing status to archive:', error);
                                }
                              }}
                            >
                              <Archive className="w-4 h-4 text-gray-600" style={{ color: '#4b5563' }} />
                            </button>
                            <button
                              title="Partager privilèges"
                              className="p-1 rounded hover:bg-green-100"
                              style={{ backgroundColor: 'transparent' }}
                              onClick={() => navigate(`/share/${task.id}`)}
                            >
                              <Share2 className="w-4 h-4 text-green-600" style={{ color: '#16a34a' }} />
                            </button>
                            <button title="Historique" className="p-1 rounded hover:bg-yellow-100" style={{ backgroundColor: 'transparent' }}>
                              <History className="w-4 h-4 text-yellow-600" style={{ color: '#ca8a04' }} />
                            </button>
                          </div>
                        )}
                        </div>
                        {/* Lecteur audio personnalisé */}
                        {task.audio && (
                          <div className="flex items-center space-x-2 mt-1" style={{ height: '20px' }}>
                            <button
                              className="p-1 rounded hover:bg-gray-100"
                              style={{ backgroundColor: 'transparent' }}
                              onClick={() => {
                                const audio = document.querySelector(`audio[data-task-id="${task.id}"]`);
                                if (audio) {
                                  if (audio.paused) {
                                    audio.play();
                                    setPlayingTasks(prev => new Set(prev).add(task.id));
                                  } else {
                                    audio.pause();
                                    setPlayingTasks(prev => {
                                      const newSet = new Set(prev);
                                      newSet.delete(task.id);
                                      return newSet;
                                    });
                                  }
                                }
                              }}
                            >
                              {playingTasks.has(task.id) ? (
                                <Pause className="w-3 h-3 text-gray-600" />
                              ) : (
                                <Mic className="w-3 h-3 text-gray-600" />
                              )}
                            </button>
                            <div className="flex-1 bg-gray-200 rounded-full h-1 progress-bar" data-task-id={task.id}>
                              <div className="bg-blue-600 h-1 rounded-full" style={{ width: '0%' }}></div>
                            </div>
                            {playingTasks.has(task.id) && (
                              <div className="flex space-x-1 ml-2">
                                <div className="w-1 bg-blue-600 animate-pulse" style={{ height: '8px', animationDelay: '0s' }}></div>
                                <div className="w-1 bg-blue-600 animate-pulse" style={{ height: '12px', animationDelay: '0.1s' }}></div>
                                <div className="w-1 bg-blue-600 animate-pulse" style={{ height: '6px', animationDelay: '0.2s' }}></div>
                                <div className="w-1 bg-blue-600 animate-pulse" style={{ height: '10px', animationDelay: '0.3s' }}></div>
                                <div className="w-1 bg-blue-600 animate-pulse" style={{ height: '8px', animationDelay: '0.4s' }}></div>
                              </div>
                            )}
                            <span className="text-xs text-gray-600 time-display" data-task-id={task.id}>0:00</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2 mt-6">
                <Button
                  className={`bg-blue-950 text-white font-semibold px-4 py-2 rounded shadow ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-900'}`}
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Précédent
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </Button>
                ))}
                <Button
                  className={`bg-blue-950 text-white font-semibold px-4 py-2 rounded shadow ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-900'}`}
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Suivant
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default TaskManagementInterface;
