// src/components/student/StudentNavbar.jsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js'; // <--- Added missing import
import '../../assets/styles/student.css';
import rguktLogo from '../../assets/images/RGUKTlogo.png';

const supabaseUrl = "https://vaemmimesqsgzpnwdhkl.supabase.co"; 
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhZW1taW1lc3FzZ3pwbndkaGtsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU3MTQwNTcsImV4cCI6MjA4MTI5MDA1N30.5mtjEP40jtJKU_gHvjTgnUhOnnrzV90HuappJ6cXa-o";
const supabase = createClient(supabaseUrl, supabaseKey);

const StudentNavbar = () => {
  const location = useLocation();
  
  // --- FIX 1: State must be INSIDE the component ---
  const [profileData, setProfileData] = useState({});

  // --- FIX 2: Add useEffect to actually fetch the data ---
  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // We fetch from your backend API because it already has the logic to get the photo
        try {
            const res = await fetch(`http://127.0.0.1:5000/api/student/${user.id}`);
            if (res.ok) {
                const data = await res.json();
                setProfileData(data); 
            }
        } catch (error) {
            console.error("Error fetching navbar profile:", error);
        }
      }
    };
    fetchProfile();
  }, []);

  return (
    <nav className="student-navbar">
      <div className="student-brand">
        <img className="rgukt-logo" src={rguktLogo} alt="RGUKT logo" />
        <span>ASM</span>
      </div>
      
      <ul className="student-nav-links">
        <li>
            <Link to="/student" className={location.pathname === '/student' ? 'active' : ''}>
                Home
            </Link>
        </li>
        <li><Link to="/student/chats">Chats</Link></li>
        <li>
            <Link to="/student/network" className={location.pathname === '/student/network' ? 'active' : ''}>
                Network
            </Link>
        </li>
        <li><Link to="/student/explore">Explore</Link></li>
      </ul>

      <div className="student-user-profile">
        {/* --- FIX 3: Cleaned up the image container structure --- */}
        <div style={{
          width: '50px', 
          height: '50px', 
          background: '#e0e0e0', 
          borderRadius: '50%',
          overflow: 'hidden',
          display: 'flex',       // Added to center image
          alignItems: 'center',  // Added to center image
          justifyContent: 'center' // Added to center image
        }}>
            <Link to="/student/profile" style={{ width: '100%', height: '100%', display: 'block' }}>
                <img 
                    src={profileData.avatar_url || `https://ui-avatars.com/api/?name=${profileData.full_name || 'User'}&background=random`} 
                    alt="Profile" 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
            </Link>
        </div>
      </div>
    </nav>
  );
};

export default StudentNavbar;