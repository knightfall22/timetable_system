import React, { useState, useEffect } from 'react';
import ConfirmModal from './ConfirmModel'; // <-- 1. Import the new modal

const Lecturers = () => {
  const [lecturers, setLecturers] = useState([]);
  
  // State for the Add/Edit form modal
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', department: '' });

  // State for the Generic Delete Modal
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    lecturerId: null,
    lecturerName: ''
  });

  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const fetchLecturers = () => {
    fetch('/api/lecturers')
      .then((res) => res.json())
      .then((data) => setLecturers(data))
      .catch((err) => {
        console.error("Error fetching lecturers:", err);
        showToast("Failed to load lecturers", "error");
      });
  };

  useEffect(() => {
    fetchLecturers();
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 3000);
  };

  const openFormModal = (lecturer = null) => {
    if (lecturer) {
      setEditingId(lecturer.id);
      setFormData({ name: lecturer.name, department: lecturer.department });
    } else {
      setEditingId(null);
      setFormData({ name: '', department: '' });
    }
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setEditingId(null);
    setFormData({ name: '', department: '' });
  };

  // Triggered when the user clicks "Delete" on a card
  const confirmDelete = (lecturer) => {
    setDeleteModal({
      isOpen: true,
      lecturerId: lecturer.id,
      lecturerName: lecturer.name
    });
  };

  // Triggered when the user clicks "Cancel" inside the delete modal
  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, lecturerId: null, lecturerName: '' });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `/api/lecturers/${editingId}` : '/api/lecturers';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        fetchLecturers(); 
        closeFormModal();
        showToast(editingId ? "Lecturer updated successfully!" : "Lecturer added successfully!");
      } else {
        const errorData = await response.json();
        showToast(`Error: ${errorData.error}`, "error");
      }
    } catch (err) {
      console.error("Failed to save lecturer:", err);
      showToast("Network error. Failed to save.", "error");
    }
  };

  // Triggered when the user clicks "Delete" inside the confirm modal
  const executeDelete = async () => {
    const id = deleteModal.lecturerId;
    closeDeleteModal(); // Close modal immediately for snappy UI feel

    try {
      const response = await fetch(`/api/lecturers/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setLecturers(lecturers.filter(l => l.id !== id));
        showToast("Lecturer deleted successfully!");
      } else {
        const errorData = await response.json();
        showToast(`Error: ${errorData.error}`, "error");
      }
    } catch (err) {
      console.error("Failed to delete lecturer:", err);
      showToast("Network error. Failed to delete.", "error");
    }
  };

  return (
    <div className="relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 border-b-2 border-black pb-4 gap-4 sm:gap-0">
        <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight">Lecturers</h2>
        <button 
          onClick={() => openFormModal()}
          className="w-full sm:w-auto bg-black text-white px-4 py-2 font-bold uppercase hover:bg-gray-800 transition-colors cursor-pointer"
        >
          + Add Lecturer
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {lecturers.length === 0 ? (
          <p className="text-gray-500 italic font-mono">No lecturers found.</p>
        ) : null}
        
        {lecturers.map((lecturer) => (
          <div 
            key={lecturer.id} 
            className="p-6 border-2 border-black bg-white transition-all duration-300 ease-out hover:-translate-y-2 hover:-translate-x-2 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between"
          >
            <div className="mb-4">
              <span className="bg-black text-white text-xs font-bold px-2 py-1 uppercase tracking-wider">
                ID: {lecturer.id}
              </span>
            </div>
            
            <div className="space-y-1">
              <h3 className="text-xl font-bold uppercase leading-tight">{lecturer.name}</h3>
              <p className="text-gray-600 font-medium uppercase text-sm border-t border-gray-200 pt-2 mt-2">
                Dept: <span className="text-black">{lecturer.department}</span>
              </p>
            </div>
            
            <div className="mt-6 flex space-x-2 pt-4 border-t-2 border-black border-dashed">
              <button 
                onClick={() => openFormModal(lecturer)}
                className="text-xs font-bold uppercase border-2 border-black px-2 py-1 hover:bg-black hover:text-white transition-colors flex-1 cursor-pointer"
              >
                Edit
              </button>
              <button 
                // Changed this from handleDelete(lecturer.id) to confirmDelete(lecturer)
                onClick={() => confirmDelete(lecturer)}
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
              {editingId ? 'Edit Lecturer' : 'Add New Lecturer'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold uppercase mb-1">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full border-2 border-black p-2 font-mono focus:outline-none focus:ring-2 focus:ring-black"
                  placeholder="e.g. Dr. Alan Turing"
                />
              </div>
              
              <div>
                <label className="block text-sm font-bold uppercase mb-1">Department</label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  required
                  className="w-full border-2 border-black p-2 font-mono focus:outline-none focus:ring-2 focus:ring-black"
                  placeholder="e.g. Computer Science"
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
        title="Delete Lecturer"
        message="Are you sure you want to delete this lecturer? They will be removed from all associated courses."
        itemName={deleteModal.lecturerName}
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

export default Lecturers;