import React, { useState, useEffect } from 'react';
import ConfirmModal from './ConfirmModel';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  
  // Data for the dropdown menus in the form
  const [lecturers, setLecturers] = useState([]);
  const [rooms, setRooms] = useState([]);

  // Form Modal State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', level: '', lecturer_id: '', room_id: '' });

  // Delete Modal State
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, courseId: null, courseName: '' });

  // Toast State
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // --- Data Fetching ---
  const fetchAllData = async () => {
    try {
      const [coursesRes, lecturersRes, roomsRes] = await Promise.all([
        fetch('/api/courses'),
        fetch('/api/lecturers'),
        fetch('/api/rooms')
      ]);

      setCourses(await coursesRes.json());
      setLecturers(await lecturersRes.json());
      setRooms(await roomsRes.json());
    } catch (err) {
      console.error("Error fetching data:", err);
      showToast("Failed to load course data", "error");
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // --- Handlers ---
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 3000);
  };

  const openFormModal = (course = null) => {
    if (course) {
      setEditingId(course.id);
      setFormData({ 
        name: course.name, 
        level: course.level, 
        lecturer_id: course.lecturer_id || '', 
        room_id: course.room_id || '' 
      });
    } else {
      setEditingId(null);
      setFormData({ name: '', level: '', lecturer_id: '', room_id: '' });
    }
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setEditingId(null);
    setFormData({ name: '', level: '', lecturer_id: '', room_id: '' });
  };

  const confirmDelete = (course) => {
    setDeleteModal({ isOpen: true, courseId: course.id, courseName: course.name });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, courseId: null, courseName: '' });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Convert string IDs from the select dropdowns to integers for the backend
    const payload = {
      ...formData,
      lecturer_id: parseInt(formData.lecturer_id),
      room_id: parseInt(formData.room_id)
    };

    const method = editingId ? 'PATCH' : 'POST';
    const url = editingId ? `/api/courses/${editingId}` : '/api/courses';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        fetchAllData(); // Refresh the list
        closeFormModal();
        showToast(editingId ? "Course updated successfully!" : "Course added successfully!");
      } else {
        const errorData = await response.json();
        showToast(`Error: ${errorData.error}`, "error");
      }
    } catch (err) {
      console.error("Failed to save course:", err);
      showToast("Network error. Failed to save.", "error");
    }
  };

  const executeDelete = async () => {
    const id = deleteModal.courseId;
    closeDeleteModal();

    try {
      const response = await fetch(`/api/courses/${id}`, { method: 'DELETE' });

      if (response.ok) {
        setCourses(courses.filter(c => c.id !== id));
        showToast("Course deleted successfully!");
      } else {
        const errorData = await response.json();
        showToast(`Error: ${errorData.error}`, "error");
      }
    } catch (err) {
      console.error("Failed to delete course:", err);
      showToast("Network error. Failed to delete.", "error");
    }
  };

  return (
    <div className="relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 border-b-2 border-black pb-4 gap-4 sm:gap-0">
        <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight">Courses</h2>
        <button 
          onClick={() => openFormModal()}
          className="w-full sm:w-auto bg-black text-white px-4 py-2 font-bold uppercase hover:bg-gray-800 transition-colors cursor-pointer"
        >
          + Add Course
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.length === 0 ? (
          <p className="text-gray-500 italic font-mono">No courses found.</p>
        ) : null}
        
        {courses.map((course) => (
          <div 
            key={course.id} 
            className="p-6 border-2 border-black bg-white transition-all duration-300 ease-out hover:-translate-y-2 hover:-translate-x-2 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col h-full"
          >
            {/* Top Row: Badges */}
            <div className="flex justify-between items-start mb-4">
              <span className="bg-black text-white text-xs font-bold px-2 py-1 uppercase tracking-wider">
                ID: {course.id}
              </span>
            </div>
            
            {/* Main Content */}
            <div className="flex-grow space-y-4">
              <h3 className="text-xl font-bold uppercase leading-tight">{course.name}</h3>
              
              <div className="space-y-1 pt-2">
                <p className="text-sm font-medium uppercase flex justify-between border-b border-gray-200 pb-1">
                  <span className="text-gray-500">Lecturer:</span>
                  <span className="text-black text-right line-clamp-1 ml-4">
                    {course.lecturer_name || <span className="text-red-500 italic">Unassigned</span>}
                  </span>
                </p>
                <p className="text-sm font-medium uppercase flex justify-between pt-1 border-b border-gray-200 pb-1">
                  <span className="text-gray-500">Room:</span>
                  <span className="text-black text-right line-clamp-1 ml-4">
                    {course.room_name || <span className="text-red-500 italic">Unassigned</span>}
                  </span>
                </p>
                <p className="text-sm font-medium uppercase flex justify-between pt-1">
                  <span className="text-gray-500">Level:</span>
                  <span className="text-black text-right line-clamp-1 ml-4 border-2 border-black px-1 leading-none bg-gray-100">
                    LVL {course.level || <span className="text-red-500 italic">?</span>}
                  </span>
                </p>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="mt-6 flex space-x-2 pt-4 border-t-2 border-black border-dashed">
              <button 
                onClick={() => openFormModal(course)}
                className="text-xs font-bold uppercase border-2 border-black px-2 py-1 hover:bg-black hover:text-white transition-colors flex-1 cursor-pointer"
              >
                Edit
              </button>
              <button 
                onClick={() => confirmDelete(course)}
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
              {editingId ? 'Edit Course' : 'Add New Course'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold uppercase mb-1">Course Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full border-2 border-black p-2 font-mono focus:outline-none focus:ring-2 focus:ring-black"
                  placeholder="e.g. Data Structures"
                />
              </div>

              <div>
                <label className="block text-sm font-bold uppercase mb-1">Level</label>
                <input
                  type="text"
                  name="level"
                  value={formData.level}
                  onChange={handleInputChange}
                  required
                  className="w-full border-2 border-black p-2 font-mono focus:outline-none focus:ring-2 focus:ring-black"
                  placeholder="e.g. 100, 200, Masters"
                />
              </div>
              
              <div>
                <label className="block text-sm font-bold uppercase mb-1">Assign Lecturer</label>
                <select
                  name="lecturer_id"
                  value={formData.lecturer_id}
                  onChange={handleInputChange}
                  required
                  className="w-full border-2 border-black p-2 font-mono focus:outline-none focus:ring-2 focus:ring-black bg-white"
                >
                  <option value="" disabled>-- Select Lecturer --</option>
                  {lecturers.map(lecturer => (
                    <option key={lecturer.id} value={lecturer.id}>
                      {lecturer.name} ({lecturer.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold uppercase mb-1">Assign Room</label>
                <select
                  name="room_id"
                  value={formData.room_id}
                  onChange={handleInputChange}
                  required
                  className="w-full border-2 border-black p-2 font-mono focus:outline-none focus:ring-2 focus:ring-black bg-white"
                >
                  <option value="" disabled>-- Select Room --</option>
                  {rooms.map(room => (
                    <option key={room.id} value={room.id}>
                      {room.name} (Cap: {room.capacity})
                    </option>
                  ))}
                </select>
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
        title="Delete Course"
        message="Are you sure you want to delete this course? It will be removed from all timetables."
        itemName={deleteModal.courseName}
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

export default Courses;