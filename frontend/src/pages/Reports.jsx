import React, { useState, useEffect } from 'react';
import api from '../api/index.js';
import { Search, FileText, Calendar, Printer } from 'lucide-react';
import { format } from 'date-fns';

const Reports = () => {
    const [plateNumber, setPlateNumber] = useState('');
    const [cars, setCars] = useState([]);
    const [selectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
    const [billData, setBillData] = useState([]);
    const [dailyData, setDailyData] = useState([]);

    useEffect(() => {
        fetchCars();
        fetchDailyReport();
    }, []);

    const fetchCars = async () => {
        try {
            const { data } = await api.get('/cars');
            setCars(data.data);
        } catch (error) {
            console.error(error);
        }
    };
    const fetchBill = async () => {
        if (!plateNumber) return;
        try {
            const { data } = await api.get(`/reports/bill/${plateNumber}`);
            setBillData(data.data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchDailyReport = async () => {
        try {
            const { data } = await api.get(`/reports/daily?date=${selectedDate}`);
            setDailyData(data.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-10">
            <header className="border-b border-slate-200 pb-6">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">System Intelligence</h2>
                <p className="text-sm text-slate-500 mt-1">Audit operations, financial records, and performance metrics</p>
            </header>

            {/* Service Bill Section */}
            <section className="space-y-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-50 rounded-lg">
                        <FileText className="w-5 h-5 text-indigo-600" />
                    </div>
                    <h3 className="font-semibold text-lg text-slate-900">Service Bill Generator</h3>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1 w-full sm:max-w-sm">
                        <select 
                            className="input-field pl-10"
                            value={plateNumber}
                            onChange={e => setPlateNumber(e.target.value)}
                        >
                            <option value="">Select a Car Plate</option>
                            {cars.map(car => (
                                <option key={car._id} value={car.plateNumber}>{car.plateNumber}</option>
                            ))}
                        </select>
                        <FileText className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>
                    <button 
                        onClick={fetchBill}
                        className="btn-primary w-full sm:w-auto"
                    >
                        Generate Statement
                    </button>
                </div>

                {billData.length > 0 ? (
                    <div className="card overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-sm">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200">
                                        <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Plate</th>
                                        <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Service</th>
                                        <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                                        <th className="p-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Price</th>
                                        <th className="p-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Paid</th>
                                        <th className="p-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                        <th className="p-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Payment Log</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {billData.map((row, i) => (
                                        <tr key={i} className="hover:bg-slate-50 transition-colors">
                                            <td className="p-4 font-bold text-slate-900">{row.plate_number}</td>
                                            <td className="p-4 text-slate-600">{row.service_name}</td>
                                            <td className="p-4 text-slate-500">{format(new Date(row.service_date), 'MMM dd, yyyy')}</td>
                                            <td className="p-4 text-right font-serif">RWF {row.service_price.toLocaleString()}</td>
                                            <td className="p-4 text-right font-bold text-indigo-600 font-serif">RWF {row.amount_paid.toLocaleString()}</td>
                                            <td className="p-4 text-center">
                                                <span className={`status-chip ${
                                                    row.payment_status === 'Paid' ? 'status-chip-emerald' : 
                                                    row.payment_status === 'Partial' ? 'status-chip-slate' : 'status-chip-red'
                                                }`}>
                                                    {row.payment_status}
                                                </span>
                                            </td>
                                            <td className="p-4 text-xs text-slate-400 italic">{row.payment_date ? format(new Date(row.payment_date), 'MMM dd, yyyy') : '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : plateNumber && (
                    <div className="p-12 text-center card bg-slate-50 border-dashed border-slate-300">
                        <p className="text-slate-400 italic">Enter a plate number and click "Generate Statement" to view records.</p>
                    </div>
                )}
            </section>

            {/* Daily Report Section */}
            <section className="space-y-6 pt-10 border-t border-slate-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-50 rounded-lg">
                            <Calendar className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg text-slate-900">Today's Service Payment Audit</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{format(new Date(), 'EEEE, MMMM do, yyyy')}</p>
                        </div>
                    </div>
                    <button 
                        onClick={handlePrint}
                        className="flex items-center justify-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 border border-slate-200 px-4 py-2 rounded-lg hover:bg-slate-50 transition-all uppercase tracking-wider"
                    >
                        <Printer className="w-4 h-4" />
                        Export to PDF/Print
                    </button>
                </div>

                {/* Removed Audit Date Selection for compliance */}

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="bg-slate-900 text-white">
                                    <th className="p-4 text-left text-xs font-bold uppercase tracking-wider">Ref Plate</th>
                                    <th className="p-4 text-left text-xs font-bold uppercase tracking-wider">Service Performed</th>
                                    <th className="p-4 text-left text-xs font-bold uppercase tracking-wider">Operation Date</th>
                                    <th className="p-4 text-right text-xs font-bold uppercase tracking-wider">Accounting Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {dailyData.map((row, i) => (
                                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-4 font-bold text-slate-900">{row.plate_number}</td>
                                        <td className="p-4 text-slate-600">{row.service_name}</td>
                                        <td className="p-4 text-slate-500">{format(new Date(row.service_date), 'MMM dd, yyyy')}</td>
                                        <td className="p-4 text-right font-bold text-slate-900">
                                            <span className="text-[10px] font-normal text-slate-400 mr-1.5">RWF</span>
                                            {row.amount_paid.toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                                {dailyData.length > 0 && (
                                    <tr className="bg-slate-50 border-t-2 border-slate-200">
                                        <td colSpan={3} className="p-5 text-right font-bold text-slate-600 uppercase tracking-widest text-xs">Total Daily Revenue:</td>
                                        <td className="p-5 text-right text-xl font-bold text-indigo-700 tracking-tight font-serif">
                                            RWF {dailyData.reduce((acc, curr) => acc + curr.amount_paid, 0).toLocaleString()}
                                        </td>
                                    </tr>
                                )}
                                {dailyData.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="p-16 text-center text-slate-400 italic">
                                            No financial operations recorded for this date.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Reports;
