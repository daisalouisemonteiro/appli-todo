import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AddTaskForm from '../components/AddTaskForm';


const FormTask = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="w-full max-w-lg p-6 bg-white rounded-lg shadow-lg relative">
        <button
          onClick={() => navigate('/dashboard')}
          className="fixed left-4 top-4 flex items-center text-black hover:text-gray-700 focus:outline-none z-50"
          title="Retour au dashboard"
        >
          <ArrowLeft className="w-7 h-7 mr-1" />
          <span className="sr-only">Retour</span>
        </button>
        <AddTaskForm />
      </div>
    </div>
  );
};

export default FormTask;
