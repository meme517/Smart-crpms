import React, { useState, useEffect } from 'react';
import api from '../api/index.js';
import { 
    Activity, 
    Car, 
    Wrench, 
    CreditCard, 
    TrendingUp,
    AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalCars: 0,
        totalServices: 0,
        totalRecords: 0,
        totalRevenue: 0,
        pendingPayments: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [cars, services, records] = await Promise.all([
                api.get('/cars'),
                api.get('/services'),
                api.get('/service-records')
            ]);
            
            const recs = records.data.data;
            const revenue = recs.reduce((acc, r) => acc + (r.amount_paid || 0), 0);
            const pending = recs.filter((r) => r.payment_status !== 'Paid').length;

            setStats({
                totalCars: cars.data.data.length,
                totalServices: services.data.data.length,
                totalRecords: recs.length,
                totalRevenue: revenue,
                pendingPayments: pending
            });
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const cards = [
        { label: 'Active Fleet', value: stats.totalCars, icon: <Car className="w-5 h-5" />, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        { label: 'Ops Performed', value: stats.totalRecords, icon: <Activity className="w-5 h-5" />, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Daily Yield', value: `${stats.totalRevenue.toLocaleString()} RWF`, icon: <TrendingUp className="w-5 h-5" />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Pending Payment', value: stats.pendingPayments, icon: <AlertCircle className="w-5 h-5" />, color: 'text-red-600', bg: 'bg-red-50' },
    ];

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((card, idx) => (
                    <motion.div 
                        key={idx}
                        whileHover={{ y: -2 }}
                        className="card p-4 md:p-5 border border-slate-200"
                    >
                        <div className="flex justify-between items-start mb-3 md:mb-4">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{card.label}</p>
                            <div className={`p-1.5 md:p-2 rounded-lg ${card.bg} ${card.color}`}>
                                {React.cloneElement(card.icon, { className: 'w-4 h-4 md:w-5 md:h-5' })}
                            </div>
                        </div>
                        <h3 className="text-xl md:text-2xl font-bold text-slate-800">{card.value}</h3>
                        <p className="text-[10px] text-slate-400 font-medium mt-1">Real-time update</p>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="col-span-1 lg:col-span-8 card flex flex-col">
                    <div className="px-4 md:px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                        <div>
                            <h4 className="font-bold text-slate-800 uppercase text-xs md:text-sm tracking-tight">Financial Status Recap</h4>
                            <p className="text-[10px] md:text-xs text-slate-400">Workshop yield and liquidity audit</p>
                        </div>
                    </div>
                    <div className="p-4 md:p-8 space-y-6 md:space-y-8">
                        <div className="space-y-3">
                            <div className="flex justify-between text-xs font-bold text-slate-600">
                                <span className="uppercase tracking-wider">Efficiency Index</span>
                                <span className="text-indigo-600">88%</span>
                            </div>
                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: '88%' }}
                                    className="h-full bg-indigo-600 rounded-full"
                                />
                            </div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between text-xs font-bold text-slate-600">
                                <span className="uppercase tracking-wider">Liquidity Flow (Paid vs Total)</span>
                                <span className="text-emerald-600">{stats.totalRecords ? Math.round(((stats.totalRecords - stats.pendingPayments) / stats.totalRecords) * 100) : 0}%</span>
                            </div>
                            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${stats.totalRecords ? ((stats.totalRecords - stats.pendingPayments) / stats.totalRecords) * 100 : 0}%` }}
                                    className="h-full bg-emerald-600 rounded-full"
                                />
                            </div>
                        </div>

                        <div className="pt-8 border-t border-slate-100">
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                <div>
                                    <h5 className="text-[10px] font-bold text-slate-400 uppercase mb-2">Primary Branch</h5>
                                    <p className="text-sm font-semibold">Rubavu District, Rwanda</p>
                                    <p className="text-xs text-slate-500 mt-1">SmartPark Car Repair Workshop</p>
                                </div>
                                <div>
                                    <h5 className="text-[10px] font-bold text-slate-400 uppercase mb-2">System Health</h5>
                                    <div className="text-sm font-semibold flex items-center gap-2">
                                        <span className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                            All Services Operational
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">Session ID: {Math.random().toString(36).substring(7).toUpperCase()}</p>
                                </div>
                             </div>
                        </div>
                    </div>
                </div>

                <div className="col-span-1 lg:col-span-4 card bg-slate-900 text-slate-300 p-6 md:p-8 flex flex-col justify-between border-none shadow-xl">
                    <div>
                        <h4 className="text-white font-bold text-base md:text-lg mb-2">Internal Protocol</h4>
                        <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed">
                            Authorized personnel only. All transactions are digitally signed and recorded for auditing by District authorities.
                        </p>
                    </div>
                    
                    <div className="space-y-4 my-6 md:my-8">
                        <div className="flex items-center gap-4 text-xs font-medium">
                            <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center text-indigo-400">
                                <Activity className="w-4 h-4" />
                            </div>
                            <span>Auto-Sync Real-time</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-medium">
                            <div className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center text-emerald-400">
                                <CreditCard className="w-4 h-4" />
                            </div>
                            <span>Secure Payment Gateway</span>
                        </div>
                    </div>

                    <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                         <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">Notice</p>
                         <p className="text-xs text-slate-300 italic">"Efficiency in service, accuracy in records."</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
