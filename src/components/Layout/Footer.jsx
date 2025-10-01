import React from 'react';

const Footer = ({ activityName }) => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="activity-info">
          <span className="activity-name">{activityName}</span>
        </div>
        <div className="system-info">
          <span>© 2025 Sistema Clínico Semillero - v1.0</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;