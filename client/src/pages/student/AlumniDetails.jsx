// src/pages/student/AlumniDetails.jsx
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import StudentNavbar from '../../components/student/StudentNavbar';
import '../../assets/styles/student.css';
import { FaLinkedin, FaEnvelope, FaGraduationCap, FaBriefcase, FaArrowLeft } from 'react-icons/fa';

const AlumniDetails = () => {
  const { id } = useParams();

  // In a real app, you would fetch data using this 'id'
  // For now, we use static data
  const alumniData = {
    name: "Abhinav Uppal",
    role: "Senior Software Engineer",
    company: "Google",
    location: "Bangalore, India",
    email: "abhinav.uppal@gmail.com",
    linkedin: "linkedin.com/in/abhinav",
    image: "https://i.pravatar.cc/400?img=11",
    bio: "Abhinav is a Senior Software Engineer with over 5 years of experience in distributed systems and cloud computing. He graduated from RGUKT in 2019 and has since worked with top tech firms helping them scale their infrastructure. He is passionate about mentorship and open source.",
    experience: [
       { role: "Senior Software Engineer", company: "Google", year: "2022 - Present" },
       { role: "Software Developer", company: "Swiggy", year: "2019 - 2022" }
    ],
    education: [
       { degree: "B.Tech in Computer Science", college: "RGUKT", year: "2015 - 2019" }
    ]
  };

  return (
    <div className="student-portal-bg">
      <StudentNavbar />
      
      <div className="alumni-detail-container">
        
        {/* Back Button */}
        <Link to="/student/explore" className="back-link">
          <FaArrowLeft /> Back to Directory
        </Link>

        <div className="alumni-profile-layout">
          
          {/* --- LEFT SIDEBAR (Photo & Contact) --- */}
          <aside className="alumni-sidebar">
             <div className="alumni-detail-img">
               <img src={alumniData.image} alt={alumniData.name} />
             </div>
             
             <div className="alumni-contact-box">
               <div className="contact-item">
                 <FaEnvelope /> <span>{alumniData.email}</span>
               </div>
               <div className="contact-item">
                 <FaLinkedin /> <span>LinkedIn Profile</span>
               </div>
               <button className="connect-btn">Connect Request</button>
             </div>
          </aside>

          {/* --- RIGHT CONTENT (Bio & Details) --- */}
          <main className="alumni-main-content">
             <h1 className="detail-name">{alumniData.name}</h1>
             <p className="detail-role">{alumniData.role} at {alumniData.company}</p>
             <p className="detail-location">{alumniData.location}</p>
             
             <hr className="divider" />

             <div className="detail-section">
               <h2>Biography</h2>
               <p>{alumniData.bio}</p>
             </div>

             <div className="detail-section">
               <h2><FaBriefcase style={{marginRight: '10px', fontSize:'0.9em'}}/> Professional Experience</h2>
               <div className="timeline-list">
                 {alumniData.experience.map((exp, index) => (
                   <div key={index} className="timeline-item">
                     <h4>{exp.role}</h4>
                     <span className="timeline-company">{exp.company}</span>
                     <span className="timeline-year">{exp.year}</span>
                   </div>
                 ))}
               </div>
             </div>

             <div className="detail-section">
               <h2><FaGraduationCap style={{marginRight: '10px', fontSize:'0.9em'}}/> Education</h2>
               <div className="timeline-list">
                 {alumniData.education.map((edu, index) => (
                   <div key={index} className="timeline-item">
                     <h4>{edu.degree}</h4>
                     <span className="timeline-company">{edu.college}</span>
                     <span className="timeline-year">{edu.year}</span>
                   </div>
                 ))}
               </div>
             </div>

          </main>

        </div>
      </div>
    </div>
  );
};

export default AlumniDetails;