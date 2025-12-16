import React, { useRef } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Hero from '../components/sections/Hero';
import ContentBlock from '../components/sections/ContentBlock';

const Home = () => {
  // 1. Create Refs to identify the sections
  const whyAsmRef = useRef(null);
  const aboutRef = useRef(null);

  // 2. Function to handle scrolling
  const handleScroll = (section) => {
    if (section === 'whyasm' && whyAsmRef.current) {
      whyAsmRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (section === 'about' && aboutRef.current) {
      aboutRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="home-container">
      {/* Pass the scroll handler to Navbar */}
      <Navbar onScrollTo={handleScroll} />

      <Hero />

      {/* Why ASM Section - Attach Ref */}
      <ContentBlock 
        title="Why ASM?" 
        ref={whyAsmRef}
      >
        Here it should have some content about why we need ASM. This platform is designed to bridge the gap between alumni and current students, fostering a community of mentorship, guidance, and professional networking. It serves as a hub for sharing knowledge, experiences, and opportunities.
      </ContentBlock>

      {/* About/Story Section - Attach Ref & Extra Class */}
      <ContentBlock 
        title="Our Story" 
        className="section-spacer"
        ref={aboutRef}
      >
        RGUKT-RK Valley was founded with a vision to cater to the educational needs of the rural youth of Andhra Pradesh. Keeping with this spirit, the Alumni Student Management System was created to bridge the timeline between the past and the present. It represents a journey of thousands of students who have walked these corridors, now coming together to guide the next generation of leaders, innovators, and changemakers.
      </ContentBlock>

      <Footer />
    </div>
  );
};

export default Home;