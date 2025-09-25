const jsonServer = require('json-server');
const bcrypt = require('bcrypt');
const multer = require('multer');
const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

const upload = multer({ dest: 'public/uploads/' });

// Set default middlewares (logger, static, cors and no-cache)
server.use(middlewares);

// Add custom routes before JSON Server router
server.post('/auth/register', async (req, res) => {
  const { login, password, name } = req.body;

  console.log('🔄 Tentative d\'inscription reçue:', { login, name, timestamp: new Date().toISOString() });

  try {
    // Validation des champs requis
    const errors = [];

    if (!name || name.trim().length === 0) {
      errors.push('Le nom est requis');
    } else if (name.trim().length < 2) {
      errors.push('Le nom doit contenir au moins 2 caractères');
    }

    if (!login || login.trim().length === 0) {
      errors.push('L\'email est requis');
    } else if (login.trim().length < 5) {
      errors.push('L\'email doit contenir au moins 5 caractères');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(login.trim())) {
      errors.push('Veuillez entrer une adresse email valide');
    }

    if (!password || password.length === 0) {
      errors.push('Le mot de passe est requis');
    } else if (password.length < 6) {
      errors.push('Le mot de passe doit contenir au moins 6 caractères');
    }

    if (errors.length > 0) {
      console.error('❌ Erreurs de validation:', errors);
      return res.status(400).json({
        message: 'Erreurs de validation',
        errors: errors
      });
    }

    // Vérifier si l'utilisateur existe déjà
    const users = router.db.get('users').value();
    const existingUser = users.find(user => user.login.toLowerCase() === login.trim().toLowerCase());

    if (existingUser) {
      console.error('❌ Utilisateur déjà existant:', login);
      return res.status(400).json({
        message: 'Un utilisateur avec ce login existe déjà',
        errors: ['Ce login est déjà pris']
      });
    }

    // Générer le hash du mot de passe
    console.log('🔐 Hachage du mot de passe en cours...');
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    console.log('✅ Mot de passe haché avec succès');

    // Créer le nouvel utilisateur
    const newUser = {
      id: Date.now(), // Génération d'ID simple
      name: name.trim(),
      login: login.trim().toLowerCase(),
      password: hashedPassword
    };

    console.log('💾 Ajout de l\'utilisateur à la base de données...');

    // Ajouter l'utilisateur à la base de données
    router.db.get('users').push(newUser).write();

    console.log('✅ Utilisateur ajouté avec succès:', {
      id: newUser.id,
      name: newUser.name,
      login: newUser.login
    });

    // Générer un token simple
    const token = `token_${newUser.id}_${Date.now()}`;

    console.log('🎉 Inscription réussie pour:', login);

    res.status(201).json({
      message: 'Utilisateur créé avec succès',
      user: {
        id: newUser.id,
        name: newUser.name,
        login: newUser.login
      },
      token
    });

  } catch (error) {
    console.error('❌ Erreur serveur lors de l\'inscription:', error);
    res.status(500).json({
      message: 'Erreur interne du serveur',
      errors: ['Une erreur inattendue s\'est produite']
    });
  }
});

server.post('/auth/login', async (req, res) => {
  const { login, password } = req.body;

  console.log('🔑 Tentative de connexion reçue:', { login, timestamp: new Date().toISOString() });

  try {
    // Validation des champs requis
    if (!login || !password) {
      console.error('❌ Champs manquants pour la connexion:', { login: !!login, password: !!password });
      return res.status(400).json({
        message: 'Login et mot de passe requis',
        errors: ['Tous les champs sont requis']
      });
    }

    // Rechercher l'utilisateur
    const users = router.db.get('users').value();
    const user = users.find(u => u.login.toLowerCase() === login.toLowerCase());

    if (!user) {
      console.error('❌ Utilisateur non trouvé:', login);
      return res.status(401).json({
        message: 'Login ou mot de passe incorrect',
        errors: ['Ces identifiants ne correspondent à aucun compte']
      });
    }

    // Vérifier le mot de passe
    console.log('🔐 Vérification du mot de passe...');
    let isPasswordValid = false;

    // Essayer d'abord avec bcrypt (pour les nouveaux utilisateurs)
    try {
      isPasswordValid = await bcrypt.compare(password, user.password);
    } catch (error) {
      // Si bcrypt échoue, essayer en texte clair (pour les anciens utilisateurs)
      isPasswordValid = password === user.password;
      if (isPasswordValid) {
        console.log('⚠️ Mot de passe en texte clair détecté, migration recommandée');
      }
    }

    if (!isPasswordValid) {
      console.error('❌ Mot de passe incorrect pour:', login);
      return res.status(401).json({
        message: 'Login ou mot de passe incorrect',
        errors: ['Mot de passe incorrect']
      });
    }

    console.log('✅ Connexion réussie pour:', login);

    // Générer un token
    const token = `token_${user.id}_${Date.now()}`;

    res.json({
      message: 'Connexion réussie',
      user: {
        id: user.id,
        name: user.name,
        login: user.login
      },
      token
    });

  } catch (error) {
    console.error('❌ Erreur serveur lors de la connexion:', error);
    res.status(500).json({
      message: 'Erreur interne du serveur',
      errors: ['Une erreur inattendue s\'est produite']
    });
  }
});

// Custom route for creating todos with file uploads
server.post('/todos', upload.fields([{ name: 'audio', maxCount: 1 }, { name: 'image', maxCount: 1 }]), (req, res) => {
  try {
    const newTodo = {
      id: Date.now(),
      title: req.body.nom || req.body.title,
      description: req.body.description,
      statut: req.body.statut || 'en cours',
      user_id: parseInt(req.body.userId),
      dateDebut: req.body.dateDebut,
      dateFin: req.body.dateFin,
      audio: req.files.audio ? `/uploads/${req.files.audio[0].filename}` : null,
      image: req.files.image ? `/uploads/${req.files.image[0].filename}` : null,
      created_at: new Date().toISOString()
    };
    router.db.get('todos').push(newTodo).write();
    res.status(201).json(newTodo);
  } catch (error) {
    console.error('Error creating todo:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Use default router
server.use(router);

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 JSON Server is running on port ${PORT}`);
  console.log(`📊 Database file: db.json`);
  console.log(`🔗 API endpoints available at: http://localhost:${PORT}/api`);
  console.log(`🔐 Auth endpoints:`);
  console.log(`   POST http://localhost:${PORT}/auth/register`);
  console.log(`   POST http://localhost:${PORT}/auth/login`);
});
