import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, Trash2, Users, Table as TableIcon, Info } from 'lucide-react';

const AdminTables = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({ tableNumber: '', capacity: '' });

  const fetchTables = async () => {
    try {
      const { data } = await axios.get('/api/tables');
      setTables(data);
    } catch (err) {
      toast.error('Failed to load tables');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/tables', formData);
      toast.success('Table added successfully');
      setFormData({ tableNumber: '', capacity: '' });
      setShowAddForm(false);
      fetchTables();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add table');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this table? This will affect future bookings.')) return;
    try {
      await axios.delete(`/api/tables/${id}`);
      toast.success('Table deleted');
      fetchTables();
    } catch (err) {
      toast.error('Failed to delete table');
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Table Management</h1>
          <p className="text-gray-500 mt-1">Configure restaurant seating and capacity.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn btn-primary gap-2"
        >
          <Plus size={20} />
          Add New Table
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white p-8 rounded-3xl border border-primary-100 shadow-xl shadow-primary-500/5 mb-10 animate-in fade-in slide-in-from-top-4">
          <h2 className="text-lg font-bold mb-6">Add Table Details</h2>
          <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-6">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Table Number</label>
              <input
                type="number"
                required
                className="input-field"
                placeholder="e.g. 101"
                value={formData.tableNumber}
                onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
              />
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Capacity</label>
              <input
                type="number"
                required
                min="1"
                className="input-field"
                placeholder="Number of seats"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
              />
            </div>
            <div className="flex gap-3">
              <button type="submit" className="btn btn-primary px-8">Create Table</button>
              <button 
                type="button" 
                onClick={() => setShowAddForm(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 mb-10 flex gap-4">
        <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-white shrink-0">
          <Info size={20} />
        </div>
        <div>
          <h3 className="font-bold text-blue-900">Seeding Rule</h3>
          <p className="text-sm text-blue-700 mt-1">
            Table numbers must be unique. Capacity affects which groups can be assigned to the table.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-20">
            <div className="inline-block w-8 h-8 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
          </div>
        ) : tables.length === 0 ? (
          <div className="col-span-full text-center py-20 text-gray-500">
            No tables configured yet.
          </div>
        ) : (
          tables.map((table) => (
            <div key={table._id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 group-hover:text-primary-500 transition-colors">
                  <TableIcon size={20} />
                </div>
                <button 
                  onClick={() => handleDelete(table._id)}
                  className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <h3 className="text-xl font-bold text-gray-900">Table #{table.tableNumber}</h3>
              <div className="mt-2 flex items-center gap-2 text-gray-500">
                <Users size={16} />
                <span className="text-sm font-medium">{table.capacity} Seats</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminTables;
