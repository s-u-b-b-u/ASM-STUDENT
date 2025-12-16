// src/components/student/events/EventsSection.jsx
import React from 'react';
import EventCard from './EventCard';
import '../../../assets/styles/student.css';

const EventsSection = () => {
  // Mock data updated with images and button types
  const events = [
    { 
      id: 1, 
      image: 'https://picsum.photos/id/1050/400/250',
      title: "Event Conference", 
      date: "13 Aug, 2022", 
      desc: "Meet towards research actales and opportunity to coesticta to developmen...",
      speaker: "Varnot Mayar",
      buttonText: "Register",
      buttonType: "outline"
    },
    { 
      id: 2, 
      image: 'https://picsum.photos/id/106/400/250',
      title: "The RGUKTValley Program", 
      date: "2 July 2021", 
      desc: "A rereorchunir concerns to education on How antoi socianx eniapsvo with in...",
      speaker: "Ramsha Elhasha",
      buttonText: "View Details",
      buttonType: "outline"
    },
    { 
      id: 3, 
      image: 'https://picsum.photos/id/1076/400/250',
      title: "Commonr Education", 
      date: "15 Aug, 2020", 
      desc: "Ekel'noveltre suon the government on selitcns of education on armving.",
      speaker: "Mortral Firm",
      buttonText: "Learn More",
      buttonType: "primary"
    }
  ];

  return (
    <div className="events-section-container">
      <h2 className="section-title">Upcoming Events</h2>
      <div className="events-grid">
        {events.map(event => (
          <EventCard 
            key={event.id}
            {...event}
          />
        ))}
      </div>
    </div>
  );
};

export default EventsSection;