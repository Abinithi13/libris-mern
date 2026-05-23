import React, { useState } from 'react';
import './ReaderModal.css';

function ReaderModal({ isOpen, onClose, book }) {
  const [iframeLoading, setIframeLoading] = useState(true);

  if (!isOpen || !book) return null;

  return (
    <div className="reader-modal-overlay">
      <div className="reader-modal-container">
        <div className="reader-modal-header">
          <div className="reader-modal-title">
            <h3>{book.title}</h3>
            <span className="secure-badge">🔒 Secure Viewing</span>
          </div>
          <button className="close-modal-btn" onClick={onClose}>&times;</button>
        </div>
        <div className="reader-modal-body">
            {iframeLoading && (
                <div className="modal-loader-overlay">
                    <div className="spinner"></div>
                    <p>Loading Secure Document...</p>
                </div>
            )}
            <div className="modal-secure-overlay" onContextMenu={(e) => e.preventDefault()}></div>
            <iframe
                src={book.fileUrl.includes('google.com') ? book.fileUrl : `${book.fileUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                title={book.title}
                className="modal-reader-frame"
                frameBorder="0"
                onLoad={() => setIframeLoading(false)}
            ></iframe>
        </div>
        <div className="reader-modal-footer">
            <p>Digital Rights Management Protected • Authorized Access Only</p>
            {!iframeLoading && (
               <a href={book.fileUrl} className="fallback-link">
                 Trouble reading? Open in this tab
               </a>
            )}
        </div>
      </div>
    </div>
  );
}

export default ReaderModal;
