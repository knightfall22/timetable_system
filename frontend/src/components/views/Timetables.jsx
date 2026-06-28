import React, { useState, useEffect } from 'react';
import ConfirmModal from './ConfirmModel';

const Timetables = ({onManage, onView}) => {
  const [timetables, setTimetables] = useState([]);
  
  // Modal State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: '' });
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const fetchTimetables = () => {
    fetch('/api/timetables')
      .then((res) => res.json())
      .then((data) => setTimetables(data))
      .catch((err) => {
        console.error("Error fetching timetables:", err);
        showToast("Failed to load timetables", "error");
      });
  };

  useEffect(() => { fetchTimetables(); }, []);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 3000);
  };

  const openFormModal = (tt = null) => {
    if (tt) {
      setEditingId(tt.id);
      setFormData({ name: tt.name, description: tt.description || '' });
    } else {
      setEditingId(null);
      setFormData({ name: '', description: '' });
    }
    setIsFormModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `/api/timetables/${editingId}` : '/api/timetables';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        fetchTimetables();
        setIsFormModalOpen(false);
        showToast(editingId ? "Timetable updated!" : "Timetable created!");
      } else {
        showToast("Error saving timetable", "error");
      }
    } catch (err) {
      showToast("Network error", "error");
    }
  };

  const executeDelete = async () => {
    try {
      const response = await fetch(`/api/timetables/${deleteModal.id}`, { method: 'DELETE' });
      if (response.ok) {
        setTimetables(timetables.filter(t => t.id !== deleteModal.id));
        showToast("Timetable deleted!");
        setDeleteModal({ isOpen: false, id: null, name: '' });
      }
    } catch (err) {
      showToast("Delete failed", "error");
    }
  };

  return (
    <div className="relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 border-b-2 border-black pb-4 gap-4 sm:gap-0">
        <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight">Timetables</h2>
        <button onClick={() => openFormModal()} className="w-full sm:w-auto bg-black text-white px-4 py-2 font-bold uppercase hover:bg-gray-800 transition-colors cursor-pointer">
          + Create Timetable
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {timetables.map((t) => (
          <div key={t.id} className="p-6 border-2 border-black bg-white transition-all duration-300 ease-out hover:-translate-y-2 hover:-translate-x-2 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col h-full">
            <span className="bg-black text-white text-xs font-bold px-2 py-1 uppercase tracking-wider mb-4 w-max">ID: {t.id}</span>
            <div className="flex-grow space-y-3 mb-6">
              <h3 className="text-2xl font-black uppercase leading-tight">{t.name}</h3>
              <p className="text-sm font-medium text-gray-600 line-clamp-3">{t.description || "No description provided."}</p>
            </div>
            
            <div className="mt-auto flex flex-col space-y-2 pt-4 border-t-2 border-black border-dashed">
              <div className="flex space-x-2">
                <button onClick={() => onManage(t)} className="flex-1 text-xs font-bold uppercase bg-black text-white border-2 border-black px-2 py-2 hover:bg-gray-800 transition-colors cursor-pointer">
                  Manage Grid
                </button>
                <button onClick={() => onView(t)} className="flex-1 text-xs font-bold uppercase bg-white text-black border-2 border-black px-2 py-2 hover:bg-gray-200 transition-colors cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                   View Full
                </button>
              </div>
              <div className="flex space-x-2 pt-2">
                <button onClick={() => openFormModal(t)} className="text-xs font-bold uppercase border-2 border-black px-2 py-1 hover:bg-black hover:text-white transition-colors flex-1 cursor-pointer">Edit</button>
                <button onClick={() => setDeleteModal({ isOpen: true, id: t.id, name: t.name })} className="text-xs font-bold uppercase border-2 border-black px-2 py-1 hover:bg-red-600 hover:text-white transition-colors flex-1 cursor-pointer">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* --- FORM MODAL --- */}
      {isFormModalOpen && (
        <div className="fixed inset-0 bg-white/30 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white border-4 border-black p-6 w-full max-w-sm shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h3 className="text-xl font-bold uppercase border-b-2 border-black pb-2 mb-4">{editingId ? 'Edit' : 'Create'} Timetable</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required className="w-full border-2 border-black p-2 font-mono" />
              <textarea placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border-2 border-black p-2 font-mono h-24" />
              <div className="flex gap-2">
                <button type="button" onClick={() => setIsFormModalOpen(false)} className="flex-1 border-2 border-black p-2 font-bold uppercase cursor-pointer">Cancel</button>
                <button type="submit" className="flex-1 bg-black text-white p-2 font-bold uppercase cursor-pointer">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal isOpen={deleteModal.isOpen} onClose={() => setDeleteModal({...deleteModal, isOpen: false})} onConfirm={executeDelete} title="Delete Timetable" message="Delete this timetable and all its entries?" itemName={deleteModal.name} />

      <div className={`fixed bottom-8 right-8 z-[70] p-4 border-4 border-black font-bold uppercase transition-all ${toast.show ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0 pointer-events-none'} ${toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-green-400 text-black'}`}>
        {toast.message}
      </div>
    </div>
  );
};

export default Timetables;