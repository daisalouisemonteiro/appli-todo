# TODO - Correction validation email inscription

## ✅ Modifications effectuées

### AuthContext.jsx
- ✅ Modifié la validation du login pour accepter uniquement les emails
- ✅ Nouvelle regex : `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- ✅ Messages d'erreur mis à jour pour refléter la validation email

### SignupForm.jsx
- ✅ Ajouté validation email côté client
- ✅ Changé le label "Login" → "Adresse email"
- ✅ Changé le type du champ "text" → "email"

## 🧪 Tests à effectuer

### Test 1: Inscription avec email valide
- [ ] Tester l'inscription avec 'lui@gmail.com'
- [ ] Vérifier que l'inscription réussit
- [ ] Vérifier que l'utilisateur est automatiquement connecté

### Test 2: Inscription avec email invalide
- [ ] Tester avec 'invalid-email' (sans @)
- [ ] Tester avec 'test@' (sans domaine)
- [ ] Tester avec 'test@domain' (sans extension)
- [ ] Vérifier que les erreurs appropriées sont affichées

### Test 3: Inscription avec nom d'utilisateur traditionnel
- [ ] Tester avec 'utilisateur123' (ancien format)
- [ ] Vérifier que l'erreur "Veuillez entrer une adresse email valide" s'affiche

### Test 4: Vérification des doublons
- [ ] Créer un utilisateur avec 'test@example.com'
- [ ] Tenter de créer un autre utilisateur avec la même adresse
- [ ] Vérifier que l'erreur de doublon s'affiche correctement

### Test 5: Connexion
- [ ] Tester la connexion avec l'email créé
- [ ] Vérifier que la connexion fonctionne avec l'email

## 🚀 Backend configuré

- ✅ **Routes du backend configurées :**
  - POST /auth/register - Inscription utilisateur
  - POST /auth/login - Connexion utilisateur
  - GET /users - Récupérer tous les utilisateurs
  - GET /todos - Récupérer toutes les tâches
  - POST /todos - Créer une nouvelle tâche
  - GET /todos/:id - Récupérer une tâche spécifique
  - PUT /todos/:id - Mettre à jour une tâche
  - DELETE /todos/:id - Supprimer une tâche
  - GET /actions - Récupérer l'historique des actions
  - POST /todos/privilege - Donner des privilèges à un utilisateur

### Test 6: Vérification base de données
- [ ] Vérifier que les nouveaux utilisateurs sont ajoutés à la base de données
- [ ] Vérifier que les mots de passe sont hashés avec bcrypt
- [ ] Tester toutes les routes du backend
