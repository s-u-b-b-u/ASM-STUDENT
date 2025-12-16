// src/pages/student/StudentHome.jsx
import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import StudentNavbar from '../../components/student/StudentNavbar';
import '../../assets/styles/student.css'; 
import { FaCalendarAlt, FaUserTie } from 'react-icons/fa'; // Icons for the card

const supabaseUrl = "https://vaemmimesqsgzpnwdhkl.supabase.co"; 
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhZW1taW1lc3FzZ3pwbndkaGtsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU3MTQwNTcsImV4cCI6MjA4MTI5MDA1N30.5mtjEP40jtJKU_gHvjTgnUhOnnrzV90HuappJ6cXa-o";
const supabase = createClient(supabaseUrl, supabaseKey);

const StudentHome = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        // 1. Fetch Events from your Python Backend
        const eventsRes = await fetch(`http://127.0.0.1:5000/api/events`);
        if (eventsRes.ok) {
            const eventsData = await eventsRes.json();
            setEvents(eventsData);
        } else {
            console.error("Failed to fetch events");
        }
      } catch (error) {
        console.error("Error loading home:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  return (
    <div className="student-portal-bg">
      <StudentNavbar />
      
      {/* HERO SECTION */}
      <div className="student-hero">
        <div className="hero-content">
          <h1 style={{ fontSize: '3rem', fontWeight: 'bold' }}>
            Welcome to your student community
          </h1>
          <p style={{ fontSize: '1.2rem', marginTop: '10px', opacity: 0.9 }}>
            Connect, learn, and grow with your peers and alumni.
          </p>
        </div>
      </div>

      {/* EVENTS SECTION */}
      <div className="events-section-container">
         <h2 className="section-title" style={{ textAlign: 'center', marginBottom: '2rem' }}>Upcoming Events</h2>
         
         {loading ? (
           <div style={{textAlign: 'center', padding: '2rem', color: '#666'}}>Loading events...</div>
         ) : events.length > 0 ? (
            <div className="events-grid">
              {events.map(event => (
                <div key={event.id} className="event-card new-style">
                  
                  {/* 1. Event Image Banner */}
                  <div className="event-banner">
                    <img 
                      src={event.image_url || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=400&q=80"} 
                      alt={event.title} 
                      onError={(e) => {e.target.src = "https://via.placeholder.com/400x200?text=Event";}} // Fallback if link breaks
                    />
                  </div>

                  {/* 2. Event Details */}
                  <div className="event-details-new">
                    <h3>{event.title}</h3>
                    
                    <div className="event-meta">
                      <p>
                        <FaCalendarAlt style={{ color: '#8a4a4a' }} /> 
                        {new Date(event.event_date).toLocaleDateString(undefined, { 
                            year: 'numeric', month: 'short', day: 'numeric' 
                        })}
                      </p>
                      <p>
                        <FaUserTie style={{ color: '#8a4a4a' }} /> 
                        Speaker: <span>TBD</span> {/* Placeholder until you add 'speaker' to DB */}
                      </p> 
                    </div>

                    <p className="event-desc-short">
                        {event.description ? (event.description.length > 60 ? event.description.substring(0,60)+"..." : event.description) : "Join us for this event."}
                    </p>

                    {/* 3. Action Button */}
                    <div className="event-action">
                      {event.registration_link ? (
                        <a href={event.registration_link} target="_blank" rel="noopener noreferrer" className="register-btn-new">
                          Register
                        </a>
                      ) : (
                        <button className="view-details-btn-new">View Details</button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
         ) : (
            // EMPTY STATE
            <div className="empty-state-box" style={{
              background: 'white', padding: '3rem', borderRadius: '12px', 
              textAlign: 'center', boxShadow: '0 5px 15px rgba(0,0,0,0.05)', border: '1px solid #eee'
            }}>
              <div style={{ fontSize: '3rem', color: '#ccc', marginBottom: '1rem' }}>📅</div>
              <h3 style={{ color: '#555', marginBottom: '0.5rem' }}>No Events Scheduled</h3>
              <p style={{ color: '#888' }}>There are no upcoming workshops or webinars at the moment.</p>
            </div>
         )}
      </div>
    </div>
  );
};

export default StudentHome;