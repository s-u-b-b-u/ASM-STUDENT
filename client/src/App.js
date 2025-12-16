// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home'; // Your public landing page
import './assets/styles/global.css'
import Login from './pages/Login';
import StudentHome from './pages/student/StudentHome'; // The new Student Portal
import './assets/styles/student.css'
import StudentProfile from './pages/student/StudentProfile';
import StudentExplore from './pages/student/StudentExplore';
import AlumniDetails from './pages/student/AlumniDetails';
import StudentChats from './pages/student/StudentChats';
import StudentConnections from './pages/student/StudentConnections';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Public Route */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          {/* Student Portal Route */}
          <Route path="/student" element={<StudentHome />} />

          {/*Student profile Route*/}
          <Route path="/student/profile" element={<StudentProfile />} />

          <Route path="/student/explore" element={<StudentExplore />} />
          <Route path="/student/explore/:id" element={<AlumniDetails />} />
          <Route path="/student/chats" element={<StudentChats />} />
          <Route path="/student/network" element={<StudentConnections/>}/>
        </Routes>
      </div>
    </Router>
  );
}

export default App;