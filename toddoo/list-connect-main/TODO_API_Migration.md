# TODO - Migration vers API (remplacement JSON Server)

## ✅ Modifications effectuées

### AuthContext.jsx
- ✅ Remplacé localStorage par des appels API pour les tâches
- ✅ Utilisation des routes API : /todos, /todos/:id, /todos/privilege
- ✅ Ajout de l'authentification Bearer token pour les requêtes
- ✅ Gestion des erreurs et messages d'erreur appropriés

### AddTaskForm.jsx
- ✅ Création d'un nouveau composant pour ajouter des tâches
- ✅ Intégration avec l'API pour créer des tâches
- ✅ Validation des champs et gestion des erreurs

### Dashboard.jsx
- ✅ Intégration du AddTaskForm dans l'interface
- ✅ Mise à jour des statistiques pour utiliser les données API
- ✅ Correction des références aux propriétés de tâches (user_id, completed, etc.)

### TaskList.jsx
- ✅ Mise à jour pour utiliser l'API pour modifier, supprimer et assigner des tâches
- ✅ Ajout de la gestion des erreurs et des toasts
- ✅ Support de l'édition en ligne des tâches

### package.json
- ✅ Ajout de concurrently pour lancer serveur et frontend ensemble
- ✅ Mise à jour des scripts

## 🧪 Tests à effectuer

### Test 1: Authentification
- [ ] Tester l'inscription avec un nouvel utilisateur
- [ ] Tester la connexion avec les identifiants créés
- [ ] Vérifier que l'utilisateur est automatiquement connecté après inscription

### Test 2: Gestion des tâches
- [ ] Ajouter une nouvelle tâche via le formulaire
- [ ] Vérifier que la tâche apparaît dans la liste
- [ ] Modifier une tâche (titre et description)
- [ ] Marquer une tâche comme terminée
- [ ] Supprimer une tâche
- [ ] Assigner une tâche à un autre utilisateur

### Test 3: Statistiques
- [ ] Vérifier que les statistiques se mettent à jour correctement
- [ ] Tester avec plusieurs tâches terminées/en cours

### Test 4: Gestion des erreurs
- [ ] Tester les erreurs d'API (serveur indisponible, etc.)
- [ ] Vérifier les messages d'erreur appropriés
- [ ] Tester la validation des champs

## 🚀 Configuration requise

### Backend
- ✅ **Base de données configurée** (SQLite avec les tables users, todos, actions)
- ✅ **Routes API configurées :**
  - POST /auth/register - Inscription utilisateur
  - POST /auth/login - Connexion utilisateur
  - GET /todos - Récupérer toutes les tâches
  - POST /todos - Créer une nouvelle tâche
  - PUT /todos/:id - Mettre à jour une tâche
  - DELETE /todos/:id - Supprimer une tâche
  - POST /todos/privilege - Gérer les privilèges

### Frontend
- ✅ **Composants mis à jour** pour utiliser l'API
- ✅ **Gestion des erreurs** implémentée
- ✅ **Interface utilisateur** cohérente

## 📋 Prochaines étapes

### Améliorations optionnelles
- [ ] Ajouter la pagination pour les tâches
- [ ] Implémenter la recherche et le filtrage
- [ ] Ajouter des notifications en temps réel
- [ ] Optimiser les performances avec React Query

### Déploiement
- [ ] Configurer les variables d'environnement
- [ ] Mettre en place le déploiement backend
- [ ] Configurer le déploiement frontend
- [ ] Tester en environnement de production
