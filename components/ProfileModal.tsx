
import React, { useState } from 'react';
import { User, updateUserProfile } from '../services/authService';

interface ProfileModalProps {
  user: User;
  onClose: () => void;
  onUpdate: (updatedUser: User) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ user, onClose, onUpdate }) => {
  const [newFullName, setNewFullName] = useState(user.fullName);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!newFullName.trim()) {
      setError('Name cannot be empty.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await updateUserProfile(user.identifier, newFullName.trim());
      if (result.success && result.user) {
        onUpdate(result.user);
        onClose();
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Update failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden border-t-8 border-saffron border-b-8 border-indiaGreen">
        <div className="p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white font-brand">Edit Profile</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
              <i className="fas fa-times"></i>
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-800 dark:text-white focus:ring-2 focus:ring-orange-100 dark:focus:ring-orange-900/30 focus:border-saffron outline-none transition-all"
                value={newFullName}
                onChange={(e) => setNewFullName(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                Mobile / Email
              </label>
              <input
                type="text"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                value={user.identifier}
                disabled
              />
              <p className="text-[10px] mt-1 text-gray-400 italic">Unique identifier cannot be changed.</p>
            </div>

            {error && (
              <p className="text-red-500 text-xs mt-1 animate-pulse">{error}</p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-4 rounded-2xl text-white font-bold transition-all flex items-center justify-center gap-2 ${
                isLoading 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-saffron hover:bg-darkSaffron'
              }`}
            >
              {isLoading ? <i className="fas fa-circle-notch fa-spin"></i> : 'Update Profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
