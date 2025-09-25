import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useToast } from '../hooks/use-toast';
import { Plus, Mic, Square, Upload, Pause, Play, Trash2, X } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const AddTaskForm = () => {
  const { addTask, updateTask } = useAuth();
  const location = useLocation();
  const { isEdit, task: taskToEdit } = location.state || {};
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [audio, setAudio] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [chunks, setChunks] = useState([]);
  const [tempAudioUrl, setTempAudioUrl] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { toast } = useToast();
  const navigate = useNavigate();
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (isEdit && taskToEdit) {
      setTitle(taskToEdit.title || '');
      setDescription(taskToEdit.description || '');
      setDateDebut(taskToEdit.dateDebut ? new Date(taskToEdit.dateDebut).toISOString().slice(0, 16) : '');
      setDateFin(taskToEdit.dateFin ? new Date(taskToEdit.dateFin).toISOString().slice(0, 16) : '');
      if (taskToEdit.image) {
        setImagePreview(`http://localhost:3000${taskToEdit.image}`);
      }
      if (taskToEdit.audio) {
        setAudioUrl(`http://localhost:3000${taskToEdit.audio}`);
      }
    }
  }, [isEdit, taskToEdit]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      setChunks([]);
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          setChunks(prev => [...prev, event.data]);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        setAudio(blob);
        setAudioUrl(URL.createObjectURL(blob));
        setChunks([]);
        setTempAudioUrl(null);
        setIsRecording(false);
        setIsPaused(false);
        setRecordingTime(0);
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          stopRecording();
        }
      }, 30000);
    } catch (error) {
      console.error('Erreur lors de l\'accès au microphone:', error);
      let message = "Impossible d'accéder au microphone.";
      if (error.name === 'NotAllowedError') {
        message = "Permission refusée. Allez dans les paramètres de votre navigateur (icône cadenas dans la barre d'adresse) et autorisez l'accès au microphone pour ce site.";
      } else if (error.name === 'NotFoundError') {
        message = "Aucun microphone détecté sur cet appareil.";
      }
      toast({
        title: "Erreur d'enregistrement",
        description: message,
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && (mediaRecorderRef.current.state === 'recording' || mediaRecorderRef.current.state === 'paused')) {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      const tempBlob = new Blob(chunks, { type: 'audio/wav' });
      setTempAudioUrl(URL.createObjectURL(tempBlob));
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      if (tempAudioUrl) {
        URL.revokeObjectURL(tempAudioUrl);
        setTempAudioUrl(null);
      }
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    }
  };

  const playAudio = (url = audioUrl) => {
    if (url) {
      const audioElement = new Audio(url);
      audioElement.play();
    }
  };

  const deleteAudio = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudio(null);
    setAudioUrl(null);
  };

  const deletePausedAudio = () => {
    if (tempAudioUrl) {
      URL.revokeObjectURL(tempAudioUrl);
      setTempAudioUrl(null);
    }
    setChunks([]);
    setIsPaused(false);
    setRecordingTime(0);
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size > 5 * 1024 * 1024) {
      toast({
        title: "Erreur",
        description: "L'image ne doit pas dépasser 5MB.",
        variant: "destructive",
      });
      return;
    }
    setImage(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    } else {
      setImagePreview(null);
    }
  };

  const deleteImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImage(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    const newErrors = {};

    if (!title.trim()) {
      newErrors.title = "Le titre de la tâche est requis.";
    }

    if (!description.trim()) {
      newErrors.description = "La description de la tâche est requise.";
    }

    if (!dateDebut) {
      newErrors.dateDebut = "La date de début est requise.";
    }

    if (!dateFin) {
      newErrors.dateFin = "La date de fin est requise.";
    }

    const now = new Date();
    const startDate = dateDebut ? new Date(dateDebut) : null;
    const endDate = dateFin ? new Date(dateFin) : null;

    if (startDate && startDate < now) {
      newErrors.dates = `La date de début doit être égale ou supérieure à ${now.toLocaleString('fr-FR')}.`;
    }

    if (startDate && endDate && startDate >= endDate) {
      newErrors.dates = "La date de début doit précéder la date de fin.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit && taskToEdit) {
        const formData = new FormData();
        formData.append('nom', title.trim());
        formData.append('title', title.trim());
        formData.append('description', description.trim());
        formData.append('statut', taskToEdit.statut);
        formData.append('dateDebut', dateDebut);
        formData.append('dateFin', dateFin);
        if (image) {
          formData.append('image', image);
        }
        await updateTask(taskToEdit.id, formData);
        toast({
          title: "Tâche modifiée",
          description: "La tâche a été modifiée avec succès.",
        });
      } else {
        await addTask({
          title: title.trim(),
          description: description.trim(),
          image,
          audio,
          dateDebut,
          dateFin,
        });
        toast({
          title: "Tâche ajoutée",
          description: "La tâche a été ajoutée avec succès.",
        });
      }

      // Réinitialiser le formulaire
      setTitle('');
      setDescription('');
      if (image) {
        URL.revokeObjectURL(URL.createObjectURL(image));
      }
      setImage(null);
      setAudio(null);
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      setAudioUrl(null);
      if (tempAudioUrl) {
        URL.revokeObjectURL(tempAudioUrl);
      }
      setTempAudioUrl(null);
      setChunks([]);
      setIsRecording(false);
      setIsPaused(false);
      setRecordingTime(0);

      // Rediriger vers le dashboard après ajout/modification
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);
    } catch (error) {
      setErrors({ submit: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex gap-4">
      {Object.keys(errors).length > 0 && (
        <div className="w-64 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <h3 className="font-bold">Erreurs de validation</h3>
          <ul className="mt-2 list-disc list-inside">
            {Object.values(errors).map((error, idx) => (
              <li key={idx}>{error}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex-1">
        <Card className="w-full max-w-7xl mx-auto -mt-8">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              {isEdit ? `Modifier la tâche : ${taskToEdit?.title || ''}` : 'Ajouter une nouvelle tâche'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              type="text"
              placeholder="Titre de la tâche"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <Textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              rows={3}
            />
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de début
              </label>
              <Input
                type="datetime-local"
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
                disabled={isSubmitting}
                className="h-12 text-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de fin
              </label>
              <Input
                type="datetime-local"
                value={dateFin}
                onChange={(e) => setDateFin(e.target.value)}
                disabled={isSubmitting}
                className="h-12 text-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Image (max 5MB)
            </label>
            <div className="flex items-center space-x-2">
              <Input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                disabled={isSubmitting}
                className="flex-1"
              />
              <Upload className="w-5 h-5 text-gray-500" />
            </div>
            <div className="mt-2 border border-gray-300 rounded-lg p-2 relative">
              <p className="text-sm text-gray-600 mb-2">Aperçu de l'image:</p>
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Aperçu"
                    className="w-full h-auto max-h-64 object-contain rounded"
                  />
                  <Button
                    type="button"
                    onClick={deleteImage}
                    className="absolute top-2 right-2 text-red-600 hover:text-red-800 p-1"
                    size="sm"
                    variant="ghost"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="w-full h-32 bg-gray-200 rounded flex items-center justify-center text-gray-500">
                  Aucune image sélectionnée
                </div>
              )}
            </div>
          </div>

          {!isEdit && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Audio (max 30s)
              </label>
              <div className="flex items-center space-x-2">
                {isRecording && (
                  <span className="text-lg font-mono text-red-600">
                    {Math.floor(recordingTime / 60)}:{(recordingTime % 60).toString().padStart(2, '0')}
                  </span>
                )}
                {isRecording ? (
                  <>
                    <Button
                      type="button"
                      onClick={stopRecording}
                      className="bg-red-600 hover:bg-red-700 text-white"
                      disabled={isSubmitting}
                    >
                      <Square className="w-4 h-4 mr-2" />
                      Terminer
                    </Button>
                    {isPaused ? (
                      <Button
                        type="button"
                        onClick={resumeRecording}
                        className="bg-blue-900 hover:bg-blue-700 text-white ml-auto"
                        disabled={isSubmitting}
                      >
                        <Play className="w-4 h-4" />
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        onClick={pauseRecording}
                        className="bg-yellow-600 hover:bg-yellow-800 text-white ml-auto border border-yellow-700"
                        disabled={isSubmitting}
                      >
                        <Pause className="w-4 h-4" />
                      </Button>
                    )}
                  </>
                ) : audio ? null : (
                  <Button
                    type="button"
                    onClick={startRecording}
                    className="bg-green-600 hover:bg-green-700 text-white"
                    disabled={isSubmitting}
                  >
                    <Mic className="w-4 h-4 mr-2" />
                    Enregistrer
                  </Button>
                )}
              </div>
              {audio && (
                <div className="flex items-center justify-between mt-1">
                  <p className="text-sm text-green-600">Audio enregistré</p>
                  <div className="flex items-center gap-0">
                    <Button onClick={playAudio} size="sm" variant="ghost" type="button">
                      <Mic className="w-4 h-4" />
                    </Button>
                    <Button onClick={deleteAudio} size="sm" variant="ghost" type="button">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
              {isPaused && tempAudioUrl && (
                <div className="flex items-center justify-between mt-1">
                  <p className="text-sm text-yellow-600">Reprendre l'audio</p>
                  <div className="flex items-center gap-0">
                    <Button onClick={() => playAudio(tempAudioUrl)} size="sm" variant="ghost" type="button">
                      <Mic className="w-4 h-4" />
                    </Button>
                    <Button onClick={deletePausedAudio} size="sm" variant="ghost" type="button">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
          {isEdit && taskToEdit?.audio && (
            <div>
              <p className="text-sm text-green-600">Audio enregistré</p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full bg-blue-900 hover:bg-blue-800 text-white font-semibold"
            disabled={isSubmitting}
          >
            {isSubmitting ? (isEdit ? 'Modification en cours...' : 'Ajout en cours...') : (isEdit ? 'Modifier la tâche' : 'Ajouter la tâche')}
          </Button>
        </form>
      </CardContent>
    </Card>
  </div>
</div>
);
};

export default AddTaskForm;
