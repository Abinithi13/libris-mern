import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BsArrowLeft, BsSearch } from 'react-icons/bs';
import './NotFound.css';

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="notfound-container">
      <div className="notfound-content">
        <div className="notfound-icon">404</div>
        <h1>Lost in the Library?</h1>
        <p>The page you're looking for has been misplaced or moved to a different shelf.</p>
        
        <div className="notfound-actions">
          <button onClick={() => navigate(-1)} className="outline-primary-btn">
            <BsArrowLeft /> Go Back
          </button>
          <button onClick={() => navigate('/shop')} className="solid-primary-btn">
            <BsSearch /> Browse Shop
          </button>
        </div>
      </div>
      
      <div className="notfound-illustration">
        {/* Abstract book stacks or similar visual could go here */}
        <div className="book-stack"></div>
      </div>
    </div>
  );
}

export { NotFound };
