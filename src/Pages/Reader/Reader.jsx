
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf/dist/esm/entry.webpack';
import { BsArrowLeft } from 'react-icons/bs';
import { VscRefresh } from 'react-icons/vsc';
import api from '../../api/axios';
import { useToast } from '../../index';
import './Reader.css';

function Reader() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [book, setBook] = useState(null);
  const [pdfData, setPdfData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);

  useEffect(() => {
    const checkAccessAndFetch = async () => {
      try {
        setLoading(true);
        // 1. Check access and get metadata
        const res = await api.get(`/books/${id}/access`);
        if (res.data.success && res.data.data.hasAccess) {
          setBook(res.data.data.book);
          
          // 2. Fetch the PDF as a Blob from the secure streaming route
          const fileRes = await api.get(`/books/${id}/view`, {
            responseType: 'blob'
          });
          const fileUrl = URL.createObjectURL(fileRes.data);
          setPdfData(fileUrl);
        } else {
          showToast('error', '', 'Access denied. Please purchase or rent this book.');
          navigate(`/shop/${id}`);
        }
      } catch (err) {
        showToast('error', '', 'Failed to load reader. Check if you have stable internet.');
        navigate('/shop');
      } finally {
        setLoading(false);
      }
    };
    checkAccessAndFetch();

    // Cleanup URL
    return () => {
      if (pdfData) URL.revokeObjectURL(pdfData);
    };
  }, [id, navigate, showToast]);

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
  };

  const changePage = (offset) => {
    setPageNumber(prevPageNumber => {
      const next = prevPageNumber + offset;
      if (next < 1) return 1;
      if (next > numPages) return numPages;
      return next;
    });
  };

  const zoom = (delta) => {
    setScale(prev => Math.min(Math.max(prev + delta, 0.5), 2.5));
  };

  if (loading) return (
    <div className="reader-loading">
      <div className="loader-orbit">
        <div className="orbit-point"></div>
      </div>
      <p>Initializing Secure Environment...</p>
      <small>Protecting your digital content</small>
    </div>
  );
  
  if (!book || !pdfData) return null;

  const ProfessionalError = () => (
    <div className="reader-error-state">
      <div className="error-icon">⚠️</div>
      <h2>Secure Reader Error</h2>
      <p>We encountered a problem while decrypting your eBook content. This could be due to a slow connection or a temporary server issue.</p>
      <div className="error-actions">
        <button onClick={() => window.location.reload()} className="solid-primary-btn">
          <VscRefresh /> Retry Loading
        </button>
        <button onClick={() => navigate(-1)} className="outline-primary-btn">
          <BsArrowLeft /> Go Back
        </button>
      </div>
      <div className="error-support">
        Need help? <a href="/profile">Contact support</a>
      </div>
    </div>
  );

  return (
    <div className="reader-container" onContextMenu={(e) => e.preventDefault()}>
      <div className="reader-header">
        <div className="header-left">
          <button onClick={() => navigate(-1)} className="back-btn">← Exit</button>
          <div className="book-meta">
            <h3>{book.title}</h3>
            <span className="secure-badge">DRM Protected</span>
          </div>
        </div>

        <div className="reader-controls">
          <button onClick={() => changePage(-1)} disabled={pageNumber <= 1} className="nav-btn">Prev</button>
          <span className="page-info">
            Page {pageNumber} of {numPages || '--'}
          </span>
          <button onClick={() => changePage(1)} disabled={pageNumber >= numPages} className="nav-btn">Next</button>
          <div className="divider"></div>
          <button onClick={() => zoom(-0.2)} className="zoom-btn">-</button>
          <span className="zoom-info">{Math.round(scale * 100)}%</span>
          <button onClick={() => zoom(0.2)} className="zoom-btn">+</button>
        </div>

        <div className="header-right">
          <div className="reader-privacy-note">Private Mode</div>
        </div>
      </div>

      <div className="reader-body">
        <div className="pdf-wrapper">
          <Document
            file={pdfData}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={<div className="document-loading">Verifying Licenses...</div>}
            error={<ProfessionalError />}
            className="pdf-document"
          >
            <Page 
              pageNumber={pageNumber} 
              scale={scale} 
              renderTextLayer={false}
              renderAnnotationLayer={false}
              className="pdf-page"
            />
          </Document>
        </div>
      </div>

      <div className="reader-footer">
        <p>© {new Date().getFullYear()} Libris Bookstore - Digital Rights Management (DRM) Verified Content. Printing and downloads are disabled.</p>
      </div>
    </div>
  );
}

export { Reader };
