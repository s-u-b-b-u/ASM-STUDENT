import React from 'react';
import { useNavigate } from 'react-router-dom'; // 1. Import useNavigate
import logo from '../../assets/images/RGUKTlogo.png'; 

const Navbar = ({ onScrollTo }) => {
  const navigate = useNavigate(); // 2. Initialize the hook

  return (
    <header>
      <div className="header-left">
        <img src={logo} alt="RGUKT Logo" className="logo" />
        
        <div className="university-details">
          <div className="uni-name">Rajiv Gandhi University of Knowledge Technologies-Andhra Pradesh</div>
          <div className="sub-name">Alumni Student Management System</div>
        </div>
      </div>
      <nav>
        <ul>
          <li>
            <a href="#about" onClick={(e) => { e.preventDefault(); onScrollTo('about'); }}>
              About
            </a>
          </li>
          <li>
            <a href="#whyasm" onClick={(e) => { e.preventDefault(); onScrollTo('whyasm'); }}>
              Why ASM?
            </a>
          </li>
          <li>
            {/* 3. Changed <a> to <button> (or keep <a> but preventDefault) */}
            <button 
              className="login-btn" 
              onClick={() => navigate('/login')}
              style={{ cursor: 'pointer' }} // Ensures it looks clickable
            >
              Login
            </button>
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default Navbar;