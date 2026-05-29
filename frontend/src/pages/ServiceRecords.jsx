import React, { useState, useEffect } from 'react';
import api from '../api/index.js';
import { Plus, Trash2, Edit3, Save, X, CreditCard } from 'lucide-react';
import { format } from 'date-fns';

const ServiceRecords = () => {
    const [records, setRecords] = useState([]);
    const [cars, setCars] = useState([]);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState(null);
    const [formData, setFormData] = useState({
        carPlate: '',
        serviceCode: '',
        serviceDate: format(new Date(), 'yyyy-MM-dd'),
        amountPaid: 0,
        paymentDate: '',
        paymentStatus: 'Pending'
    });

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            const [recs, crs, srvs] = await Promise.all([
                api.get('/service-records'),
                api.get('/cars'),
                api.get('/services')
            ]);
            setRecords(recs.data.data);
            setCars(crs.data.data);
            setServices(srvs.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleServiceChange = (code) => {
        const selectedService = services.find(s => String(s.serviceCode) === String(code));
        setFormData({
            ...formData, 
            serviceCode: code,
            amountPaid: selectedService ? selectedService.servicePrice : 0
        });
    };

    const today = format(new Date(), 'yyyy-MM-dd');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editId) {
                await api.put(`/service-records/${editId}`, formData);
                setEditId(null);
            } else {
                await api.post('/service-records', formData);
            }
            resetForm();
            fetchInitialData();
        } catch (error) {
            alert(error?.response?.data?.message || 'Operation failed');
        }

    };

    const deleteRecord = async (id) => {
        if (!confirm('Are you sure?')) return;
        try {
            await api.delete(`/service-records/${id}`);
            fetchInitialData();
        } catch (error) {
            alert('Delete failed');
        }
    };

    const startEdit = (record) => {
        setEditId(record.id);
        setFormData({
            carPlate: record.car_plate,
            serviceCode: record.service_code,
            serviceDate: record.service_date,
            amountPaid: record.amount_paid,
            paymentDate: record.payment_date || '',
            paymentStatus: record.payment_status
        });
        setShowForm(true);
    };

    const resetForm = () => {
        setFormData({
            carPlate: '',
            serviceCode: '',
            serviceDate: format(new Date(), 'yyyy-MM-dd'),
            amountPaid: 0,
            paymentDate: '',
            paymentStatus: 'Pending'
        });
        setShowForm(false);
        setEditId(null);
    };

    return (
        <div className="space-y-6">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Service Records</h2>
                    <div className="text-xs md:text-sm text-slate-500 mt-1">Manage and track all vehicle service transactions</div>
                </div>
                <button 
                    onClick={() => { if(showForm) resetForm(); else setShowForm(true); }}
                    className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2"
                >
                    {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    <span className="text-sm">{showForm ? 'Cancel Transaction' : 'New Service Record'}</span>
                </button>
            </header>

            {showForm && (
                <div className="card p-4 md:p-6 bg-slate-50 border-slate-200">
                    <div className="flex items-center gap-2 mb-6 text-slate-900">
                        <CreditCard className="w-5 h-5 text-indigo-600" />
                        <h3 className="font-semibold text-lg">
                            {editId ? `Edit Record #${editId}` : 'New Service Entry'}
                        </h3>
                    </div>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-700 ml-1 uppercase tracking-wider">Vehicle (Plate Number)</label>
                            <select 
                                className="input-field"
                                value={formData.carPlate}
                                onChange={e => setFormData({...formData, carPlate: e.target.value})}
                                required
                            >
                                <option value="">Select Vehicle</option>
                                {cars.map(c => <option key={c.plateNumber} value={c.plateNumber}>{c.plateNumber} - {c.model}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-700 ml-1 uppercase tracking-wider">Service Type</label>
                            <select 
                                className="input-field"
                                value={formData.serviceCode}
                                onChange={e => handleServiceChange(e.target.value)}
                                required
                            >
                                <option value="">Select Service</option>
                                {services.map(s => <option key={s.serviceCode} value={s.serviceCode}>{s.serviceName} ({s.servicePrice.toLocaleString()})</option>)}
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-700 ml-1 uppercase tracking-wider">Service Date</label>
                            <input 
                                type="date"
                                className="input-field"
                                value={formData.serviceDate}
                                onChange={e => setFormData({...formData, serviceDate: e.target.value})}
                                min={today}
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-700 ml-1 uppercase tracking-wider">Amount to Pay (RWF)</label>
                            <input 
                                type="number"
                                className="input-field font-medium text-indigo-700 bg-slate-50 cursor-not-allowed"
                                value={formData.amountPaid}
                                readOnly
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-700 ml-1 uppercase tracking-wider">Payment Date</label>
                            <input 
                                type="date"
                                className="input-field"
                                value={formData.paymentDate}
                                onChange={e => setFormData({...formData, paymentDate: e.target.value})}
                                min={today}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-700 ml-1 uppercase tracking-wider">Payment Status</label>
                            <select 
                                className="input-field"
                                value={formData.paymentStatus}
                                onChange={e => setFormData({...formData, paymentStatus: e.target.value})}
                                required
                            >
                                <option value="Pending">Pending</option>
                                <option value="Partial">Partial</option>
                                <option value="Paid">Paid</option>
                            </select>
                        </div>
                        <div className="lg:col-span-3 flex justify-end mt-2">
                            <button type="submit" className="btn-primary w-full md:w-auto px-10 py-3 shadow-lg shadow-indigo-200">
                                {editId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                                {editId ? 'Update Record' : 'Record Transaction'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Ref ID</th>
                                <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Vehicle Details</th>
                                <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Service Dates</th>
                                <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Financial Overview</th>
                                <th className="p-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm divide-y divide-slate-100">
                            {records.map((r) => (
                                <tr key={r.id || r.recordId} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4 font-mono text-xs text-slate-400">#{r.recordId}</td>
                                    <td className="p-4">
                                        <div className="font-bold text-slate-900">{r.car_plate}</div>
                                        <div className="text-xs text-slate-500 mt-0.5">{r.service_name} • <span className="italic">Mechanic: {r.mechanic_name}</span></div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-1.5 text-xs text-slate-600">
                                                <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                                                S: {format(new Date(r.service_date), 'MMM dd, yyyy')}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-xs text-slate-600">
                                                <span className={`w-1.5 h-1.5 rounded-full ${r.payment_date ? 'bg-indigo-400' : 'bg-rose-400'}`}></span>
                                                P: {r.payment_date ? format(new Date(r.payment_date), 'MMM dd, yyyy') : 'PENDING'}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex flex-col gap-1 min-w-[140px]">
                                            <div className="flex justify-between text-xs text-slate-500">
                                                <span>Total:</span>
                                                <span className="font-serif">RWF {r.service_price.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between text-xs font-semibold text-slate-900 border-t border-slate-100 pt-1">
                                                <span>Paid:</span>
                                                <span className="text-indigo-600">RWF {r.amount_paid.toLocaleString()}</span>
                                            </div>
                                            <div className="mt-1 flex justify-end">
                                                <span className={`status-chip ${
                                                    r.payment_status === 'Paid' ? 'status-chip-emerald' : 
                                                    r.payment_status === 'Partial' ? 'status-chip-slate' : 'status-chip-red'
                                                }`}>
                                                    {r.payment_status}
                                                </span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <button 
                                                onClick={() => startEdit(r)} 
                                                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                                title="Edit Record"
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </button>
                                            <button 
                                                onClick={() => deleteRecord(r.recordId)} 
                                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                                title="Delete Record"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ServiceRecords;
