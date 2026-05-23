import React, { useState, useEffect } from 'react';
import { FiX, FiCalendar, FiClock, FiCheckCircle, FiInfo, FiPercent } from 'react-icons/fi';
import api from '../../api/axios';
import { useToast, useUserLogin } from '../../index';

export const RentalModal = ({ book, onClose, onRented }) => {
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [duration, setDuration] = useState(7);
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pricingRules, setPricingRules] = useState([]);
  const { showToast } = useToast();
  const { user } = useUserLogin();

  useEffect(() => {
    fetchPricingRules();
  }, []);

  useEffect(() => {
    if (startDate && duration) {
        checkAvailability();
    }
  }, [startDate, duration]);

  const fetchPricingRules = async () => {
    try {
      const res = await api.get('/pricing');
      if (res.data.success) {
        setPricingRules(res.data.data.filter(r => r.type === 'rental_duration' && r.isActive).sort((a, b) => a.threshold - b.threshold));
      }
    } catch (err) {}
  };

  const checkAvailability = async () => {
    setLoading(true);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + parseInt(duration));
    
    try {
      const res = await api.post('/rentals/check-availability', {
        bookId: book._id,
        startDate,
        endDate: endDate.toISOString().split('T')[0]
      });
      if (res.data.success) {
        setAvailability(res.data.data);
      }
    } catch (err) {
      showToast('Error checking availability', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRent = async () => {
    if (!availability?.available) return;
    
    setLoading(true);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + parseInt(duration));

    try {
      const res = await api.post('/rentals/create-payment-order', {
        bookId: book._id,
        startDate,
        endDate: endDate.toISOString().split('T')[0]
      });
      
      if (res.data.success) {
        const orderData = res.data.data;
        
        // Check if we should use mock or real Razorpay
        if (orderData.key === 'rzp_test_your_key_id') {
            const verifyRes = await api.post('/rentals/verify-payment', {
                razorpayOrderId: orderData.razorpayOrderId,
                razorpayPaymentId: 'pay_mock_' + Date.now(),
                razorpaySignature: 'sig_mock_' + Date.now(),
                bookId: book._id,
                startDate,
                endDate: endDate.toISOString().split('T')[0]
            });

            if (verifyRes.data.success) {
                showToast('Book rented successfully!', 'success');
                onRented();
                onClose();
            }
            return;
        }

        // Real Razorpay Flow
        const options = {
            key: orderData.key,
            amount: orderData.amount,
            currency: orderData.currency,
            name: 'Libris Rental',
            description: `Renting ${book.title} for ${duration} days`,
            order_id: orderData.razorpayOrderId,
            handler: async (response) => {
                try {
                    const verifyRes = await api.post('/rentals/verify-payment', {
                        razorpayOrderId: orderData.razorpayOrderId,
                        razorpayPaymentId: response.razorpay_payment_id,
                        razorpaySignature: response.razorpay_signature,
                        bookId: book._id,
                        startDate,
                        endDate: endDate.toISOString().split('T')[0]
                    });

                    if (verifyRes.data.success) {
                        showToast('Book rented successfully!', 'success');
                        onRented();
                        onClose();
                    }
                } catch (err) {
                    showToast(err.response?.data?.message || 'Payment verification failed', 'error');
                }
            },
            prefill: {
                name: user?.name,
                email: user?.email
            },
            theme: {
                color: '#f59e0b'
            }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Rental failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getDiscountForDays = (days) => {
    const rule = [...pricingRules].reverse().find(r => days >= r.threshold);
    return rule ? rule.discount : 0;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="relative p-8 border-b border-slate-100">
          <button onClick={onClose} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-full transition-all">
            <FiX size={24} />
          </button>
          <div className="flex items-center space-x-4">
            <div className="bg-amber-50 p-3 rounded-2xl">
              <FiCalendar className="text-amber-600 h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Rent this Book</h2>
              <p className="text-slate-500">Choose your duration and get better prices</p>
            </div>
          </div>
        </div>

        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Form */}
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Start Date</label>
              <div className="relative">
                <input 
                  type="date" 
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all font-medium"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
                <FiClock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Rental Duration</label>
              <div className="grid grid-cols-2 gap-3">
                {[7, 15, 30, 45].map((days) => {
                    const discount = getDiscountForDays(days);
                    return (
                        <button 
                            key={days}
                            onClick={() => setDuration(days)}
                            className={`relative p-4 border-2 rounded-2xl transition-all text-left ${duration === days ? 'border-amber-500 bg-amber-50/50' : 'border-slate-100 hover:border-slate-200 bg-white'}`}
                        >
                            <span className="block text-sm font-bold text-slate-900">{days} Days</span>
                            {discount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                                    -{discount}%
                                </span>
                            )}
                            <span className="block text-[10px] text-slate-500 mt-1 uppercase font-medium">Plan</span>
                        </button>
                    )
                })}
              </div>
            </div>
          </div>

          {/* Pricing Summary */}
          <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 flex flex-col">
            <h3 className="font-bold text-slate-900 mb-4">Pricing Breakdown</h3>
            
            <div className="flex-1 space-y-3">
                <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Base Rent ({duration} days)</span>
                    <span className="text-slate-900 font-semibold">₹{availability?.originalRentalCost || 0}</span>
                </div>
                {availability?.discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-emerald-600">
                        <span className="flex items-center"><FiPercent className="mr-1" /> Duration Discount</span>
                        <span className="font-semibold">-₹{availability.discountAmount}</span>
                    </div>
                )}
                <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Refundable Deposit</span>
                    <span className="text-slate-900 font-semibold">₹{book.rentalDeposit}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-slate-500">GST (5%)</span>
                    <span className="text-slate-900 font-semibold">₹{availability?.gstAmount || 0}</span>
                </div>
                
                <div className="pt-4 border-t border-slate-200 mt-4">
                    <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-900">Total Payable</span>
                        <span className="text-2xl font-black text-slate-900">₹{availability?.totalCharge || 0}</span>
                    </div>
                </div>
            </div>

            <div className="mt-6">
                {availability?.available === false ? (
                    <div className="bg-rose-50 text-rose-600 p-3 rounded-xl text-xs flex items-center mb-4">
                        <FiInfo className="mr-2 h-4 w-4 shrink-0" />
                        <span>{availability.message}</span>
                    </div>
                ) : (
                    <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl text-xs flex items-center mb-4">
                        <FiCheckCircle className="mr-2 h-4 w-4 shrink-0" />
                        <span>Available for selected dates</span>
                    </div>
                )}
                
                <button 
                  disabled={!availability?.available || loading}
                  onClick={handleRent}
                  className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all ${availability?.available && !loading ? 'bg-slate-900 hover:bg-slate-800 shadow-slate-200' : 'bg-slate-300 cursor-not-allowed shadow-none'}`}
                >
                    {loading ? 'Processing...' : 'Proceed to Rent'}
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
