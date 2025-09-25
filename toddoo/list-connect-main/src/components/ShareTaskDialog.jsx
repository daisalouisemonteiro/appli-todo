import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { useToast } from '../hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';

const ShareTaskDialog = ({ task, isOpen, onClose }) => {
  const [usernames, setUsernames] = useState('');
  const [canEdit, setCanEdit] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { assignTaskToUser } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!usernames.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez entrer au moins un nom d'utilisateur",
        variant: "destructive",
      });
      return;
    }

    if (!canEdit && !canDelete) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner au moins une permission (Modifier ou Supprimer)",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Split usernames by comma and validate each one
      const usernameList = usernames.split(',').map(username => username.trim()).filter(username => username);

      // Fetch all users to validate usernames
      const usersResponse = await fetch('http://localhost:3000/users');
      if (!usersResponse.ok) {
        throw new Error('Erreur lors de la récupération des utilisateurs');
      }
      const users = await usersResponse.json();

      // Validate each username
      const invalidUsernames = [];
      const validUsernames = [];

      usernameList.forEach(username => {
        const userExists = users.some(user => user.login === username);
        if (userExists) {
          validUsernames.push(username);
        } else {
          invalidUsernames.push(username);
        }
      });

      if (invalidUsernames.length > 0) {
        toast({
          title: "Erreur",
          description: `Les utilisateurs suivants n'existent pas : ${invalidUsernames.join(', ')}`,
          variant: "destructive",
        });
        return;
      }

      // Share privileges with each valid user
      for (const username of validUsernames) {
        await assignTaskToUser(task.id, username);
      }

      // Reset form
      setUsernames('');
      setCanEdit(false);
      setCanDelete(false);
      onClose();

      toast({
        title: "Partage réussi",
        description: `Les privilèges ont été partagés avec : ${validUsernames.join(', ')}`,
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: error.message || "Erreur lors du partage des privilèges",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setUsernames('');
    setCanEdit(false);
    setCanDelete(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Partager les privilèges - {task.title}</DialogTitle>
          <DialogDescription>
            Sélectionnez les permissions et les utilisateurs pour partager cette tâche.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="permissions">Permissions à partager</Label>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="canEdit"
                  checked={canEdit}
                  onCheckedChange={setCanEdit}
                />
                <Label htmlFor="canEdit">Modifier</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="canDelete"
                  checked={canDelete}
                  onCheckedChange={setCanDelete}
                />
                <Label htmlFor="canDelete">Supprimer</Label>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="usernames">
              Nom(s) d'utilisateur à qui partager (séparés par des virgules)
            </Label>
            <Input
              id="usernames"
              type="text"
              value={usernames}
              onChange={(e) => setUsernames(e.target.value)}
              placeholder="Ex : alice, bob, charlie"
              disabled={isLoading}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Partage..." : "Partager"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ShareTaskDialog;
