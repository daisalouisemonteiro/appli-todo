module.exports = (req, res, next) => {
  // Handle POST /auth/register
  if (req.method === 'POST' && req.path === '/auth/register') {
    const { login, password, name } = req.body;

    // Validate required fields
    if (!login || !password || !name) {
      return res.status(400).json({
        message: 'Tous les champs sont requis'
      });
    }

    // Get current users from the database
    const fs = require('fs');
    const db = JSON.parse(fs.readFileSync('db.json', 'utf8'));

    // Check if user already exists
    const existingUser = db.users.find(user => user.login === login);

    if (existingUser) {
      return res.status(400).json({
        message: 'Un utilisateur avec ce login existe déjà'
      });
    }

    // Create new user
    const newUser = {
      id: Date.now(),
      name,
      login,
      password
    };

    // Add user to database
    db.users.push(newUser);
    fs.writeFileSync('db.json', JSON.stringify(db, null, 2));

    // Return user data with token
    const token = `token_${newUser.id}_${Date.now()}`;

    return res.status(201).json({
      message: 'Utilisateur créé avec succès',
      user: {
        id: newUser.id,
        name: newUser.name,
        login: newUser.login
      },
      token
    });
  }

  // Handle POST /auth/login
  if (req.method === 'POST' && req.path === '/auth/login') {
    const { login, password } = req.body;

    // Validate required fields
    if (!login || !password) {
      return res.status(400).json({
        message: 'Login et mot de passe requis'
      });
    }

    // Get current users from the database
    const fs = require('fs');
    const db = JSON.parse(fs.readFileSync('db.json', 'utf8'));

    // Find user
    const user = db.users.find(u => u.login === login && u.password === password);

    if (!user) {
      return res.status(401).json({
        message: 'Login ou mot de passe incorrect'
      });
    }

    // Return user data with token
    const token = `token_${user.id}_${Date.now()}`;

    return res.json({
      message: 'Connexion réussie',
      user: {
        id: user.id,
        name: user.name,
        login: user.login
      },
      token
    });
  }

  next();
};
