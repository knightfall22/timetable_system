import React, { useState, useEffect } from 'react';
import ConfirmModal from './ConfirmModel';

const TimetableManager = ({ timetable, onBack }) => {
  const [entries, setEntries] = useState([]);
  const [courses, setCourses] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [timeslots, setTimeslots] = useState([]);

  const [formData, setFormData] = useState({ course_id: '', room_id: '', timeslot_id: '' });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, entryId: null });
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // --- Data Fetching ---
  const fetchAllData = async () => {
    try {
      const [entriesRes, coursesRes, timeslotsRes] = await Promise.all([
        fetch(`/api/timetables/${timetable.id}/entries`),
        fetch('/api/courses'),
        fetch('/api/timeslots')
      ]);

      setEntries(await entriesRes.json());
      setCourses(await coursesRes.json());
      setTimeslots(await timeslotsRes.json());
    } catch (err) {
      console.error("Error fetching data:", err);
      showToast("Failed to load schedule data", "error");
    }
  };

  useEffect(() => {
    if (timetable) fetchAllData();
  }, [timetable]);

  // --- Handlers ---
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 3500);
  };

const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === 'course_id') {
      // Find the specific course object from the courses array
      const selectedCourse = courses.find(c => c.id === parseInt(value));
      
      setFormData(prev => ({ 
        ...prev, 
        course_id: value,
        // Automatically set the room_id based on the selected course
        room_id: selectedCourse && selectedCourse.room_id ? selectedCourse.room_id : '' 
      }));
    } else {
      // Handle all other inputs normally (like timeslot_id)
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // The core Clash Detection & Scheduling Logic
  const handleSchedule = async (e) => {
    e.preventDefault();
    
    const payload = {
      course_id: parseInt(formData.course_id),
      room_id: parseInt(formData.room_id),
      timeslot_id: parseInt(formData.timeslot_id)
    };

    try {
      const response = await fetch(`/api/timetables/${timetable.id}/entries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        fetchAllData(); // Refresh schedule
        setFormData({ course_id: '', room_id: '', timeslot_id: '' }); // Reset form
        showToast("Class scheduled successfully!");
      } else {
        const errorData = await response.json();
        // If it's a 409 Conflict, it's a clash. Show it clearly!
        showToast(`CLASH: ${errorData.error}`, "error");
      }
    } catch (err) {
      showToast("Network error. Failed to schedule.", "error");
    }
  };

const executeDelete = async () => {
    try {
      const response = await fetch(`/api/timetables/${timetable.id}/entries/${deleteModal.entryId}`, { 
        method: 'DELETE' 
      });
      
      if (response.ok) {
        // Force a fresh pull from the database so the list is always 100% accurate
        fetchAllData(); 
        
        showToast("Entry removed from schedule!");
        setDeleteModal({ isOpen: false, entryId: null });
      } else {
        const errorData = await response.json();
        showToast(`Error: ${errorData.error}`, "error");
      }
    } catch (err) {
      showToast("Failed to remove entry", "error");
    }
  };

  if (!timetable) return null;

  return (
    <div className="relative flex flex-col h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 border-b-2 border-black pb-4 gap-4 sm:gap-0">
        <div>
          <button onClick={onBack} className="text-sm font-bold uppercase text-gray-500 hover:text-black mb-2 flex items-center cursor-pointer">
            ← Back to Timetables
          </button>
          <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight leading-none">
            {timetable.name}
          </h2>
        </div>
        <div className="bg-black text-white px-3 py-1 text-xs font-bold uppercase tracking-widest">
          ID: {timetable.id}
        </div>
      </div>

      {/* Main Layout: Split Form and Grid */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        
        {/* LEFT PANEL: Schedule Form */}
        <div className="w-full lg:w-1/3 bg-gray-50 border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] sticky top-0">
          <h3 className="text-xl font-bold uppercase border-b-2 border-black pb-2 mb-6">Schedule Class</h3>
          
          <form onSubmit={handleSchedule} className="space-y-5">
            <div>
              <label className="block text-sm font-bold uppercase mb-1">Select Course</label>
              <select name="course_id" value={formData.course_id} onChange={handleInputChange} required className="w-full border-2 border-black p-2 font-mono bg-white cursor-pointer">
                <option value="" disabled>-- Select Course --</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.name} (Lvl {c.level})</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold uppercase mb-1">Select Timeslot</label>
              <select name="timeslot_id" value={formData.timeslot_id} onChange={handleInputChange} required className="w-full border-2 border-black p-2 font-mono bg-white cursor-pointer">
                <option value="" disabled>-- Select Timeslot --</option>
                {timeslots.map(t => <option key={t.id} value={t.id}>{t.day}: {t.start_time}-{t.end_time}</option>)}
              </select>
            </div>

            <button type="submit" className="w-full bg-black text-white px-4 py-3 font-bold uppercase hover:bg-gray-800 transition-colors shadow-[4px_4px_0px_0px_rgba(150,150,150,1)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] cursor-pointer mt-4">
              Add to Schedule
            </button>
          </form>
        </div>

        {/* RIGHT PANEL: Scheduled Entries Grid */}
        <div className="w-full lg:w-2/3">
          <h3 className="text-xl font-bold uppercase border-b-2 border-black pb-2 mb-6">Active Schedule</h3>
          
          {entries.length === 0 ? (
             <div className="border-2 border-dashed border-gray-400 p-10 text-center">
               <p className="text-gray-500 italic font-mono">No classes scheduled yet. Add one from the panel.</p>
             </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {entries.map((entry) => (
                <div key={entry.entry_id} className="p-4 border-2 border-black bg-white transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between">
                  
                  <div className="flex justify-between items-start border-b border-gray-200 pb-2 mb-2">
                    <h4 className="font-black uppercase text-lg leading-tight w-3/4">{entry.course_name}</h4>
                    <button 
                      onClick={() => setDeleteModal({ isOpen: true, entryId: entry.entry_id })}
                      className="text-red-600 hover:bg-red-600 hover:text-white px-2 py-1 border border-transparent hover:border-black font-bold text-xs uppercase transition-colors cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="space-y-1 font-mono text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Lecturer:</span>
                      <span className="font-bold text-black truncate ml-2">{entry.lecturer_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Room:</span>
                      <span className="font-bold text-black truncate ml-2">{entry.room_name}</span>
                    </div>
                  </div>

                  <div className="mt-4 bg-gray-100 border border-black p-2 flex justify-between items-center font-mono text-sm font-bold">
                    <span>{entry.day}</span>
                    <span>{entry.start_time} → {entry.end_time}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal isOpen={deleteModal.isOpen} onClose={() => setDeleteModal({ isOpen: false, entryId: null })} onConfirm={executeDelete} title="Remove Class" message="Remove this class from the schedule?" itemName="Selected Schedule Entry" />

      <div className={`fixed bottom-8 right-8 z-[70] p-4 border-4 border-black font-bold uppercase transition-all ${toast.show ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0 pointer-events-none'} ${toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-green-400 text-black'}`}>
        {toast.message}
      </div>
    </div>
  );
};

export default TimetableManager;