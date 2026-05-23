import React, { useState, useEffect } from 'react';
import { useUserLogin, useToast } from '../../index';
import { BsPerson, BsGeoAlt, BsShieldLock, BsPencil, BsPlus, BsTrash, BsCheckCircleFill } from "react-icons/bs";
import api from '../../api/axios';
import './Profile.css';

function Profile() {
  const { user, refreshUser } = useUserLogin();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('general');
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '' });
  
  const [addressForm, setAddressForm] = useState({
    street: '', city: '', state: '', pincode: '', label: 'Home', isDefault: false
  });
  const [showAddrForm, setShowAddrForm] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/user/profile');
      if (res.data.success) {
        setProfile(res.data.data);
        setFormData({ name: res.data.data.name, phone: res.data.data.phone || '' });
      }
    } catch (err) {
      showToast('error', '', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/user/profile', formData);
      if (res.data.success) {
        setProfile(res.data.data);
        setIsEditing(false);
        refreshUser();
        showToast('success', '', 'Profile updated successfully');
      }
    } catch (err) {
      showToast('error', '', 'Failed to update profile');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/user/address', addressForm);
      if (res.data.success) {
        setProfile({ ...profile, addresses: res.data.data });
        setShowAddrForm(false);
        setAddressForm({ street: '', city: '', state: '', pincode: '', label: 'Home', isDefault: false });
        showToast('success', '', 'Address added successfully');
      }
    } catch (err) {
      showToast('error', '', 'Failed to add address');
    }
  };

  const deleteAddress = async (index) => {
    try {
        const res = await api.delete(`/user/address/${index}`);
        if(res.data.success) {
            setProfile({...profile, addresses: res.data.data});
            showToast('success', '', 'Address removed');
        }
    } catch (err) {
        showToast('error', '', 'Failed to remove address');
    }
  }

  if (loading) return <div className="container"><h2>Loading Profile...</h2></div>;

  return (
    <div className="profile-page-wrapper">
      <div className="container profile-layout">
        {/* Profile Sidebar */}
        <aside className="profile-sidebar">
          <div className="profile-card-mini">
            <div className="avatar-large">
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <div className="profile-meta">
              <h3>{profile.name}</h3>
              <p>{profile.email}</p>
            </div>
          </div>

          <nav className="profile-nav">
            <button className={activeTab === 'general' ? 'active' : ''} onClick={() => setActiveTab('general')}>
              <BsPerson /> Personal Info
            </button>
            <button className={activeTab === 'addresses' ? 'active' : ''} onClick={() => setActiveTab('addresses')}>
              <BsGeoAlt /> My Addresses
            </button>
            <button className={activeTab === 'security' ? 'active' : ''} onClick={() => setActiveTab('security')}>
              <BsShieldLock /> Security
            </button>
          </nav>
        </aside>

        {/* Profile Content */}
        <main className="profile-content">
          {activeTab === 'general' && (
            <section className="profile-section-card">
              <div className="section-header">
                <h2>Personal Information</h2>
                <button className="edit-toggle-btn" onClick={() => setIsEditing(!isEditing)}>
                  {isEditing ? 'Cancel' : <><BsPencil /> Edit</>}
                </button>
              </div>

              {isEditing ? (
                <form onSubmit={handleUpdateProfile} className="profile-edit-form">
                  <div className="input-grid">
                    <div className="input-group">
                      <label>Full Name</label>
                      <input 
                        type="text" 
                        value={formData.name} 
                        onChange={(e) => setFormData({...formData, name: e.target.value})} 
                        required 
                      />
                    </div>
                    <div className="input-group">
                      <label>Phone Number</label>
                      <input 
                        type="text" 
                        value={formData.phone} 
                        onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                        placeholder="Not provided"
                      />
                    </div>
                  </div>
                  <button type="submit" className="save-profile-btn">Save Changes</button>
                </form>
              ) : (
                <div className="info-grid">
                  <div className="info-item">
                    <span>Full Name</span>
                    <p>{profile.name}</p>
                  </div>
                  <div className="info-item">
                    <span>Email Address</span>
                    <p>{profile.email}</p>
                  </div>
                  <div className="info-item">
                    <span>Phone Number</span>
                    <p>{profile.phone || 'Not provided'}</p>
                  </div>
                  <div className="info-item">
                    <span>Role</span>
                    <p className="role-tag">{profile.role}</p>
                  </div>
                </div>
              )}
            </section>
          )}

          {activeTab === 'addresses' && (
            <section className="profile-section-card">
              <div className="section-header">
                <h2>My Addresses</h2>
                <button className="add-address-btn" onClick={() => setShowAddrForm(!showAddrForm)}>
                  <BsPlus /> Add New
                </button>
              </div>

              {showAddrForm && (
                <form onSubmit={handleAddAddress} className="new-address-form">
                  <div className="input-grid">
                    <div className="input-group">
                      <label>Label</label>
                      <input placeholder="Home, Work, etc." value={addressForm.label} onChange={(e) => setAddressForm({...addressForm, label: e.target.value})} />
                    </div>
                    <div className="input-group">
                      <label>Street Address</label>
                      <input placeholder="Street, Building, Area" value={addressForm.street} onChange={(e) => setAddressForm({...addressForm, street: e.target.value})} required />
                    </div>
                    <div className="input-group">
                      <label>City</label>
                      <input placeholder="City" value={addressForm.city} onChange={(e) => setAddressForm({...addressForm, city: e.target.value})} required />
                    </div>
                    <div className="input-group">
                      <label>State</label>
                      <input placeholder="State" value={addressForm.state} onChange={(e) => setAddressForm({...addressForm, state: e.target.value})} required />
                    </div>
                    <div className="input-group">
                      <label>Pincode</label>
                      <input placeholder="6-digit Pincode" value={addressForm.pincode} onChange={(e) => setAddressForm({...addressForm, pincode: e.target.value})} required />
                    </div>
                  </div>
                  <label className="default-checkbox">
                    <input type="checkbox" checked={addressForm.isDefault} onChange={(e) => setAddressForm({...addressForm, isDefault: e.target.checked})} />
                    <span>Set as default address</span>
                  </label>
                  <div className="form-actions">
                    <button type="submit" className="save-addr-btn">Save Address</button>
                    <button type="button" className="cancel-btn" onClick={() => setShowAddrForm(false)}>Cancel</button>
                  </div>
                </form>
              )}

              <div className="addresses-grid">
                {profile.addresses.length === 0 ? (
                  <div className="empty-state">No addresses saved yet.</div>
                ) : (
                  profile.addresses.map((addr, idx) => (
                    <div key={idx} className={`address-card-premium ${addr.isDefault ? 'is-default' : ''}`}>
                      <div className="addr-header">
                        <span className="addr-tag">{addr.label}</span>
                        {addr.isDefault && <BsCheckCircleFill className="default-icon" />}
                      </div>
                      <div className="addr-body">
                        <p className="addr-street">{addr.street}</p>
                        <p className="addr-city">{addr.city}, {addr.state} - {addr.pincode}</p>
                      </div>
                      <div className="addr-actions">
                        <button className="delete-addr-btn" onClick={() => deleteAddress(idx)}>
                          <BsTrash /> Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {activeTab === 'security' && (
            <section className="profile-section-card">
              <div className="section-header">
                <h2>Security Settings</h2>
              </div>
              <div className="security-options">
                <div className="security-item">
                  <div className="security-info">
                    <strong>Change Password</strong>
                    <p>Update your password to keep your account secure</p>
                  </div>
                  <button className="outline-btn">Update</button>
                </div>
                <div className="security-item">
                  <div className="security-info">
                    <strong>Two-Factor Authentication</strong>
                    <p>Add an extra layer of security to your account</p>
                  </div>
                  <button className="outline-btn">Enable</button>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export { Profile };

