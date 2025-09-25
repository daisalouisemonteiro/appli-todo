# TODO - Amélioration du système d'inscription

## ✅ Terminé

### Backend (server.cjs)
- [x] Ajout de bcrypt pour le hachage des mots de passe
- [x] Amélioration de la validation des champs avec messages d'erreur détaillés
- [x] Ajout de logs console détaillés pour le debugging
- [x] Mise à jour de l'endpoint `/auth/register` avec gestion d'erreurs structurée
- [x] Mise à jour de l'endpoint `/auth/login` pour fonctionner avec les mots de passe hachés
- [x] Normalisation des logins en minuscules
- [x] Trim des espaces pour nom et login

### Frontend (SignupForm.jsx)
- [x] Ajout de validation côté client
- [x] Amélioration de la gestion des erreurs avec affichage détaillé
- [x] Ajout de logs console pour le debugging
- [x] Trim des données avant envoi

### AuthContext (AuthContext.jsx)
- [x] Amélioration de la gestion d'erreurs avec structure détaillée
- [x] Ajout de logs console complets pour inscription et connexion
- [x] Masquage des mots de passe dans les logs
- [x] Gestion d'erreurs plus robuste

## 🧪 Tests à effectuer

### Tests d'inscription
- [ ] Test inscription avec données valides
- [ ] Test inscription avec nom trop court (< 2 caractères)
- [ ] Test inscription avec login trop court (< 3 caractères)
- [ ] Test inscription avec mot de passe trop court (< 6 caractères)
- [ ] Test inscription avec login existant (duplication)
- [ ] Test inscription avec caractères invalides dans le login
- [ ] Test inscription avec champs vides
- [ ] Test inscription avec espaces uniquement

### Tests de connexion
- [ ] Test connexion avec identifiants valides
- [ ] Test connexion avec login inexistant
- [ ] Test connexion avec mot de passe incorrect
- [ ] Test connexion avec ancien utilisateur (mot de passe non haché)

### Tests de sécurité
- [ ] Vérifier que les mots de passe sont hachés dans la base de données
- [ ] Vérifier que les logs ne contiennent pas de mots de passe en clair
- [ ] Vérifier la résistance aux injections

### Tests d'interface utilisateur
- [ ] Vérifier l'affichage des messages d'erreur détaillés
- [ ] Vérifier que les toasts s'affichent correctement
- [ ] Vérifier la redirection automatique après inscription

## 🚀 Commandes de test

```bash
# Démarrer le serveur
npm run server

# Démarrer le frontend (dans un autre terminal)
npm run dev
```

## 📋 Scénarios de test détaillés

### Scénario 1: Inscription réussie
1. Remplir le formulaire avec des données valides
2. Vérifier les logs console backend et frontend
3. Vérifier que l'utilisateur est créé dans db.json avec mot de passe haché
4. Vérifier la connexion automatique

### Scénario 2: Erreur de validation
1. Tester chaque type d'erreur de validation
2. Vérifier que les messages d'erreur appropriés s'affichent
3. Vérifier les logs d'erreur détaillés

### Scénario 3: Duplication de login
1. Créer un utilisateur avec un login
2. Essayer de créer un autre utilisateur avec le même login
3. Vérifier le message d'erreur et les logs

## 🔍 Points à vérifier

- [ ] Les mots de passe sont hachés avec bcrypt (salt rounds: 10)
- [ ] Les logs ne contiennent pas de mots de passe en clair
- [ ] Les erreurs sont structurées avec tableau d'erreurs
- [ ] La validation côté client correspond à la validation côté serveur
- [ ] Les utilisateurs existants peuvent encore se connecter
- [ ] Les nouveaux utilisateurs sont automatiquement connectés après inscription
