import React, { useState, useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useNavigate } from 'react-router-dom'; // <--- 1. Import useNavigate
import StudentNavbar from '../../components/student/StudentNavbar';
import '../../assets/styles/student.css';
import { 
  FaUser, FaIdBadge, FaEnvelope, FaPhone, FaGithub, FaBuilding, 
  FaLightbulb, FaCamera, FaProjectDiagram, FaTimes, FaPlus, 
  FaPaperclip, FaTrash, FaSignOutAlt 
} from 'react-icons/fa';

const supabaseUrl = "https://vaemmimesqsgzpnwdhkl.supabase.co"; 
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhZW1taW1lc3FzZ3pwbndkaGtsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU3MTQwNTcsImV4cCI6MjA4MTI5MDA1N30.5mtjEP40jtJKU_gHvjTgnUhOnnrzV90HuappJ6cXa-o";
const supabase = createClient(supabaseUrl, supabaseKey);


const StudentProfile = () => {
  const navigate = useNavigate(); // <--- 2. Initialize Hook

  // --- STATE MANAGEMENT ---
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  
  // Refs & Modals
  const fileInputRef = useRef(null);
  const [selectedProject, setSelectedProject] = useState(null); 
  const [isAddingProject, setIsAddingProject] = useState(false);

  // Data States
  const [profileData, setProfileData] = useState({});
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]); 
  const [newSkillInput, setNewSkillInput] = useState("");

  // Forms
  const [newProject, setNewProject] = useState({
    title: "", shortDesc: "", fullDesc: "", github: "", file: null
  });

  // --- 1. FETCH ALL DATA ---
  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        try {
            // A. Fetch Profile
            const res = await fetch(`http://127.0.0.1:5000/api/student/${user.id}`);
            if (res.ok) {
                const data = await res.json();
                setProfileData({
                    id: data.students?.rgukt_id,
                    name: data.full_name,
                    email: data.email,
                    bio: data.bio || "",
                    phone: data.phone || "",
                    location: data.location || "",
                    github: data.github_link || "",
                    department: data.students?.department || "",
                    avatar_url: data.avatar_url || "", 
                    username: data.username || "student",
                    pronouns: data.pronouns || "he/him"
                });
            }
            // B. Fetch Projects
            const projRes = await fetch(`http://127.0.0.1:5000/api/projects/${user.id}`);
            if (projRes.ok) setProjects(await projRes.json());

            // C. Fetch Skills
            const skillsRes = await fetch(`http://127.0.0.1:5000/api/skills/${user.id}`);
            if (skillsRes.ok) setSkills(await skillsRes.json());

        } catch(e) { console.error("Fetch error", e); }
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  // --- 2. LOGOUT HANDLER (New) ---
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login'); // Redirect to Login Page
  };

  // --- 3. IMAGE HANDLERS ---
  const handleImageUpload = async (event) => {
    try {
      setUploading(true);
      const file = event.target.files[0];
      if (!file) return;

      const { data: { user } } = await supabase.auth.getUser();
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      setProfileData(prev => ({ ...prev, avatar_url: publicUrl }));

    } catch (error) {
      alert('Error uploading image: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = (e) => {
      e.stopPropagation(); 
      if(window.confirm("Remove profile picture?")) {
          setProfileData(prev => ({ ...prev, avatar_url: "" })); 
      }
  };

  // --- 4. PROFILE HANDLERS ---
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    
    const payload = {
        full_name: profileData.name,
        bio: profileData.bio,
        phone: profileData.phone,
        location: profileData.location,
        github_link: profileData.github,
        department: profileData.department,
        avatar_url: profileData.avatar_url 
    };

    const res = await fetch(`http://127.0.0.1:5000/api/student/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (res.ok) {
        alert("Profile updated successfully!"); 
        window.location.reload(); 
    } else {
        alert("Failed to save profile");
    }
  };

  // --- 5. PROJECT HANDLERS ---
  const handleProjectChange = (e) => setNewProject({ ...newProject, [e.target.name]: e.target.value });
  const handleFileChange = (e) => setNewProject({ ...newProject, file: e.target.files[0] });

  const handleAddProject = async (e) => {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    const projectPayload = {
        user_id: user.id,
        title: newProject.title,
        short_description: newProject.shortDesc,
        full_description: newProject.fullDesc,
        project_url: newProject.github, 
        file_url: newProject.file ? newProject.file.name : "" 
    };
    const res = await fetch(`http://127.0.0.1:5000/api/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectPayload)
    });
    if (res.ok) {
        const savedProject = await res.json();
        if(savedProject.project) setProjects(prev => [...prev, savedProject.project]);
        else window.location.reload();
        setIsAddingProject(false); 
        setNewProject({ title: "", shortDesc: "", fullDesc: "", github: "", file: null }); 
    } else { 
        alert("Failed to add project. Ensure table columns exist."); 
    }
  };

  const handleDeleteProject = async (id) => {
      if (!window.confirm("Are you sure you want to delete this project?")) return;
      try {
          const res = await fetch(`http://127.0.0.1:5000/api/projects/${id}`, { method: 'DELETE' });
          if (res.ok) {
              setProjects(prev => prev.filter(p => p.id !== id));
          } else {
              alert("Failed to delete project from database.");
          }
      } catch (error) {
          console.error("Delete error:", error);
      }
  };

  // --- 6. SKILL HANDLERS ---
  const handleAddSkill = async () => {
    if (!newSkillInput.trim()) return;
    const { data: { user } } = await supabase.auth.getUser();
    const res = await fetch(`http://127.0.0.1:5000/api/skills`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, skill_name: newSkillInput.trim() })
    });
    if (res.ok) {
        const savedSkill = await res.json();
        setSkills([...skills, savedSkill]); 
        setNewSkillInput(""); 
    } else if (res.status === 409) {
        alert("Skill already exists!");
    } else {
        alert("Failed to add skill.");
    }
  };

  const handleDeleteSkill = async (skillId) => {
      const res = await fetch(`http://127.0.0.1:5000/api/skills/${skillId}`, { method: 'DELETE' });
      if (res.ok) {
          setSkills(skills.filter(skill => skill.id !== skillId)); 
      }
  };

  if(loading) return <div className="loading-screen">Loading Profile...</div>;

  return (
    <div className="student-portal-bg">
      <StudentNavbar />
      
      <div className="profile-layout">
        
        {/* --- LEFT SIDEBAR --- */}
        <aside className="profile-sidebar">
           {!isEditing ? (
             <div className="sidebar-card">
               <div className="profile-avatar-large">
                 <img 
                   src={profileData.avatar_url || `https://ui-avatars.com/api/?name=${profileData.name}&background=random`} 
                   alt="Profile" 
                   style={{ objectFit: 'cover' }} 
                 />
               </div>
               <h2 className="profile-name">{profileData.name}</h2>
               <p className="profile-username">{profileData.username} • {profileData.pronouns}</p>
               <p className="profile-bio">{profileData.bio || "No bio added yet."}</p>
               
               <button className="sidebar-edit-btn" onClick={() => setIsEditing(true)}>Edit profile</button>
               
               {/* --- NEW LOGOUT BUTTON --- */}
               <button 
                  className="sidebar-logout-btn" 
                  onClick={handleLogout}
                  style={{
                      marginTop: '10px',
                      width: '100%',
                      padding: '10px',
                      border: 'none',
                      borderRadius: '8px',
                      backgroundColor: '#ffeaea',
                      color: '#dc3545',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                  }}
                >
                  <FaSignOutAlt /> Logout
                </button>

             </div>
           ) : (
             <div className="sidebar-card edit-mode">
               {/* Edit Avatar Section */}
               <div className="profile-avatar-large edit-avatar">
                 <img 
                    src={profileData.avatar_url || `https://ui-avatars.com/api/?name=${profileData.name}`} 
                    alt="Profile" 
                    style={{ opacity: uploading ? 0.5 : 1, objectFit: 'cover' }}
                 />
                 <div className="avatar-overlay" onClick={() => fileInputRef.current.click()}>
                    {uploading ? "..." : <FaCamera />}
                 </div>
                 {profileData.avatar_url && (
                    <button type="button" onClick={handleRemovePhoto} style={{position: 'absolute', top: '5px', right: '5px', background: 'white', color: '#dc3545', border: '1px solid #eee', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.15)'}} title="Remove Photo">
                        <FaTrash size={14} />
                    </button>
                 )}
                 <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" style={{ display: 'none' }} />
               </div>
               
               <form className="edit-profile-form" onSubmit={saveProfile}>
                 <div className="form-group"><label>Name</label><input type="text" name="name" value={profileData.name || ''} onChange={handleProfileChange} /></div>
                 <div className="form-group"><label>Bio</label><textarea name="bio" value={profileData.bio || ''} onChange={handleProfileChange} rows="2"></textarea></div>
                 <div className="form-group"><label>Department</label><input type="text" name="department" value={profileData.department || ''} onChange={handleProfileChange} /></div>
                 <div className="form-group"><label>Phone</label><input type="text" name="phone" value={profileData.phone || ''} onChange={handleProfileChange} /></div>
                 <div className="form-group"><label>GitHub</label><input type="text" name="github" value={profileData.github || ''} onChange={handleProfileChange} /></div>
                 <div className="form-group"><label>Location</label><input type="text" name="location" value={profileData.location || ''} onChange={handleProfileChange} /></div>

                 <div className="edit-actions">
                   <button className="save-btn" type="submit">Save</button>
                   <button className="cancel-btn" onClick={() => setIsEditing(false)}>Cancel</button>
                 </div>
               </form>
             </div>
           )}
        </aside>

        {/* --- RIGHT CONTENT --- */}
        <main className="profile-details-area">
           <h3 className="section-header">Personal Details</h3>
           <div className="details-grid">
              <div className="detail-card"><div className="card-icon"><FaUser /></div><div className="card-info"><label>Name</label><span>{profileData.name}</span></div></div>
              <div className="detail-card"><div className="card-icon"><FaIdBadge /></div><div className="card-info"><label>RGUKT ID</label><span>{profileData.id || "N/A"}</span></div></div>
              <div className="detail-card"><div className="card-icon"><FaEnvelope /></div><div className="card-info"><label>Email</label><span className="email-text">{profileData.email}</span></div></div>
              <div className="detail-card"><div className="card-icon"><FaPhone /></div><div className="card-info"><label>Phone</label><span>{profileData.phone || "N/A"}</span></div></div>
              <div className="detail-card"><div className="card-icon"><FaGithub /></div><div className="card-info"><label>GitHub</label><span className="link-text">{profileData.github || "N/A"}</span></div></div>
              <div className="detail-card"><div className="card-icon"><FaBuilding /></div><div className="card-info"><label>Department</label><span>{profileData.department || "N/A"}</span></div></div>
           </div>

           {/* PROJECTS SECTION */}
           <div className="section-header-container" style={{marginTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
             <h3 className="section-header" style={{marginBottom: 0}}>Projects</h3>
             <button className="add-project-btn" onClick={() => setIsAddingProject(true)}><FaPlus /> Add Project</button>
           </div>
           
           {projects.length > 0 ? (
              <div className="projects-grid" style={{marginTop: '1.5rem'}}>
                  {projects.map((project) => (
                  <div key={project.id} className="project-card">
                      <button className="delete-project-btn" onClick={() => handleDeleteProject(project.id)}><FaTrash /></button>
                      
                      <div className="project-icon"><FaProjectDiagram /></div>
                      <h4>{project.title}</h4>
                      <p>{project.short_description}</p>
                      
                      {project.project_url && (
                        <a href={project.project_url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', marginBottom: '10px', color: '#333', textDecoration: 'none', fontSize: '0.9rem' }}>
                            <FaGithub style={{ marginRight: '5px' }} /> View Code
                        </a>
                      )}

                      {project.file_url && <div className="file-badge"><FaPaperclip /> {project.file_url}</div>}
                      <button className="read-more-btn" onClick={() => setSelectedProject(project)}>Read More</button>
                  </div>
                  ))}
              </div>
           ) : <div style={{marginTop: '1rem', color: '#777'}}>No projects added yet.</div>}

           {/* SKILLS SECTION */}
           <div className="skills-section-card" style={{marginTop: '3rem'}}>
              <div className="section-header-container" style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="skills-title" style={{marginBottom: 0}}><FaLightbulb /> <span>Skills</span></div>
                  
                  <div className="add-skill-wrapper" style={{ display: 'flex', gap: '10px' }}>
                      <input 
                          type="text" 
                          placeholder="Add a skill (e.g. Python)" 
                          value={newSkillInput}
                          onChange={(e) => setNewSkillInput(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                          style={{ padding: '8px 12px', borderRadius: '20px', border: '1px solid #ddd', outline: 'none', fontSize: '0.9rem' }}
                      />
                      <button onClick={handleAddSkill} className="add-project-btn" style={{ padding: '8px 15px', fontSize: '0.9rem' }}>Add</button>
                  </div>
              </div>

              <div className="skills-tags">
                 {skills.length > 0 ? (
                     skills.map(skill => (
                        <span key={skill.id} className="skill-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                            {skill.skill_name}
                            <FaTimes 
                                onClick={() => handleDeleteSkill(skill.id)} 
                                style={{ cursor: 'pointer', fontSize: '0.8rem', opacity: 0.7 }} 
                                title="Remove Skill"
                            />
                        </span>
                     ))
                 ) : (
                     <span style={{ color: '#777', fontStyle: 'italic' }}>No skills added yet.</span>
                 )}
              </div>
           </div>
        </main>
      </div>

      {/* MODALS */}
      {selectedProject && (
        <div className="modal-overlay" onClick={() => setSelectedProject(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedProject(null)}><FaTimes /></button>
            <h2 className="modal-title">{selectedProject.title}</h2>
            <div className="modal-body"><p>{selectedProject.full_description}</p></div>
          </div>
        </div>
      )}

      {isAddingProject && (
        <div className="modal-overlay">
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setIsAddingProject(false)}><FaTimes /></button>
            <h2 className="modal-title">Add New Project</h2>
            <form className="add-project-form" onSubmit={handleAddProject}>
              <div className="form-group"><label>Project Title</label><input type="text" name="title" value={newProject.title} onChange={handleProjectChange} required /></div>
              
              <div className="form-group">
                <label>GitHub / Project Link</label>
                <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #ddd', borderRadius: '8px', padding: '0 10px', background: '#fff' }}>
                    <FaGithub style={{ color: '#666' }} />
                    <input type="text" name="github" value={newProject.github} onChange={handleProjectChange} placeholder="https://github.com/..." style={{ border: 'none', boxShadow: 'none', width: '100%' }} />
                </div>
              </div>

              <div className="form-group"><label>Short Description</label><input type="text" name="shortDesc" value={newProject.shortDesc} onChange={handleProjectChange} required /></div>
              <div className="form-group"><label>Detailed Information</label><textarea name="fullDesc" value={newProject.fullDesc} onChange={handleProjectChange} rows="5" required></textarea></div>
              <button type="submit" className="submit-project-btn">Add Project</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentProfile;