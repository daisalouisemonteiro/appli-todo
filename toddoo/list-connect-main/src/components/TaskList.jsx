import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Trash2, Edit, Share, Archive } from 'lucide-react';
import { useToast } from '../hooks/use-toast';

const TaskList = () => {
  const { getUserTasks, updateTask, deleteTask, assignTaskToUser } = useAuth();
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [assigningTask, setAssigningTask] = useState(null);
  const [assignLogin, setAssignLogin] = useState('');
  const { toast } = useToast();

  const tasks = getUserTasks();

  const handleToggleComplete = (taskId, completed) => {
    updateTask(taskId, { completed: !completed });
  };

  const handleEdit = (task) => {
    setEditingTask(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
  };

  const handleSaveEdit = async () => {
    if (editTitle.trim()) {
      try {
        await updateTask(editingTask, {
          title: editTitle.trim(),
          description: editDescription.trim()
        });
        setEditingTask(null);
        setEditTitle('');
        setEditDescription('');
        toast({
          title: "Tâche mise à jour",
          description: "La tâche a été mise à jour avec succès.",
        });
      } catch (error) {
        toast({
          title: "Erreur",
          description: error.message,
          variant: "destructive",
        });
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
    setEditTitle('');
    setEditDescription('');
  };

  const handleDelete = async (taskId) => {
    try {
      await updateTask(taskId, { statut: 'terminé' });
      toast({
        title: "Tâche terminée",
        description: "La tâche a été marquée comme terminée.",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleArchive = async (taskId) => {
    try {
      await updateTask(taskId, { statut: 'archive' });
      toast({
        title: "Tâche archivée",
        description: "La tâche a été archivée.",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleAssignTask = async (taskId) => {
    if (!assignLogin.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez entrer un login d'utilisateur.",
        variant: "destructive",
      });
      return;
    }

    try {
      await assignTaskToUser(taskId, assignLogin.trim());
      setAssigningTask(null);
      setAssignLogin('');
      toast({
        title: "Tâche assignée",
        description: `La tâche a été assignée à ${assignLogin}`,
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (tasks.length === 0) {
    return (
      <div className="text-center text-muted-foreground">
        Aucune tâche pour le moment. Ajoutez votre première tâche !
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map(task => (
        <Card key={task.id} className="p-4">
          <CardContent className="p-0">
            <div className="flex items-start gap-3">
              <Checkbox
                checked={task.completed || false}
                onCheckedChange={(checked) => handleToggleComplete(task.id, task.completed)}
                className="mt-1"
              />

              <div className="flex-1 min-w-0">
                {editingTask === task.id ? (
                  <div className="space-y-2">
                    <Input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Titre de la tâche"
                      autoFocus
                    />
                    <Input
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="Description (optionnelle)"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleSaveEdit}>
                        Sauvegarder
                      </Button>
                      <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                        Annuler
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className={`text-sm ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {task.description}
                      </p>
                    )}
                    <Badge variant="secondary" className="mt-2">
                      {task.completed ? 'Terminée' : 'En cours'}
                    </Badge>
                  </div>
                )}

                {assigningTask === task.id && (
                  <div className="mt-2 space-y-2">
                    <Input
                      placeholder="Login de l'utilisateur"
                      value={assignLogin}
                      onChange={(e) => setAssignLogin(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAssignTask(task.id)}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleAssignTask(task.id)}>
                        Assigner
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setAssigningTask(null)}>
                        Annuler
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleEdit(task)}
                  disabled={editingTask === task.id}
                >
                  <Edit className="h-4 w-4" />
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setAssigningTask(task.id)}
                  disabled={assigningTask === task.id}
                >
                  <Share className="h-4 w-4" />
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleArchive(task.id)}
                  className="text-muted-foreground hover:text-muted-foreground"
                >
                  <Archive className="h-4 w-4" />
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleDelete(task.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default TaskList;
