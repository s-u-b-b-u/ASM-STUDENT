// src/pages/student/StudentConnections.jsx
import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Link } from 'react-router-dom'; // <--- Import Link for redirection
import StudentNavbar from '../../components/student/StudentNavbar';
import '../../assets/styles/student.css';
import { FaCheck, FaTimes, FaClock, FaUserClock, FaPaperPlane, FaSearch } from 'react-icons/fa';

const supabaseUrl = "https://vaemmimesqsgzpnwdhkl.supabase.co"; 
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhZW1taW1lc3FzZ3pwbndkaGtsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU3MTQwNTcsImV4cCI6MjA4MTI5MDA1N30.5mtjEP40jtJKU_gHvjTgnUhOnnrzV90HuappJ6cXa-o";
const supabase = createClient(supabaseUrl, supabaseKey);


const StudentConnections = () => {
  const [activeTab, setActiveTab] = useState('sent');
  const [loading, setLoading] = useState(true);
  
  // Real Data States
  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);

  // --- 1. FETCH DATA ON LOAD ---
  useEffect(() => {
    const fetchConnections = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        try {
           // Fetch Sent Requests
           const sentRes = await fetch(`http://127.0.0.1:5000/api/connections/sent/${user.id}`);
           if (sentRes.ok) setSentRequests(await sentRes.json());

           // Fetch Received Invites
           const recRes = await fetch(`http://127.0.0.1:5000/api/connections/received/${user.id}`);
           if (recRes.ok) setReceivedRequests(await recRes.json());

        } catch (error) {
           console.error("Error fetching connections:", error);
        }
      }
      setLoading(false);
    };

    fetchConnections();
  }, []);

  // --- 2. ACTION HANDLERS ---
  const handleAction = async (connectionId, newStatus) => {
    try {
        const res = await fetch(`http://127.0.0.1:5000/api/connections/${connectionId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });

        if (res.ok) {
            setReceivedRequests(prev => prev.filter(req => req.id !== connectionId));
            alert(newStatus === 'Accepted' ? "Connection Accepted!" : "Request Ignored.");
        }
    } catch (error) {
        console.error("Action error:", error);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Accepted': return <span className="status-badge success"><FaCheck /> Accepted</span>;
      case 'Pending': return <span className="status-badge warning"><FaClock /> Pending</span>;
      case 'Rejected': return <span className="status-badge danger"><FaTimes /> Declined</span>;
      default: return null;
    }
  };

  const formatDate = (dateString) => {
      if(!dateString) return "";
      return new Date(dateString).toLocaleDateString("en-US", { month: 'short', day: 'numeric' });
  };

  if (loading) return <div className="loading-screen">Loading Network...</div>;

  return (
    <div className="student-portal-bg">
      <StudentNavbar />
      
      <div className="connections-container">
        
        <header className="page-header">
           <h1>My Network</h1>
           <p>Manage your connection requests and invitations.</p>
        </header>

        {/* Custom Tab Switcher */}
        <div className="tabs-wrapper">
          <button 
            className={`tab-btn ${activeTab === 'sent' ? 'active' : ''}`} 
            onClick={() => setActiveTab('sent')}
          >
            <FaPaperPlane /> Sent Requests
          </button>
          <button 
            className={`tab-btn ${activeTab === 'received' ? 'active' : ''}`} 
            onClick={() => setActiveTab('received')}
          >
            <FaUserClock /> Invitations 
            {receivedRequests.filter(r => r.status === 'Pending').length > 0 && 
                <span className="badge-count">{receivedRequests.filter(r => r.status === 'Pending').length}</span>
            }
          </button>
        </div>

        {/* Content Area */}
        <div className="requests-list">
          
          {/* --- TAB 1: SENT REQUESTS --- */}
          {activeTab === 'sent' && (
             sentRequests.length > 0 ? (
                 sentRequests.map(req => (
                    <div key={req.id} className="request-card">
                      <div className="req-info">
                        <img 
                            src={req.receiver?.avatar_url || `https://ui-avatars.com/api/?name=${req.receiver?.full_name}&background=random`} 
                            alt="Profile" 
                        />
                        <div>
                          <h3>{req.receiver?.full_name || "Unknown User"}</h3>
                          <p>{req.receiver?.bio || "Student"}</p>
                          <span className="req-date">Sent on {formatDate(req.created_at)}</span>
                        </div>
                      </div>
                      <div className="req-status">
                        {getStatusBadge(req.status)}
                      </div>
                    </div>
                 ))
             ) : (
                // --- EMPTY STATE FOR SENT REQUESTS ---
                <div className="empty-state-container" style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem', color: '#ddd' }}><FaPaperPlane /></div>
                    <h3>No requests sent yet</h3>
                    <p>Start networking by finding alumni or students to connect with.</p>
                    <Link to="/student/explore" className="primary-btn" style={{ marginTop: '1rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <FaSearch /> Explore People
                    </Link>
                </div>
             )
          )}

          {/* --- TAB 2: RECEIVED INVITATIONS --- */}
          {activeTab === 'received' && (
              receivedRequests.filter(r => r.status === 'Pending').length > 0 ? (
                  receivedRequests.filter(r => r.status === 'Pending').map(req => (
                    <div key={req.id} className="request-card">
                      <div className="req-info">
                        <img 
                            src={req.sender?.avatar_url || `https://ui-avatars.com/api/?name=${req.sender?.full_name}&background=random`} 
                            alt="Profile" 
                        />
                        <div>
                          <h3>{req.sender?.full_name || "Unknown User"}</h3>
                          <p>{req.sender?.bio || "Student"}</p>
                          <span className="req-date">Received {formatDate(req.created_at)}</span>
                        </div>
                      </div>
                      <div className="req-actions">
                        <button className="accept-btn" onClick={() => handleAction(req.id, 'Accepted')}>Accept</button>
                        <button className="ignore-btn" onClick={() => handleAction(req.id, 'Rejected')}>Ignore</button>
                      </div>
                    </div>
                  ))
              ) : (
                // --- EMPTY STATE FOR RECEIVED REQUESTS ---
                <div className="empty-state-container" style={{ textAlign: 'center', padding: '3rem', color: '#666' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem', color: '#ddd' }}><FaUserClock /></div>
                    <h3>No pending invitations</h3>
                    <p>You are all caught up! Check back later for new connection requests.</p>
                </div>
              )
          )}

        </div>
      </div>
    </div>
  );
};

export default StudentConnections;