import React from 'react';

const Footer = () => {
  return (
    <footer>
      <div className="copyright">
        &copy; 2022 RGUKT-RK Valley. All rights reserved.
      </div>
      <div className="footer-links">
        <a href="#about">About</a>
        <a href="#whyasm">Why ASM?</a>
        <a href="/login">Login</a>
      </div>
    </footer>
  );
};

export default Footer;