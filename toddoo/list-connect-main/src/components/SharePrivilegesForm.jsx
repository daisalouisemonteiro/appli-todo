import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Checkbox } from './ui/checkbox';
import { ChevronDown } from 'lucide-react';

import { Pencil, Trash2 } from 'lucide-react';
const SharePrivilegesForm = ({ users, onShare, onClose, loading, error, showEdit, showDelete }) => {
  const [usernames, setUsernames] = useState('');
  const [showUserList, setShowUserList] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [invalidUsers, setInvalidUsers] = useState([]);

  // Handle comma-separated input
  const handleInputChange = (e) => {
    setUsernames(e.target.value);
    setInvalidUsers([]);
  };

  // Toggle user list
  const handleToggleList = () => {
    setShowUserList((v) => !v);
  };

  // Select from list
  const handleSelectUser = (login) => {
    setSelectedUsers((prev) =>
      prev.includes(login) ? prev.filter((u) => u !== login) : [...prev, login]
    );
  };

  // Submit
  const handleSubmit = (e) => {
    e.preventDefault();
    // Parse comma-separated input
    const inputNames = usernames
      .split(',')
      .map((n) => n.trim())
      .filter((n) => n.length > 0);
    const allToShare = Array.from(new Set([...inputNames, ...selectedUsers]));
    // Validate
    const invalid = allToShare.filter(
      (login) => !users.some((u) => u.login === login)
    );
    setInvalidUsers(invalid);
    if (invalid.length === 0 && allToShare.length > 0) {
      onShare(allToShare);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Partager avec (séparés par virgule)</label>
        <Input
          type="text"
          placeholder="ex: alice, bob, charlie"
          value={usernames}
          onChange={handleInputChange}
          disabled={loading}
        />
        {invalidUsers.length > 0 && (
          <div className="text-red-600 text-xs mt-1">
            Utilisateur(s) invalide(s): {invalidUsers.join(', ')}
          </div>
        )}
      </div>
      <div>
        <button
          type="button"
          className="flex items-center text-blue-700 hover:text-blue-900 text-sm mb-2"
          onClick={handleToggleList}
        >
          <ChevronDown className="w-4 h-4 mr-1" />
          Voir la liste des utilisateurs
        </button>
        {showUserList && (
          <div className="max-h-40 overflow-y-auto border rounded p-2 bg-gray-50">
            {users.map((u) => (
              <label key={u.id} className="flex items-center gap-2 py-1">
                <Checkbox
                  checked={selectedUsers.includes(u.login)}
                  onCheckedChange={() => handleSelectUser(u.login)}
                  id={`user-${u.id}`}
                />
                <span
                  className="cursor-pointer hover:underline"
                  onClick={() => {
                    setUsernames((prev) => {
                      // Ajoute le login cliqué s'il n'est pas déjà présent
                      const names = prev.split(',').map(n => n.trim()).filter(n => n.length > 0);
                      if (!names.includes(u.login)) {
                        return names.length > 0 ? names.concat(u.login).join(', ') : u.login;
                      }
                      return prev;
                    });
                  }}
                >
                  {u.login}
                </span>
                {showEdit && <Pencil className="w-4 h-4 text-blue-600 ml-2" title="Modifier" />}
                {showDelete && <Trash2 className="w-4 h-4 text-red-600 ml-1" title="Supprimer" />}
              </label>
            ))}
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={loading}>
          Partager
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Annuler
        </Button>
      </div>
      {error && <div className="text-red-600 text-xs mt-1">{error}</div>}
    </form>
  );
};

export default SharePrivilegesForm;
