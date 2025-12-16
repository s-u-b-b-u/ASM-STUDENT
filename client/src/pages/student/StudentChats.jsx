// src/pages/student/StudentChats.jsx
import React, { useState, useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import StudentNavbar from '../../components/student/StudentNavbar';
import '../../assets/styles/student.css';
import { FaSearch, FaPaperPlane, FaPaperclip, FaPhone, FaVideo, FaEllipsisV, FaCircle, FaArrowLeft, FaComments } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const supabaseUrl = "https://vaemmimesqsgzpnwdhkl.supabase.co"; 
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhZW1taW1lc3FzZ3pwbndkaGtsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU3MTQwNTcsImV4cCI6MjA4MTI5MDA1N30.5mtjEP40jtJKU_gHvjTgnUhOnnrzV90HuappJ6cXa-o";
const supabase = createClient(supabaseUrl, supabaseKey);

const StudentChats = () => {
  const [loading, setLoading] = useState(true);
  const [contacts, setContacts] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [showMobileChat, setShowMobileChat] = useState(false);
  
  // Ref to auto-scroll to bottom of chat
  const messagesEndRef = useRef(null);

  // --- 1. FETCH CONTACTS (Accepted Connections) ---
  useEffect(() => {
    const fetchContacts = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        try {
          const res = await fetch(`http://127.0.0.1:5000/api/chats/contacts/${user.id}`);
          if (res.ok) {
            const data = await res.json();
            setContacts(data);
            if (data.length > 0) {
              setActiveChat(data[0]); // Select first contact by default
            }
          }
        } catch (e) {
          console.error("Error fetching contacts:", e);
        }
      }
      setLoading(false);
    };
    fetchContacts();
  }, []);

  // --- 2. FETCH MESSAGES FOR ACTIVE CHAT ---
  useEffect(() => {
    let intervalId;

    const fetchMessages = async () => {
      if (!activeChat) return;
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      try {
        const res = await fetch(`http://127.0.0.1:5000/api/chats/messages/${user.id}/${activeChat.id}`);
        if (res.ok) {
          const data = await res.json();
          // Transform data for UI
          const formattedMsgs = data.map(m => ({
            id: m.id,
            sender: m.sender_id === user.id ? 'me' : 'them',
            text: m.content,
            time: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }));
          setMessages(formattedMsgs);
        }
      } catch (e) {
        console.error("Error fetching messages:", e);
      }
    };

    fetchMessages();

    // Poll for new messages every 3 seconds (Simple Real-time)
    intervalId = setInterval(fetchMessages, 3000);

    return () => clearInterval(intervalId);
  }, [activeChat]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleContactClick = (contact) => {
    setActiveChat(contact);
    setShowMobileChat(true);
  };

  const handleBackToContacts = () => {
    setShowMobileChat(false);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    const { data: { user } } = await supabase.auth.getUser();
    
    // Optimistic Update (Show immediately)
    const tempMsg = {
        id: Date.now(),
        sender: 'me',
        text: newMessage,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, tempMsg]);
    setNewMessage("");

    try {
        await fetch(`http://127.0.0.1:5000/api/chats/send`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sender_id: user.id,
                receiver_id: activeChat.id,
                content: tempMsg.text
            })
        });
        // Polling will fetch the real confirmed message shortly
    } catch (e) {
        console.error("Send error:", e);
        alert("Failed to send message");
    }
  };

  // Helper to format time for sidebar
  const formatSidebarTime = (isoString) => {
      if (!isoString) return "";
      const date = new Date(isoString);
      return date.toLocaleDateString() === new Date().toLocaleDateString() 
        ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
        : date.toLocaleDateString();
  };

  if (loading) return <div className="loading-screen">Loading Chats...</div>;

  return (
    <div className="student-portal-bg">
      <StudentNavbar />
      
      {contacts.length === 0 ? (
          // --- EMPTY STATE (NO CONTACTS) ---
          <div className="empty-state-container" style={{ textAlign: 'center', marginTop: '5rem', padding: '2rem' }}>
              <div style={{ fontSize: '4rem', color: '#e0e0e0', marginBottom: '1rem' }}><FaComments /></div>
              <h2>No conversations yet</h2>
              <p style={{ color: '#666', maxWidth: '400px', margin: '0 auto 1.5rem' }}>
                  You can only chat with people you are connected with. Go to "Network" or "Explore" to find people.
              </p>
              <Link to="/student/explore" className="primary-btn" style={{ padding: '10px 20px', textDecoration: 'none', background: '#5a1a1a', color: 'white', borderRadius: '5px' }}>
                  Find People to Connect
              </Link>
          </div>
      ) : (
          <div className="chat-container">
            
            {/* --- LEFT SIDEBAR --- */}
            <div className={`chat-sidebar ${showMobileChat ? 'mobile-hidden' : ''}`}>
              <div className="chat-sidebar-header">
                <h2>Chats</h2>
                <div className="student-search-bar" style={{width: '100%', marginTop: '1rem', marginRight: 0}}>
                  <FaSearch className="search-icon" />
                  <input type="text" placeholder="Search chats..." style={{width: '100%'}} />
                </div>
              </div>

              <div className="contact-list">
                {contacts.map(contact => (
                  <div 
                    key={contact.id} 
                    className={`contact-item ${activeChat?.id === contact.id ? 'active' : ''}`}
                    onClick={() => handleContactClick(contact)}
                  >
                    <div className="contact-avatar-wrapper">
                      <img 
                        src={contact.avatar_url || `https://ui-avatars.com/api/?name=${contact.name}&background=random`} 
                        alt={contact.name} 
                      />
                      {/* Online status could be implemented later */}
                    </div>
                    <div className="contact-info">
                      <div className="contact-top">
                        <h4>{contact.name}</h4>
                        <span className="msg-time">{formatSidebarTime(contact.time)}</span>
                      </div>
                      <div className="contact-bottom">
                        <p>{contact.last_msg.length > 25 ? contact.last_msg.substring(0, 25) + "..." : contact.last_msg}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* --- RIGHT MAIN AREA --- */}
            {activeChat && (
                <div className={`chat-main ${!showMobileChat ? 'mobile-hidden' : ''}`}>
                
                <div className="chat-header">
                    <button className="mobile-back-btn" onClick={handleBackToContacts}>
                    <FaArrowLeft />
                    </button>

                    <div className="chat-header-info">
                    <img 
                        src={activeChat.avatar_url || `https://ui-avatars.com/api/?name=${activeChat.name}&background=random`} 
                        alt={activeChat.name} 
                    />
                    <div>
                        <h3>{activeChat.name}</h3>
                        <span className="header-status">
                         {activeChat.role}
                        </span>
                    </div>
                    </div>
                    <div className="chat-header-actions">
                    <button><FaPhone /></button>
                    <button><FaVideo /></button>
                    <button><FaEllipsisV /></button>
                    </div>
                </div>

                <div className="messages-area">
                    {messages.length > 0 ? messages.map((msg) => (
                    <div key={msg.id} className={`message-bubble ${msg.sender === 'me' ? 'sent' : 'received'}`}>
                        <div className="message-content">
                        <p>{msg.text}</p>
                        <span className="message-time">{msg.time}</span>
                        </div>
                    </div>
                    )) : <div style={{textAlign: 'center', marginTop: '2rem', color: '#999'}}>Say hi to start the conversation!</div>}
                    <div ref={messagesEndRef} />
                </div>

                <form className="chat-input-area" onSubmit={handleSendMessage}>
                    <button type="button" className="attach-btn"><FaPaperclip /></button>
                    <input 
                    type="text" 
                    placeholder="Type a message..." 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <button type="submit" className="send-btn">
                    <FaPaperPlane />
                    </button>
                </form>

                </div>
            )}

          </div>
      )}
    </div>
  );
};

export default StudentChats;