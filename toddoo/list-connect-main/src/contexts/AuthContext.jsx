import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => {
    return localStorage.getItem('token') || null;
  });
  const [isLoading, setIsLoading] = useState(false);

  // Persister l'utilisateur et le token dans localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  // Inscription avec serveur
  const register = async (userData) => {
    setIsLoading(true);
    try {
      console.log('🔄 Début de l\'inscription serveur:', {
        login: userData.login,
        name: userData.nom,
        timestamp: new Date().toISOString()
      });

      // Validation des champs
      const errors = [];

      if (!userData.nom || userData.nom.trim().length === 0) {
        errors.push('Le nom est requis');
      } else if (userData.nom.trim().length < 2) {
        errors.push('Le nom doit contenir au moins 2 caractères');
      }

      if (!userData.login || userData.login.trim().length === 0) {
        errors.push('L\'email est requis');
      } else if (userData.login.trim().length < 5) {
        errors.push('L\'email doit contenir au moins 5 caractères');
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.login.trim())) {
        errors.push('Veuillez entrer une adresse email valide');
      }

      if (!userData.password || userData.password.length === 0) {
        errors.push('Le mot de passe est requis');
      } else if (userData.password.length < 6) {
        errors.push('Le mot de passe doit contenir au moins 6 caractères');
      }

      if (errors.length > 0) {
        console.error('❌ Erreurs de validation inscription:', errors);
        const error = new Error('Erreurs de validation');
        error.errors = errors;
        throw error;
      }

      // Appel au serveur pour l'inscription
      const response = await fetch('http://localhost:3000/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          login: userData.login.trim().toLowerCase(),
          password: userData.password,
          nom: userData.nom.trim()
        }),
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        console.error(' Erreur serveur inscription:', data);
        const error = new Error(data.message || 'Erreur lors de l\'inscription');
        error.errors = data.errors || [data.message];
        throw error;
      }

      console.log('✅ Utilisateur créé avec succès:', {
        id: data.user.id,
        name: data.user.name,
        login: data.user.login
      });

      // Connecter automatiquement l'utilisateur
      setUser(data.user);
      setToken(data.token);

      console.log('🎉 Inscription réussie et connexion automatique');

      return {
        message: 'Utilisateur créé avec succès',
        user: data.user,
        token: data.token
      };

    } catch (error) {
      console.error('❌ Erreur lors de l\'inscription:', {
        message: error.message,
        errors: error.errors,
        userData: { ...userData, password: '[HIDDEN]' }
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Connexion avec serveur
  const login = async (login, password) => {
    setIsLoading(true);
    try {
      console.log('🔑 Début de la connexion serveur:', {
        login,
        timestamp: new Date().toISOString()
      });

      // Validation des champs
      if (!login || !password) {
        console.error(' Champs manquants pour la connexion');
        const error = new Error('Login et mot de passe requis');
        error.errors = ['Tous les champs sont requis'];
        throw error;
      }


      // Appel au serveur pour la connexion
      const response = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          login: login.trim().toLowerCase(),
          password: password
        }),
        credentials: 'include',
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (jsonError) {
        // Si la réponse n'est pas du JSON (ex: HTML d'erreur)
        console.error('Réponse non JSON:', text);
        throw new Error('Erreur serveur: réponse inattendue. Détail: ' + text);
      }

      if (!response.ok) {
        console.error('Erreur serveur connexion:', data);
        const error = new Error(data.message || 'Erreur lors de la connexion');
        error.errors = data.errors || [data.message];
        throw error;
      }

      console.log('✅ Connexion réussie pour:', login);

      // Connecter l'utilisateur avec le token
      setUser(data.user);
      setToken(data.token);

      console.log('🔐 Utilisateur connecté:', {
        id: data.user.id,
        name: data.user.name,
        login: data.user.login,
        timestamp: new Date().toISOString()
      });

      return data.user;

    } catch (error) {
      console.error('❌ Erreur lors de la connexion:', {
        message: error.message,
        errors: error.errors,
        login
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Déconnexion
  const logout = () => {
    console.log('🚪 Déconnexion utilisateur');
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  // Tâches (utilisation de l'API)
  const [tasks, setTasks] = useState([]);
  const [userTasks, setUserTasks] = useState([]);

  // Récupérer les tâches depuis l'API
  const fetchTasks = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
   const response = await fetch('http://localhost:3000/todos', {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Erreur lors du chargement des tâches');
      }

      const allTasks = await response.json();
      console.log('Réponse fetch /todos:', allTasks);
      // On stocke toutes les tâches, pas seulement celles de l'utilisateur
      setTasks(allTasks);
    } catch (error) {
      console.error('Erreur lors du chargement des tâches:', error);
      setTasks([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Récupérer les tâches de l'utilisateur depuis l'API
  const fetchUserTasks = useCallback(async () => {
    if (!user) {
      console.warn('Aucun utilisateur connecté pour récupérer les tâches personnelles');
      return;
    }
    setIsLoading(true);
    try {
      console.log('🔄 Début du chargement des tâches personnelles pour:', user.login);
      const response = await fetch(`http://localhost:3000/todos/mine?userId=${user.id}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        credentials: 'include',
      });

      if (!response.ok) {
        let errorMessage = 'Erreur lors du chargement des tâches utilisateur';
        if (response.status === 404) {
          errorMessage = 'Route /todos/mine non trouvée côté serveur. Vérifiez que la route backend est implémentée.';
        } else if (response.status === 401) {
          errorMessage = 'Non autorisé. Vérifiez le token d\'authentification.';
        } else if (response.status === 500) {
          errorMessage = 'Erreur serveur interne lors du chargement des tâches.';
        } else {
          errorMessage = `Erreur HTTP ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      const userTasksData = await response.json();
      console.log('✅ Tâches personnelles chargées avec succès:', userTasksData.length, 'tâches');
      setUserTasks(userTasksData);
    } catch (error) {
      console.error('❌ Erreur lors du chargement des tâches utilisateur:', {
        message: error.message,
        user: user.login,
        timestamp: new Date().toISOString()
      });
      setUserTasks([]);
    } finally {
      setIsLoading(false);
    }
  }, [user, token]);

  // Ajouter une tâche
  const addTask = async (taskData) => {
    if (!user) throw new Error('Utilisateur non connecté');
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:3000/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nom: taskData.title,
          title: taskData.title,
          description: taskData.description || '',
          statut: 'en cours',
          userId: user.id,
          dateDebut: taskData.dateDebut,
          dateFin: taskData.dateFin,
        }),
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de l\'ajout de la tâche');
      }

      const newTask = await response.json();
      console.log('✅ Tâche ajoutée avec succès:', newTask.title);
      await fetchTasks();
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la tâche:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Modifier une tâche
  const updateTask = async (taskId, updates) => {
    if (!user) throw new Error('Utilisateur non connecté');
    setIsLoading(true);
    try {
      const isFormData = updates instanceof FormData;
      const response = await fetch(`http://localhost:3000/todos/${taskId}`, {
        method: 'PUT',
        headers: {
          ...(token && !isFormData && { 'Authorization': `Bearer ${token}` }),
        },
        body: isFormData ? updates : JSON.stringify(updates),
        credentials: 'include',
      });


      if (!response.ok) {
        let errorData = {};
        const text = await response.text();
        if (text) {
          try {
            errorData = JSON.parse(text);
          } catch (e) {
            errorData = { message: text };
          }
        }
        throw new Error(errorData.message || 'Erreur lors de la modification de la tâche');
      }

      await fetchTasks();
    } catch (error) {
      console.error('Erreur lors de la modification de la tâche:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Supprimer une tâche
  const deleteTask = async (taskId) => {
    if (!user) throw new Error('Utilisateur non connecté');
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:3000/todos/${taskId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la suppression de la tâche');
      }

      await fetchTasks();
    } catch (error) {
      console.error('Erreur lors de la suppression de la tâche:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Attribuer un privilège sur une tâche
  const assignTaskToUser = async (taskId, targetLogin) => {
    if (!user) throw new Error('Utilisateur non connecté');
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:3000/todos/privilege', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: JSON.stringify({
          task_id: taskId,
          target_login: targetLogin
        }),
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de l\'attribution du privilège');
      }

      await fetchTasks();
    } catch (error) {
      console.error('Erreur lors de l\'attribution du privilège:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Récupérer toutes les tâches de la base
  const getUserTasks = () => {
    return tasks;
  };

  // Charger les tâches à la connexion
  useEffect(() => {
    if (user) {
      fetchTasks();
    } else {
      setTasks([]);
    }
  }, [user]);

  // Valeur du contexte
  const value = {
    user,
    isLoading,
    register,
    login,
    logout,
    tasks,
    userTasks,
    fetchTasks,
    fetchUserTasks,
    addTask,
    updateTask,
    deleteTask,
    assignTaskToUser,
    getUserTasks
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
