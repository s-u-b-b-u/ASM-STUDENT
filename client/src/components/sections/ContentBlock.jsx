import React from 'react';

// We wrap this in forwardRef to allow the 'ref' to be passed down from Home.jsx
const ContentBlock = React.forwardRef(({ title, children, className = '' }, ref) => {
  return (
    <section className={`content ${className}`} ref={ref}>
      <h2>{title}</h2>
      <p>
        {children}
      </p>
    </section>
  );
});

export default ContentBlock;