import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import '../assets/styles/login.css';

// --- FIX 1: Import the Local Logo correctly ---
// navigating up from 'pages' -> 'src' -> 'assets' -> 'images'
import logo from '../assets/images/RGUKTlogo.png';

// Initialize Supabase (Use your actual keys or environment variables)
const supabaseUrl = "https://vaemmimesqsgzpnwdhkl.supabase.co"; 
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhZW1taW1lc3FzZ3pwbndkaGtsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU3MTQwNTcsImV4cCI6MjA4MTI5MDA1N30.5mtjEP40jtJKU_gHvjTgnUhOnnrzV90HuappJ6cXa-o";
const supabase = createClient(supabaseUrl, supabaseKey);

const Login = () => {
  const navigate = useNavigate();
  
  // State for the UI
  const [role, setRole] = useState(null); // null = show selection screen
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form Data State
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    rguktId: '',
    department: '',
    batch: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isSignup) {
        // --- SIGNUP LOGIC ---
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.fullName,
              role: role, // 'student', 'alumni', or 'faculty'
            },
          },
        });
        if (authError) throw authError;

        // If Student, save extra details
        if (role === 'student' && authData.user) {
           const { error: dbError } = await supabase.from('students').insert({
               id: authData.user.id, // Link to the auth user
               rgukt_id: formData.rguktId,
               department: formData.department,
               batch_year: formData.batch,
               // Initialize other fields as null/empty if needed
             });
           if (dbError) console.error("DB Error:", dbError);
        }

        alert("Signup successful! Please log in.");
        setIsSignup(false);

      } else {
        // --- LOGIN LOGIC ---
        const { error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });
        if (error) throw error;

        // Redirect based on role
        if (role === 'student') navigate('/student');
        else if (role === 'alumni') alert("Alumni Portal Coming Soon");
        else alert("Faculty Portal Coming Soon");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // --- RENDER: STAGE 1 (ROLE SELECTION) ---
  if (!role) {
    return (
      <div className="login-container">
        <div className="role-selection-card">
          <img src={logo} alt="RGUKT Logo" className="login-logo" />
          <h2>Welcome to RGUKT Connect</h2>
          <p>Please select your role to continue</p>
          
          <div className="role-grid">
            <button className="role-card-btn" onClick={() => setRole('student')}>
              <span className="role-icon">🎓</span>
              <h3>Student</h3>
            </button>
            
            <button className="role-card-btn" onClick={() => setRole('alumni')}>
              <span className="role-icon">💼</span>
              <h3>Alumni</h3>
            </button>
            
            <button className="role-card-btn" onClick={() => setRole('faculty')}>
              <span className="role-icon">🏫</span>
              <h3>Faculty</h3>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDER: STAGE 2 (LOGIN FORM) ---
  return (
    <div className="login-container">
      <div className="login-card">
        <button className="back-btn" onClick={() => { setRole(null); setError(''); }}>
          ← Back
        </button>

        <div className="login-header">
          <img src={logo} alt="RGUKT Logo" className="login-logo-small" />
          <h2>{role.charAt(0).toUpperCase() + role.slice(1)} {isSignup ? 'Registration' : 'Login'}</h2>
        </div>

        <form onSubmit={handleAuth} className="login-form">
          {error && <div className="error-message">{error}</div>}

          {isSignup && (
            <>
              <div className="form-group">
                <input name="fullName" type="text" placeholder="Full Name" required onChange={handleChange} />
              </div>
              
              {role === 'student' && (
                <>
                  <div className="form-group">
                    <input name="rguktId" type="text" placeholder="RGUKT ID (e.g., R190000)" required onChange={handleChange} />
                  </div>
                  <div className="form-row">
                    <input name="department" type="text" placeholder="Branch (CSE)" required onChange={handleChange} />
                    <input name="batch" type="text" placeholder="Batch (E3)" required onChange={handleChange} />
                  </div>
                </>
              )}
            </>
          )}

          <div className="form-group">
            <input name="email" type="email" placeholder="Email Address" required onChange={handleChange} />
          </div>
          <div className="form-group">
            <input name="password" type="password" placeholder="Password" required onChange={handleChange} />
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Processing...' : (isSignup ? 'Create Account' : 'Log In')}
          </button>
        </form>

        <div className="login-footer">
          <p>
            {isSignup ? "Already have an account?" : "New to the portal?"} 
            <span onClick={() => setIsSignup(!isSignup)}>
              {isSignup ? ' Log In' : ' Register Now'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;