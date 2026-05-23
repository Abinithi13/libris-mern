import React, { useState, useEffect } from 'react';
import AdminLayout from '../../Components/AdminLayout/AdminLayout';
import api from '../../api/axios';
import { useToast } from '../../index';
import './AdminDashboard.css'; // Common styles
import { BsPlusLg, BsSearch, BsPencil, BsTrash } from 'react-icons/bs';

function AdminBooks() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    title: '', author: '', description: '', genre: '', price: 0,
    rentalPrice: 0, rentalDeposit: 0, isAvailableForRent: true,
    isAvailableForSale: true, stock: 0, rentalStock: 0,
    publisher: '', publicationYear: 2024, pages: 0,
    featured: false, newArrival: true, coverImage: '',
    isEbook: false, fileUrl: ''
  });

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const res = await api.get('/books', { params: { limit: 50 } }); 
      if (res.data.success) {
        setBooks(res.data.data.books);
      }
    } catch (err) {
      showToast('error', '', 'Failed to fetch books');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    try {
      const res = await api.delete(`/books/${id}`);
      if (res.data.success) {
        showToast('success', '', 'Book deleted successfully');
        fetchBooks();
      }
    } catch (err) {
      showToast('error', '', 'Failed to delete book');
    }
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setFormData({
      ...book,
      genre: Array.isArray(book.genre) ? book.genre.join(', ') : book.genre,
      isEbook: book.isEbook || false,
      fileUrl: book.fileUrl || ''
    });
    setShowModal(true);
  };

  const handleOpenAdd = () => {
    setEditingBook(null);
    setFormData({
      title: '', author: '', description: '', genre: '', price: 0,
      rentalPrice: 0, rentalDeposit: 0, isAvailableForRent: true,
      isAvailableForSale: true, stock: 10, rentalStock: 5,
      publisher: '', publicationYear: 2024, pages: 300,
      featured: false, newArrival: true, coverImage: '',
      isEbook: false, fileUrl: ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        genre: typeof formData.genre === 'string' ? formData.genre.split(',').map(g => g.trim()) : formData.genre
      };
      
      delete payload._id;
      delete payload.__v;
      delete payload.createdAt;
      delete payload.updatedAt;
      delete payload.slug;

      let res;
      if (editingBook) {
        res = await api.put(`/books/${editingBook._id}`, payload);
      } else {
        res = await api.post('/books', payload);
      }

      if (res.data.success) {
        showToast('success', '', `Book ${editingBook ? 'updated' : 'added'} successfully`);
        setShowModal(false);
        fetchBooks();
      }
    } catch (err) {
      console.error('Error saving book:', err.response?.data || err.message);
      showToast('error', '', err.response?.data?.message || 'Failed to save book');
    }
  };

  const filteredBooks = books.filter(book => 
    book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="admin-books-view">
        <header className="admin-view-header with-actions">
          <div>
            <h1>Books Management</h1>
            <p>{books.length} books in inventory</p>
          </div>
          <button className="add-btn solid-primary-btn" onClick={handleOpenAdd}>
            <BsPlusLg /> Add New Book
          </button>
        </header>

        <div className="admin-filters-bar card">
          <div className="search-box">
            <BsSearch />
            <input 
              type="text" 
              placeholder="Search by title or author..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="dashboard-section card">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Author</th>
                  <th>Price & Stock</th>
                  <th>Rental</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBooks.map(book => (
                  <tr key={book._id}>
                    <td>
                      <div className="book-cell">
                        <img src={book.coverImage} alt={book.title} className="thumb" />
                        <div className="book-info">
                          <span className="title">{book.title}</span>
                          <span className="genre-labels">
                            {book.genre.slice(0, 2).map(g => <small key={g}>{g}</small>)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>{book.author}</td>
                    <td>
                      <div className="data-info">
                        <span>₹{book.price}</span>
                        <small>{book.stock} in stock</small>
                      </div>
                    </td>
                    <td>
                      <div className="data-info">
                        <span>₹{book.rentalPrice}</span>
                        <small>{book.rentalStock} available</small>
                      </div>
                    </td>
                    <td>
                      <div className="badge-row">
                        {book.featured && <span className="admin-badge featured">Featured</span>}
                        {book.newArrival && <span className="admin-badge new">New</span>}
                        {book.isEbook && <span className="admin-badge ebook">eBook</span>}
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="icon-btn edit" onClick={() => handleEdit(book)}><BsPencil /></button>
                        <button className="icon-btn delete" onClick={() => handleDelete(book._id)}><BsTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal for Add/Edit */}
        {showModal && (
          <div className="admin-modal-overlay">
            <div className="admin-modal card">
              <header className="modal-header">
                <h2>{editingBook ? 'Edit Book' : 'Add New Book'}</h2>
                <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
              </header>
              <form onSubmit={handleSubmit} className="admin-form">
                <div className="form-grid">
                  <div className="form-group full">
                    <label>Book Title</label>
                    <input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Author</label>
                    <input value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Genres (comma separated)</label>
                    <input value={formData.genre} onChange={e => setFormData({...formData, genre: e.target.value})} required />
                  </div>
                  <div className="form-group full">
                    <label>Description</label>
                    <textarea rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Sale Price (₹)</label>
                    <input type="number" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} />
                  </div>
                  <div className="form-group">
                    <label>Stock</label>
                    <input type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} />
                  </div>
                  <div className="form-group">
                    <label>Rental Price (₹)</label>
                    <input type="number" value={formData.rentalPrice} onChange={e => setFormData({...formData, rentalPrice: Number(e.target.value)})} />
                  </div>
                  <div className="form-group">
                    <label>Rental Stock</label>
                    <input type="number" value={formData.rentalStock} onChange={e => setFormData({...formData, rentalStock: Number(e.target.value)})} />
                  </div>
                  <div className="form-group full">
                    <label>Cover Image URL</label>
                    <input value={formData.coverImage} onChange={e => setFormData({...formData, coverImage: e.target.value})} placeholder="https://example.com/image.jpg" />
                  </div>
                  
                  {/* Digital Content Section */}
                  <div className="form-group full form-divider">
                    <hr />
                    <h3>Digital Content (Secure Reader)</h3>
                  </div>
                  <div className="form-group checkbox-group">
                    <label className="checkbox-label">
                      <input 
                        type="checkbox" 
                        checked={formData.isEbook} 
                        onChange={e => setFormData({...formData, isEbook: e.target.checked})} 
                      />
                      Mark as eBook (Enables reader)
                    </label>
                  </div>
                  {formData.isEbook && (
                    <div className="form-group full">
                      <label>Secure PDF URL (S3 or Google Storage link)</label>
                      <input 
                        value={formData.fileUrl} 
                        onChange={e => setFormData({...formData, fileUrl: e.target.value})} 
                        placeholder="https://bucket.s3.amazonaws.com/book.pdf"
                        required={formData.isEbook}
                      />
                      <small style={{color: '#888'}}>This link is hidden from users and served via secure stream.</small>
                    </div>
                  )}
                </div>
                <div className="form-footer">
                  <button type="button" className="outline-btn" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="solid-success-btn">Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export { AdminBooks };
