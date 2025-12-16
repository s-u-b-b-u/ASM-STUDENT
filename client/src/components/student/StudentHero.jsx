// src/components/student/StudentHero.jsx
import React from 'react';
import '../../assets/styles/student.css';

const StudentHero = () => {
  return (
    <section className="student-hero">
      <div className="hero-overlay"></div>
      <div className="hero-content">
        <h1>Welcome to your student community</h1>
        {/* <p>Connect, Learn, and Grow together.</p> */}
      </div>
    </section>
  );
};

export default StudentHero;