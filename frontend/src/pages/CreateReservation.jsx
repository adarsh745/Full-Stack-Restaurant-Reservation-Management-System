import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, Users as UsersIcon, Clock, ArrowRight, AlertCircle } from 'lucide-react';

const CreateReservation = () => {
  const [formData, setFormData] = useState({
    reservationDate: new Date().toISOString().split('T')[0],
    startTime: '19:00',
    numberOfGuests: 2,
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post('/api/reservations', formData);
      
      // Show success message with table details
      const tableInfo = response.data.reservation?.tableNumber 
        ? ` at Table ${response.data.reservation.tableNumber}` 
        : '';
      toast.success(response.data.message || `Table booked successfully${tableInfo}!`);
      
      navigate('/reservations/my');
    } catch (error) {
      const errorData = error.response?.data;
      
      // Display main error message
      const mainMessage = errorData?.message || 'Failed to book table';
      
      // If there are additional details or suggestions, show them
      if (errorData?.details) {
        toast.error(
          <div className="space-y-1">
            <div className="font-semibold">{mainMessage}</div>
            <div className="text-sm">{errorData.details}</div>
            {errorData.suggestions && (
              <div className="text-sm mt-2 font-medium text-orange-600">
                💡 {errorData.suggestions}
              </div>
            )}
          </div>,
          { duration: 6000 } // Show longer for detailed messages
        );
      } else {
        toast.error(mainMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = new Date().toISOString().split('T')[0];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-gray-900">Book a Table</h1>
        <p className="text-gray-500 mt-2">Reserve your spot in just a few clicks.</p>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">Date</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary-500 transition-colors">
                  <Calendar size={18} />
                </div>
                <input
                  type="date"
                  required
                  min={minDate}
                  className="input-field pl-11"
                  value={formData.reservationDate}
                  onChange={(e) => setFormData({ ...formData, reservationDate: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">Time Slot</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary-500 transition-colors">
                  <Clock size={18} />
                </div>
                <select
                  required
                  className="input-field pl-11 appearance-none"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                >
                  <option value="12:00">12:00 PM (Lunch)</option>
                  <option value="13:00">01:00 PM</option>
                  <option value="14:00">02:00 PM</option>
                  <option value="18:00">06:00 PM (Dinner)</option>
                  <option value="19:00">07:00 PM</option>
                  <option value="20:00">08:00 PM</option>
                  <option value="21:00">09:00 PM</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">Number of Guests</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary-500 transition-colors">
                <UsersIcon size={18} />
              </div>
              <input
                type="number"
                required
                min="1"
                max="20"
                className="input-field pl-11"
                placeholder="How many people?"
                value={formData.numberOfGuests}
                onChange={(e) => setFormData({ ...formData, numberOfGuests: e.target.value })}
              />
            </div>
            <p className="mt-2 text-xs text-gray-400 flex items-center gap-1">
              <AlertCircle size={12} />
              Reservations for more than 20 people require a phone call.
            </p>
          </div>

          <div className="bg-primary-50 p-6 rounded-2xl border border-primary-100">
            <h3 className="text-sm font-bold text-primary-800 mb-2 uppercase tracking-wider">Booking Preference</h3>
            <p className="text-sm text-primary-600 leading-relaxed">
              We'll automatically assign the best available table for your group. 
              The reservation lasts for 2 hours from the start time.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full py-4 text-lg font-bold"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Confirm Reservation
                <ArrowRight size={20} className="ml-2" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateReservation;
