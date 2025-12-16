// src/components/student/events/EventCard.jsx
import React from 'react';
import { FaCalendarAlt, FaMapMarkerAlt, FaUserTie } from 'react-icons/fa'; // Make sure to install react-icons: npm install react-icons
import '../../../assets/styles/student.css';

const EventCard = ({ image, title, date, description, speaker, location, buttonText, buttonType }) => {
  return (
    <div className="event-card">
      <div className="event-image">
          <img src={image} alt={title} />
      </div>
      <div className="event-details">
        <h3>{title}</h3>
        <p className="event-description">{description}</p>
        
        <div className="event-meta">
            {date && (
                <div className="meta-item">
                    <FaCalendarAlt className="meta-icon"/> <span>{date}</span>
                </div>
            )}
            {speaker && (
                 <div className="meta-item">
                    <FaUserTie className="meta-icon"/> <span>Speaker: {speaker}</span>
                </div>
            )}
             {location && (
                 <div className="meta-item">
                    <FaMapMarkerAlt className="meta-icon"/> <span>{location}</span>
                </div>
            )}
        </div>

        <a href="#" className={`event-button`}>
            {buttonText || 'View Details'}
        </a>
      </div>
    </div>
  );
};

export default EventCard;