import React, { useState, useEffect } from 'react';
import api from '../api/index.js';
import { Plus, CreditCard, X } from 'lucide-react';
import { format } from 'date-fns';

const Payments = () => {
    const [payments, setPayments] = useState([]);
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        serviceRecordId: '',
        paymentDate: format(new Date(), 'yyyy-MM-dd'),
        receivedBy: '',
        amount: 0
    });

    const todayStr = format(new Date(), 'yyyy-MM-dd');

    const handleRecordChange = (id) => {
        const selectedRecord = records.find(r => String(r.recordId) === String(id));
        // We need the service price. The record object might not have it directly if it's just the schema.
        // But the common pattern is to have it in records.
        // Let's assume we might need to find the service too if price isn't on the record.
        // Looking at the previous turns, ServiceRecord has amountPaid which is set to servicePrice.
        setFormData({
            ...formData,
            serviceRecordId: id,
            amount: selectedRecord ? selectedRecord.amountPaid : 0
        });
    };

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [pys, recs] = await Promise.all([
                api.get('/payments'),
                api.get('/service-records')
            ]);
            setPayments(pys.data.data);
            setRecords(recs.data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/payments', formData);
            setFormData({
                serviceRecordId: '',
                paymentDate: format(new Date(), 'yyyy-MM-dd'),
                receivedBy: '',
                amount: 0
            });
            setShowForm(false);
            fetchData();
        } catch (error) {
            alert('Payment logging failed');
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">Payments</h2>
                    <p className="text-xs md:text-sm text-slate-500 mt-1">Official registry of customer receipts and payments</p>
                </div>
                <button 
                    onClick={() => setShowForm(!showForm)}
                    className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2"
                >
                    {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    <span className="text-sm">{showForm ? 'Cancel Operation' : 'Log New Payment'}</span>
                </button>
            </header>

            {showForm && (
                <div className="card p-4 md:p-6 bg-slate-50 border-slate-200">
                    <div className="flex items-center gap-2 mb-6">
                        <CreditCard className="w-5 h-5 text-indigo-600" />
                        <h3 className="font-semibold text-lg text-slate-900">Authorize Receipt Entry</h3>
                    </div>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-700 ml-1 uppercase tracking-wider">Service Entry Reference</label>
                            <select 
                                className="input-field"
                                value={formData.serviceRecordId}
                                onChange={e => handleRecordChange(e.target.value)}
                                required
                            >
                                <option value="">Select Record</option>
                                {records.map(r => (
                                    <option key={r.recordId} value={r.recordId}>
                                        ID {r.recordId} - {r.car_plate} ({r.service_name})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-700 ml-1 uppercase tracking-wider">Receipt Date (Fixed)</label>
                            <input 
                                type="date"
                                className="input-field bg-slate-50 cursor-not-allowed"
                                value={formData.paymentDate}
                                readOnly
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-700 ml-1 uppercase tracking-wider">Total Amount Due (RWF)</label>
                            <input 
                                type="number"
                                className="input-field bg-slate-100 font-bold text-indigo-700 cursor-not-allowed"
                                value={formData.amount}
                                readOnly
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-700 ml-1 uppercase tracking-wider">Authorized agent (Recorded by)</label>
                            <input 
                                className="input-field"
                                value={formData.receivedBy}
                                onChange={e => setFormData({...formData, receivedBy: e.target.value})}
                                required
                                pattern="[a-zA-Z\s]+"
                                title="Letters only, no other characters"
                                placeholder="Full name of employee"
                            />
                        </div>
                        <div className="lg:col-span-3 flex justify-end">
                            <button type="submit" className="btn-primary w-full md:w-auto px-10 py-3 shadow-lg shadow-indigo-200 mt-2">
                                Validate & Log Receipt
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
                                <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Receipt ID</th>
                                <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Processing Date</th>
                                <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Authorized By</th>
                                <th className="p-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                                <th className="p-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Relational ID</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm divide-y divide-slate-100">
                            {payments.map((p) => (
                                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4 font-mono font-bold text-indigo-600">
                                        RCPT-{p.id}
                                    </td>
                                    <td className="p-4 text-slate-600">
                                        {format(new Date(p.payment_date), 'MMM dd, yyyy')}
                                    </td>
                                    <td className="p-4 uppercase font-semibold text-slate-800 tracking-tight">
                                        {p.received_by}
                                    </td>
                                    <td className="p-4 text-right font-bold text-indigo-600">
                                        RWF {p.amount?.toLocaleString() || '0'}
                                    </td>
                                    <td className="p-4 text-right">
                                        <span className="text-xs bg-slate-100 text-slate-500 py-1 px-2 rounded font-mono">
                                            {p.car_plate ? `${p.car_plate} • ${p.service_name || 'Service'} (SRV#${p.service_record_id})` : `SRV#${p.service_record_id}`}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {payments.length === 0 && !loading && (
                                <tr>
                                    <td colSpan={5} className="p-12 text-center text-slate-400 italic">
                                        No receipt records found in the ledger.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Payments;


