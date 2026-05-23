import React, { useState, useEffect } from 'react';
import AdminLayout from '../../Components/AdminLayout/AdminLayout';
import api from '../../api/axios';
import { useToast } from '../../index';
import { FiPlus, FiTrash2, FiToggleLeft, FiToggleRight, FiTruck, FiMapPin, FiMail, FiPhone } from 'react-icons/fi';

export const AdminDelivery = () => {
  const [pincodes, setPincodes] = useState([]);
  const [staff, setStaff] = useState([]);
  const [newPincode, setNewPincode] = useState({ code: '', city: '', state: '' });
  const [newStaff, setNewStaff] = useState({ name: '', email: '', password: '', phone: '' });
  const [activeTab, setActiveTab] = useState('pincodes');
  const { showToast } = useToast();

  useEffect(() => {
    fetchPincodes();
    fetchStaff();
  }, []);

  const fetchPincodes = async () => {
    try {
      const res = await api.get('/pincodes');
      if (res.data.success) setPincodes(res.data.data);
    } catch (err) {
      console.error('Failed to fetch pincodes');
    }
  };

  const fetchStaff = async () => {
    try {
      const res = await api.get('/delivery/staff'); // Note: I need to add this admin route to backend
      if (res.data.success) setStaff(res.data.data);
    } catch (err) {
      console.error('Failed to fetch staff');
    }
  };

  const handleAddPincode = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/pincodes', newPincode);
      if (res.data.success) {
        showToast('Pincode added successfully', 'success');
        setNewPincode({ code: '', city: '', state: '' });
        fetchPincodes();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add pincode', 'error');
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/delivery/staff', newStaff); // Note: I need to add this admin route
      if (res.data.success) {
        showToast('Delivery staff created', 'success');
        setNewStaff({ name: '', email: '', password: '', phone: '' });
        fetchStaff();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create staff', 'error');
    }
  };

  const handleDeleteStaff = async (id) => {
    if (!window.confirm('Delete this delivery staff?')) return;
    try {
      const res = await api.delete(`/delivery/staff/${id}`);
      if (res.data.success) {
        showToast('Staff member deleted', 'success');
        fetchStaff();
      }
    } catch (err) {
      showToast('Delete failed', 'error');
    }
  };

  const togglePincode = async (id) => {
    try {
      await api.put(`/pincodes/${id}/toggle`);
      fetchPincodes();
    } catch (err) {
      showToast('Toggle failed', 'error');
    }
  };

  const deletePincode = async (id) => {
    if (!window.confirm('Remove this pincode?')) return;
    try {
      await api.delete(`/pincodes/${id}`);
      fetchPincodes();
      showToast('Pincode removed', 'success');
    } catch (err) {
      showToast('Delete failed', 'error');
    }
  };

  return (
    <AdminLayout>
      <div className="p-6">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Delivery Management</h1>
          <p className="text-slate-500">Manage serviceable areas and delivery personnel</p>
        </header>

        {/* Tabs */}
        <div className="flex space-x-4 mb-8 border-b border-slate-200">
          <button 
            onClick={() => setActiveTab('pincodes')}
            className={`pb-4 px-2 text-sm font-semibold transition-all ${activeTab === 'pincodes' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Serviceable Pincodes
          </button>
          <button 
            onClick={() => setActiveTab('staff')}
            className={`pb-4 px-2 text-sm font-semibold transition-all ${activeTab === 'staff' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Delivery Staff
          </button>
        </div>

        {activeTab === 'pincodes' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Add Pincode Form */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm h-fit">
              <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                <FiPlus className="mr-2" /> Add New Area
              </h2>
              <form onSubmit={handleAddPincode} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Pincode</label>
                  <input 
                    type="text" 
                    maxLength="6"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="6-digit code"
                    value={newPincode.code}
                    onChange={(e) => setNewPincode({...newPincode, code: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">City</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="City name"
                    value={newPincode.city}
                    onChange={(e) => setNewPincode({...newPincode, city: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">State</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="State name"
                    value={newPincode.state}
                    onChange={(e) => setNewPincode({...newPincode, state: e.target.value})}
                    required
                  />
                </div>
                <button type="submit" className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all">
                  Add Pincode
                </button>
              </form>
            </div>

            {/* Pincodes List */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Pincode</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">City/State</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-center">Serviceable</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {pincodes.map((pin) => (
                    <tr key={pin._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900">{pin.code}</td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-900">{pin.city}</p>
                        <p className="text-xs text-slate-500">{pin.state}</p>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button onClick={() => togglePincode(pin._id)}>
                          {pin.isServiceable ? (
                            <FiToggleRight className="h-6 w-6 text-emerald-500" />
                          ) : (
                            <FiToggleLeft className="h-6 w-6 text-slate-300" />
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => deletePincode(pin._id)}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {pincodes.length === 0 && (
                    <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-400">No pincodes added yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Add Staff Form */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm h-fit">
              <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                <FiTruck className="mr-2" /> Register Staff
              </h2>
              <form onSubmit={handleAddStaff} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Full Name</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Enter name"
                    value={newStaff.name}
                    onChange={(e) => setNewStaff({...newStaff, name: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Email</label>
                  <input 
                    type="email" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="email@libris.com"
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({...newStaff, email: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Password</label>
                  <input 
                    type="password" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Min 6 characters"
                    value={newStaff.password}
                    onChange={(e) => setNewStaff({...newStaff, password: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Phone</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Phone number"
                    value={newStaff.phone}
                    onChange={(e) => setNewStaff({...newStaff, phone: e.target.value})}
                    required
                  />
                </div>
                <button type="submit" className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all">
                  Register Staff
                </button>
              </form>
            </div>

            {/* Staff List */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6">
                 {staff.map((s) => (
                   <div key={s._id} className="p-4 border border-slate-100 rounded-2xl bg-slate-50/50">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="bg-primary-600 text-white h-10 w-10 rounded-full flex items-center justify-center font-bold">
                            {s.name.charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-900">{s.name}</h3>
                            <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded uppercase font-bold">{s.status}</span>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleDeleteStaff(s._id)}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                     <div className="space-y-2 text-sm text-slate-600">
                       <p className="flex items-center"><FiMail className="mr-2" /> {s.email}</p>
                       <p className="flex items-center"><FiPhone className="mr-2" /> {s.phone}</p>
                     </div>
                   </div>
                 ))}
                 {staff.length === 0 && (
                   <div className="col-span-2 py-10 text-center text-slate-400">No delivery staff registered</div>
                 )}
               </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
