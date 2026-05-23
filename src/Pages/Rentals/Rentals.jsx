import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useToast } from '../../index';
import { BsBook, BsClock, BsCalendarCheck, BsArrowRepeat, BsBookHalf, BsExclamationTriangle } from "react-icons/bs";
import api from '../../api/axios';
import './Rentals.css';

function Rentals() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const { showToast } = useToast();

  const fetchRentals = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get(`/rentals${activeTab !== 'all' ? `?status=${activeTab}` : ''}`);
      if (res.data.success) {
        setRentals(res.data.data);
      }
    } catch (err) {
      showToast('error', '', 'Failed to fetch rentals');
    } finally {
      setLoading(false);
    }
  }, [activeTab, showToast]);

  useEffect(() => {
    fetchRentals();
  }, [fetchRentals]);

  const handleReturn = async (rentalId, title) => {
    if (window.confirm(`Are you sure you want to return "${title}"?`)) {
      try {
        const res = await api.post(`/rentals/${rentalId}/return`);
        if (res.data.success) {
          const { lateFine, depositRefund } = res.data.data;
          showToast('success', 'Book Returned', `Fine: ₹${lateFine}, Refund: ₹${depositRefund}`);
          fetchRentals();
        }
      } catch (err) {
        showToast('error', '', 'Failed to return book');
      }
    }
  };

  const getStatusClass = (status) => {
    return `status-tag ${status.toLowerCase()}`;
  };

  const formatDate = (date) => new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="rentals-page-wrapper">
      <div className="container">
        <nav className="breadcrumbs">
            <Link to="/">Home</Link>
            <span>/</span>
            <span className="current">My Rentals</span>
        </nav>

        <div className="page-header">
            <h1 className="page-title">My Book Rentals</h1>
            <div className="rental-tabs-premium">
                {['all', 'active', 'returned', 'overdue'].map(tab => (
                    <button 
                        key={tab} 
                        className={activeTab === tab ? 'active' : ''} 
                        onClick={() => setActiveTab(tab)}
                    >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>
        </div>

        {loading ? (
          <div className="loading-grid">
            {[1,2,3].map(n => <div key={n} className="skeleton-rental-card"></div>)}
          </div>
        ) : rentals.length === 0 ? (
          <div className="empty-rentals">
            <BsBookHalf className="empty-icon" />
            <h3>No {activeTab !== 'all' ? activeTab : ''} rentals found</h3>
            <p>Ready to explore? Rent your next favorite book today!</p>
            <Link to="/shop?category=rent" className="explore-rentals-btn">Browse Rental Collection</Link>
          </div>
        ) : (
          <div className="rentals-grid-premium">
            {rentals.map(rental => (
              <div key={rental._id} className="rental-card-premium">
                <div className="rental-img-container">
                  <img src={rental.bookCover} alt={rental.bookTitle} />
                  <span className={getStatusClass(rental.status)}>{rental.status}</span>
                </div>
                
                <div className="rental-info-premium">
                  <div className="rental-title-row">
                    <h3>{rental.bookTitle}</h3>
                    {rental.isEbook && <span className="digital-label">E-Book</span>}
                  </div>
                  
                  <div className="rental-dates-grid">
                    <div className="date-item">
                        <BsCalendarCheck />
                        <div>
                            <span>Rent Date</span>
                            <strong>{formatDate(rental.rentalStartDate)}</strong>
                        </div>
                    </div>
                    <div className="date-item">
                        <BsClock />
                        <div>
                            <span>Due Date</span>
                            <strong>{formatDate(rental.rentalEndDate)}</strong>
                        </div>
                    </div>
                  </div>

                  <div className="rental-status-message">
                    {rental.status === 'active' && (
                      <div className={`days-badge ${rental.daysRemaining <= 2 ? 'urgent' : ''}`}>
                        {rental.daysRemaining < 0 ? `LATE BY ${Math.abs(rental.daysRemaining)} DAYS` :
                         rental.daysRemaining === 0 ? 'DUE TODAY' :
                         `${rental.daysRemaining} DAYS LEFT`}
                      </div>
                    )}
                    {rental.status === 'overdue' && (
                      <div className="overdue-msg">
                        <BsExclamationTriangle /> Overdue Fine: ₹{rental.lateFinePerDay}/day
                      </div>
                    )}
                  </div>

                  <div className="rental-actions-grid">
                    {rental.isEbook && (rental.status === 'active' || rental.status === 'overdue') && (
                      <Link 
                        to={`/reader/${rental.bookId?._id || rental.bookId}`}
                        className="read-btn-premium"
                      >
                        <BsBook /> Read Now
                      </Link>
                    )}
                    {(rental.status === 'active' || rental.status === 'overdue') && (
                      <button 
                        onClick={() => handleReturn(rental._id, rental.bookTitle)}
                        className="return-btn-premium"
                      >
                        <BsArrowRepeat /> Return Book
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export { Rentals };

