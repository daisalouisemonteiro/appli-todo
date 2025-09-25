import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Label } from '../ui/label';
import { useToast } from '../../hooks/use-toast';

const SignupForm = ({ onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    login: '',
    password: '',
    confirmPassword: '',
    name: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  
  const { register } = useAuth();
  const { toast } = useToast();

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation côté client
    const clientErrors = [];

    if (formData.password !== formData.confirmPassword) {
      clientErrors.push("Les mots de passe ne correspondent pas");
    }

    if (formData.name.trim().length < 2) {
      clientErrors.push("Le nom doit contenir au moins 2 caractères");
    }

    if (formData.login.trim().length < 5) {
      clientErrors.push("L'email doit contenir au moins 5 caractères");
    }

    // Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.login.trim())) {
      clientErrors.push("Veuillez entrer une adresse email valide");
    }

    if (formData.password.length < 6) {
      clientErrors.push("Le mot de passe doit contenir au moins 6 caractères");
    }

    if (clientErrors.length > 0) {
      toast({
        title: "Erreurs de validation",
        description: clientErrors.join(", "),
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      console.log('📝 Tentative d\'inscription:', {
        login: formData.login,
        name: formData.name,
        timestamp: new Date().toISOString()
      });

      await register({
        login: formData.login.trim(),
        password: formData.password,
        nom: formData.name.trim()
      });

      console.log('✅ Inscription réussie côté frontend');

      toast({
        title: "Inscription réussie",
        description: "Votre compte a été créé. Connectez-vous pour continuer.",
      });

      // Rediriger vers la page de connexion après inscription
      if (onSwitchToLogin) onSwitchToLogin();
    } catch (error) {
      console.error('❌ Erreur d\'inscription côté frontend:', error);

      // Afficher les erreurs détaillées si disponibles
      const errorMessage = error.message || "Une erreur inattendue s'est produite";
      const errorDescription = error.errors ? error.errors.join(", ") : errorMessage;

      toast({
        title: "Erreur d'inscription",
        description: errorDescription,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Inscription</CardTitle>
        <CardDescription>
          Créez un nouveau compte pour gérer vos tâches
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom complet</Label>
            <Input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="login">Adresse email</Label>
            <Input
              id="login"
              name="login"
              type="email"
              value={formData.login}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe</Label>
            <Input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>
          
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Inscription..." : "S'inscrire"}
          </Button>
          
          <div className="text-center">
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="text-sm text-primary hover:underline"
            >
              Déjà un compte ? Se connecter
            </button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default SignupForm;