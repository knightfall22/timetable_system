import React, { useState, useEffect } from 'react';
import ConfirmModal from './ConfirmModel'; // Ensure the path matches your project structure

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  
  // Form Modal State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', capacity: '' });

  // Delete Modal State
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, roomId: null, roomName: '' });

  // Toast State
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // --- Data Fetching ---
  const fetchRooms = () => {
    fetch('/api/rooms')
      .then((res) => res.json())
      .then((data) => setRooms(data))
      .catch((err) => {
        console.error("Error fetching rooms:", err);
        showToast("Failed to load rooms", "error");
      });
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // --- Handlers ---
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 3000);
  };

  const openFormModal = (room = null) => {
    if (room) {
      setEditingId(room.id);
      setFormData({ name: room.name, capacity: room.capacity });
    } else {
      setEditingId(null);
      setFormData({ name: '', capacity: '' });
    }
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setEditingId(null);
    setFormData({ name: '', capacity: '' });
  };

  const confirmDelete = (room) => {
    setDeleteModal({ isOpen: true, roomId: room.id, roomName: room.name });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, roomId: null, roomName: '' });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Ensure capacity is an integer
    const payload = {
      ...formData,
      capacity: parseInt(formData.capacity) || 0
    };

    const method = editingId ? 'PATCH' : 'POST';
    const url = editingId ? `/api/rooms/${editingId}` : '/api/rooms';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        fetchRooms(); // Refresh the list
        closeFormModal();
        showToast(editingId ? "Room updated successfully!" : "Room added successfully!");
      } else {
        const errorData = await response.json();
        showToast(`Error: ${errorData.error}`, "error");
      }
    } catch (err) {
      console.error("Failed to save room:", err);
      showToast("Network error. Failed to save.", "error");
    }
  };

  const executeDelete = async () => {
    const id = deleteModal.roomId;
    closeDeleteModal(); // Close modal immediately for snappy UI feel

    try {
      const response = await fetch(`/api/rooms/${id}`, { method: 'DELETE' });

      if (response.ok) {
        setRooms(rooms.filter(r => r.id !== id));
        showToast("Room deleted successfully!");
      } else {
        const errorData = await response.json();
        showToast(`Error: ${errorData.error}`, "error");
      }
    } catch (err) {
      console.error("Failed to delete room:", err);
      showToast("Network error. Failed to delete.", "error");
    }
  };

  return (
    <div className="relative">
      {/* Responsive Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 border-b-2 border-black pb-4 gap-4 sm:gap-0">
        <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight">Rooms</h2>
        <button 
          onClick={() => openFormModal()}
          className="w-full sm:w-auto bg-black text-white px-4 py-2 font-bold uppercase hover:bg-gray-800 transition-colors cursor-pointer"
        >
          + Add Room
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {rooms.length === 0 ? (
          <p className="text-gray-500 italic font-mono">No rooms found.</p>
        ) : null}
        
        {rooms.map((room) => (
          <div 
            key={room.id} 
            className="p-6 border-2 border-black bg-white transition-all duration-300 ease-out hover:-translate-y-2 hover:-translate-x-2 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between h-full"
          >
            {/* Top Row: Badges */}
            <div className="flex justify-between items-start mb-6">
              <span className="bg-black text-white text-xs font-bold px-2 py-1 uppercase tracking-wider">
                ID: {room.id}
              </span>
            </div>
            
            {/* Main Content */}
            <div className="flex-grow space-y-2">
              <h3 className="text-2xl font-black uppercase leading-tight tracking-tighter">
                {room.name}
              </h3>
              
              <div className="flex items-end space-x-2 pt-2">
                <span className="text-sm font-bold uppercase text-gray-500 pb-1">Capacity:</span>
                <span className="text-4xl font-black leading-none tracking-tighter">
                  {room.capacity}
                </span>
                <span className="text-sm font-bold uppercase text-gray-500 pb-1">Seats</span>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="mt-8 flex space-x-2 pt-4 border-t-2 border-black border-dashed">
              <button 
                onClick={() => openFormModal(room)}
                className="text-xs font-bold uppercase border-2 border-black px-2 py-1 hover:bg-black hover:text-white transition-colors flex-1 cursor-pointer"
              >
                Edit
              </button>
              <button 
                onClick={() => confirmDelete(room)}
                className="text-xs font-bold uppercase border-2 border-black px-2 py-1 hover:bg-red-600 hover:text-white transition-colors flex-1 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* --- FORM MODAL OVERLAY --- */}
      {isFormModalOpen && (
        <div className="fixed inset-0 bg-white/30 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white border-4 border-black p-6 w-full max-w-md shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all">
            <h3 className="text-2xl font-bold uppercase border-b-2 border-black pb-2 mb-6">
              {editingId ? 'Edit Room' : 'Add New Room'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold uppercase mb-1">Room Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full border-2 border-black p-2 font-mono focus:outline-none focus:ring-2 focus:ring-black"
                  placeholder="e.g. Room A1"
                />
              </div>

              <div>
                <label className="block text-sm font-bold uppercase mb-1">Capacity</label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleInputChange}
                  required
                  min="1"
                  className="w-full border-2 border-black p-2 font-mono focus:outline-none focus:ring-2 focus:ring-black"
                  placeholder="e.g. 100"
                />
              </div>

              <div className="flex space-x-4 pt-4 mt-6 border-t-2 border-black">
                <button 
                  type="button" 
                  onClick={closeFormModal}
                  className="flex-1 border-2 border-black px-4 py-2 font-bold uppercase hover:bg-gray-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-black text-white px-4 py-2 font-bold uppercase hover:bg-gray-800 transition-colors shadow-[4px_4px_0px_0px_rgba(150,150,150,1)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] cursor-pointer"
                >
                  {editingId ? 'Save' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- GENERIC DELETE CONFIRMATION MODAL --- */}
      <ConfirmModal 
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        onConfirm={executeDelete}
        title="Delete Room"
        message="Are you sure you want to delete this room? It will be removed from all associated courses and timetables."
        itemName={deleteModal.roomName}
      />

      {/* --- CUSTOM TOAST NOTIFICATION --- */}
      <div 
        className={`fixed bottom-8 right-8 z-[70] p-4 border-4 border-black font-bold uppercase tracking-wide flex items-center space-x-3 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all duration-300 ease-out transform ${
          toast.show 
            ? 'translate-y-0 opacity-100' 
            : 'translate-y-12 opacity-0 pointer-events-none'
        } ${toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-green-400 text-black'}`}
      >
        <span>{toast.message}</span>
        <button 
          onClick={() => setToast(prev => ({ ...prev, show: false }))}
          className="ml-4 border-l-2 border-black pl-3 hover:opacity-70 cursor-pointer"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default Rooms;