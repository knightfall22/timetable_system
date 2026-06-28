import React, { useState, useEffect } from 'react';
import ConfirmModal from './ConfirmModel';

const Timeslots = () => {
  const [timeslots, setTimeslots] = useState([]);
  
  // Form Modal State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ day: '', start_time: '', end_time: '' });

  // Delete Modal State
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, slotId: null, slotDisplay: '' });

  // Toast State
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // --- Data Fetching ---
  const fetchTimeslots = () => {
    fetch('/api/timeslots')
      .then((res) => res.json())
      .then((data) => setTimeslots(data))
      .catch((err) => {
        console.error("Error fetching timeslots:", err);
        showToast("Failed to load timeslots", "error");
      });
  };

  useEffect(() => {
    fetchTimeslots();
  }, []);

  // --- Handlers ---
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 3000);
  };

  const openFormModal = (slot = null) => {
    if (slot) {
      setEditingId(slot.id);
      setFormData({ day: slot.day, start_time: slot.start_time, end_time: slot.end_time });
    } else {
      setEditingId(null);
      setFormData({ day: '', start_time: '', end_time: '' });
    }
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setEditingId(null);
    setFormData({ day: '', start_time: '', end_time: '' });
  };

  const confirmDelete = (slot) => {
    setDeleteModal({ isOpen: true, slotId: slot.id, slotDisplay: `${slot.day} (${slot.start_time}-${slot.end_time})` });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, slotId: null, slotDisplay: '' });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Since Timeslots only support POST and DELETE in the current API, 
    // we limit this to Create. If you add PATCH support later, just add it here.
    try {
      const response = await fetch('/api/timeslots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        fetchTimeslots();
        closeFormModal();
        showToast("Timeslot added successfully!");
      } else {
        const errorData = await response.json();
        showToast(`Error: ${errorData.error}`, "error");
      }
    } catch (err) {
      console.error("Failed to save timeslot:", err);
      showToast("Network error. Failed to save.", "error");
    }
  };

  const executeDelete = async () => {
    const id = deleteModal.slotId;
    closeDeleteModal();

    try {
      const response = await fetch(`/api/timeslots/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setTimeslots(timeslots.filter(s => s.id !== id));
        showToast("Timeslot deleted successfully!");
      } else {
        const errorData = await response.json();
        showToast(`Error: ${errorData.error}`, "error");
      }
    } catch (err) {
      console.error("Failed to delete timeslot:", err);
      showToast("Network error. Failed to delete.", "error");
    }
  };

  return (
    <div className="relative">
      {/* Responsive Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 border-b-2 border-black pb-4 gap-4 sm:gap-0">
        <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight">Timeslots</h2>
        <button 
          onClick={() => openFormModal()}
          className="w-full sm:w-auto bg-black text-white px-4 py-2 font-bold uppercase hover:bg-gray-800 transition-colors cursor-pointer"
        >
          + Add Timeslot
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {timeslots.length === 0 ? (
          <p className="text-gray-500 italic font-mono col-span-full">No timeslots found.</p>
        ) : null}
        
        {timeslots.map((slot) => (
          <div 
            key={slot.id} 
            className="p-6 border-2 border-black bg-white transition-all duration-300 ease-out hover:-translate-y-2 hover:-translate-x-2 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between h-full"
          >
            <div className="flex justify-between items-start mb-4">
              <span className="bg-black text-white text-xs font-bold px-2 py-1 uppercase tracking-wider">ID: {slot.id}</span>
            </div>
            
            <div className="flex-grow space-y-3">
              <h3 className="text-2xl font-black uppercase tracking-tight border-b-2 border-black pb-2 inline-block">
                {slot.day}
              </h3>
              
              <div className="flex items-center space-x-3 pt-2 font-mono">
                <span className="text-xl font-bold bg-gray-100 px-2 py-1 border border-black">{slot.start_time}</span>
                <span className="font-bold text-gray-500 text-xl">→</span>
                <span className="text-xl font-bold bg-black text-white px-2 py-1 border border-black">{slot.end_time}</span>
              </div>
            </div>
            
            <div className="mt-6 flex space-x-2 pt-4 border-t-2 border-black border-dashed">
              <button onClick={() => confirmDelete(slot)} className="text-xs font-bold uppercase border-2 border-black px-2 py-1 hover:bg-red-600 hover:text-white transition-colors flex-1 cursor-pointer">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* --- FORM MODAL --- */}
      {isFormModalOpen && (
        <div className="fixed inset-0 bg-white/30 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white border-4 border-black p-6 w-full max-w-sm shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h3 className="text-2xl font-bold uppercase border-b-2 border-black pb-2 mb-6">Add Timeslot</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold uppercase mb-1">Day</label>
                <input type="text" name="day" value={formData.day} onChange={handleInputChange} required className="w-full border-2 border-black p-2 font-mono" placeholder="e.g. Monday" />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold uppercase mb-1">Start</label>
                  <input type="text" name="start_time" value={formData.start_time} onChange={handleInputChange} required className="w-full border-2 border-black p-2 font-mono" placeholder="09:00" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold uppercase mb-1">End</label>
                  <input type="text" name="end_time" value={formData.end_time} onChange={handleInputChange} required className="w-full border-2 border-black p-2 font-mono" placeholder="11:00" />
                </div>
              </div>
              <div className="flex space-x-4 pt-4 mt-6 border-t-2 border-black">
                <button type="button" onClick={closeFormModal} className="flex-1 border-2 border-black px-4 py-2 font-bold uppercase hover:bg-gray-200 cursor-pointer">Cancel</button>
                <button type="submit" className="flex-1 bg-black text-white px-4 py-2 font-bold uppercase cursor-pointer">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DELETE MODAL --- */}
      <ConfirmModal isOpen={deleteModal.isOpen} onClose={closeDeleteModal} onConfirm={executeDelete} title="Delete Timeslot" message="Delete this timeslot?" itemName={deleteModal.slotDisplay} />

      {/* --- TOAST --- */}
      <div className={`fixed bottom-8 right-8 z-[70] p-4 border-4 border-black font-bold uppercase transition-all duration-300 ${toast.show ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0 pointer-events-none'} ${toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-green-400 text-black'}`}>
        {toast.message}
      </div>
    </div>
  );
};

export default Timeslots;