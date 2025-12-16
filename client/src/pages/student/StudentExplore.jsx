// src/pages/student/StudentExplore.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import StudentNavbar from '../../components/student/StudentNavbar';
import '../../assets/styles/student.css';
import { FaSearch, FaUserPlus, FaClock, FaCheck, FaUserTie } from 'react-icons/fa';

const supabaseUrl = "https://vaemmimesqsgzpnwdhkl.supabase.co"; 
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhZW1taW1lc3FzZ3pwbndkaGtsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU3MTQwNTcsImV4cCI6MjA4MTI5MDA1N30.5mtjEP40jtJKU_gHvjTgnUhOnnrzV90HuappJ6cXa-o";
const supabase = createClient(supabaseUrl, supabaseKey);

const StudentExplore = () => {
  const [loading, setLoading] = useState(true);
  const [alumniList, setAlumniList] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  // --- 1. FETCH REAL DATA ---
  useEffect(() => {
    const fetchExploreData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        try {
            const res = await fetch(`http://127.0.0.1:5000/api/explore/${user.id}`);
            if (res.ok) {
                const data = await res.json();
                setAlumniList(data);
            }
        } catch (error) {
            console.error("Error fetching explore list:", error);
        }
      }
      setLoading(false);
    };
    fetchExploreData();
  }, []);

  // --- 2. HANDLE CONNECT REQUEST ---
  const handleConnect = async (receiverId) => {
      const { data: { user } } = await supabase.auth.getUser();
      if(!user) return;

      try {
          // Update UI immediately (Optimistic Update)
          setAlumniList(prev => prev.map(alumni => 
              alumni.id === receiverId ? { ...alumni, connection_status: 'Pending' } : alumni
          ));

          const res = await fetch(`http://127.0.0.1:5000/api/connect`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sender_id: user.id, receiver_id: receiverId })
          });

          if (!res.ok) {
              alert("Failed to send request.");
              // Revert UI if failed
              setAlumniList(prev => prev.map(alumni => 
                  alumni.id === receiverId ? { ...alumni, connection_status: null } : alumni
              ));
          }
      } catch (e) {
          console.error("Connect error:", e);
      }
  };

  // --- 3. SEARCH FILTER ---
  const filteredAlumni = alumniList.filter(alumni => {
      const name = alumni.full_name?.toLowerCase() || "";
      const company = alumni.bio?.toLowerCase() || ""; // Assuming bio contains company/role info
      const search = searchTerm.toLowerCase();
      return name.includes(search) || company.includes(search);
  });

  // --- 4. RENDER BUTTON BASED ON STATUS ---
  const renderActionButton = (alumni) => {
      if (alumni.connection_status === 'Accepted') {
          return <button className="connect-btn accepted" disabled><FaCheck /> Connected</button>;
      } else if (alumni.connection_status === 'Pending') {
          return <button className="connect-btn pending" disabled><FaClock /> Pending</button>;
      } else {
          return (
              <button className="connect-btn" onClick={() => handleConnect(alumni.id)}>
                  <FaUserPlus /> Connect
              </button>
          );
      }
  };

  if (loading) return <div className="loading-screen">Loading Directory...</div>;

  return (
    <div className="student-portal-bg">
      <StudentNavbar />
      
      <div className="explore-container">
        
        {/* Header & Search */}
        <header className="explore-header">
           <div>
             <h1>Alumni Directory</h1>
             <p>Connect with seniors and explore their journeys.</p>
           </div>
           <div className="student-search-bar">
             <FaSearch className="search-icon" />
             <input 
                type="text" 
                placeholder="Search by name, company, or role..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
             />
           </div>
        </header>

        {/* Alumni Grid */}
        <div className="alumni-grid">
           {filteredAlumni.length > 0 ? (
               filteredAlumni.map(alumni => (
                 <div key={alumni.id} className="alumni-card">
                   <div className="alumni-img-wrapper">
                     <img 
                        src={alumni.avatar_url || `https://ui-avatars.com/api/?name=${alumni.full_name}&background=random`} 
                        alt={alumni.full_name} 
                     />
                   </div>
                   <div className="alumni-info">
                     <h3>{alumni.full_name}</h3>
                     <p className="alumni-role">{alumni.bio ? (alumni.bio.length > 50 ? alumni.bio.substring(0,50)+"..." : alumni.bio) : "Student / Alumni"}</p>
                     <p className="alumni-batch">{alumni.location || "RGUKT"}</p>
                     
                     <div className="card-actions">
                        {renderActionButton(alumni)}
                        {/* We keep the Read More link if you build a details page later */}
                        {/* <Link to={`/student/explore/${alumni.id}`} className="alumni-read-more">Read more &gt;</Link> */}
                     </div>
                   </div>
                 </div>
               ))
           ) : (
               // --- EMPTY STATE ---
               <div className="empty-search-state">
                   <div style={{ fontSize: '3rem', color: '#ddd', marginBottom: '1rem' }}><FaUserTie /></div>
                   <h3>No users found</h3>
                   <p>Try adjusting your search terms or check back later.</p>
               </div>
           )}
        </div>

      </div>
    </div>
  );
};

export default StudentExplore;