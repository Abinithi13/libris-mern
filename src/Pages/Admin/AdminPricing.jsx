import React, { useState, useEffect } from 'react';
import AdminLayout from '../../Components/AdminLayout/AdminLayout';
import api from '../../api/axios';
import { useToast } from '../../index';
import { FiPlus, FiTrash2, FiToggleLeft, FiToggleRight, FiPercent, FiLayers, FiCalendar, FiClock } from 'react-icons/fi';

export const AdminPricing = () => {
  const [configs, setConfigs] = useState([]);
  const [newConfig, setNewConfig] = useState({ name: '', type: 'bulk_quantity', threshold: '', discount: '' });
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    fetchConfigs();
  }, []);

  const fetchConfigs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/pricing');
      if (res.data.success) {
        setConfigs(res.data.data);
      }
    } catch (err) {
      showToast('Failed to fetch pricing rules', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddConfig = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/pricing', newConfig);
      if (res.data.success) {
        showToast('Pricing rule added', 'success');
        setNewConfig({ name: '', type: 'bulk_quantity', threshold: '', discount: '' });
        fetchConfigs();
      }
    } catch (err) {
      showToast('Failed to add rule', 'error');
    }
  };

  const toggleStatus = async (config) => {
    try {
      await api.put(`/pricing/${config._id}`, { isActive: !config.isActive });
      fetchConfigs();
    } catch (err) {
      showToast('Update failed', 'error');
    }
  };

  const deleteConfig = async (id) => {
    if (!window.confirm('Delete this rule?')) return;
    try {
      await api.delete(`/pricing/${id}`);
      showToast('Rule deleted', 'success');
      fetchConfigs();
    } catch (err) {
      showToast('Delete failed', 'error');
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'bulk_quantity': return <FiLayers className="text-blue-500" />;
      case 'bulk_amount': return <FiPercent className="text-emerald-500" />;
      case 'rental_duration': return <FiCalendar className="text-amber-500" />;
      default: return <FiClock />;
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'bulk_quantity': return 'Bulk Quantity (Units)';
      case 'bulk_amount': return 'Bulk Amount (₹)';
      case 'rental_duration': return 'Rental Duration (Days)';
      default: return type;
    }
  };

  return (
    <AdminLayout>
      <div className="p-6">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Pricing & Discounts</h1>
          <p className="text-slate-500">Manage bulk buy offers and rental duration discounts</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Form */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm h-fit">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
              <FiPlus className="mr-2" /> New Rule
            </h2>
            <form onSubmit={handleAddConfig} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Rule Name</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g. Summer Special"
                  value={newConfig.name}
                  onChange={(e) => setNewConfig({...newConfig, name: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Offer Type</label>
                <select 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                  value={newConfig.type}
                  onChange={(e) => setNewConfig({...newConfig, type: e.target.value})}
                >
                  <option value="bulk_quantity">Bulk Quantity</option>
                  <option value="bulk_amount">Bulk Amount</option>
                  <option value="rental_duration">Rental Duration</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Threshold</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder={newConfig.type === 'bulk_amount' ? 'Amount ₹' : 'Value'}
                    value={newConfig.threshold}
                    onChange={(e) => setNewConfig({...newConfig, threshold: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Discount %</label>
                  <input 
                    type="number" 
                    max="100"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="%"
                    value={newConfig.discount}
                    onChange={(e) => setNewConfig({...newConfig, discount: e.target.value})}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all">
                Create Rule
              </button>
            </form>
          </div>

          {/* Rules List */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            {loading ? (
                <div className="p-10 text-center text-slate-400">Loading rules...</div>
            ) : (
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Rule</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Type</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-center">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {configs.map((config) => (
                            <tr key={config._id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4">
                                    <p className="font-bold text-slate-900">{config.name}</p>
                                    <p className="text-xs text-slate-500">
                                        Min {config.threshold} {config.type === 'bulk_amount' ? '₹' : (config.type === 'rental_duration' ? 'days' : 'units')} → 
                                        <span className="ml-1 text-emerald-600 font-bold">{config.discount}% Off</span>
                                    </p>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-2 text-sm text-slate-600">
                                        {getTypeIcon(config.type)}
                                        <span>{getTypeLabel(config.type)}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <button onClick={() => toggleStatus(config)}>
                                        {config.isActive ? (
                                            <FiToggleRight className="h-6 w-6 text-emerald-500" />
                                        ) : (
                                            <FiToggleLeft className="h-6 w-6 text-slate-300" />
                                        )}
                                    </button>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button 
                                        onClick={() => deleteConfig(config._id)}
                                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                                    >
                                        <FiTrash2 />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {configs.length === 0 && (
                            <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-400">No pricing rules defined</td></tr>
                        )}
                    </tbody>
                </table>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
