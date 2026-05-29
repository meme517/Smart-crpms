import React, { useState, useEffect } from 'react';
import api from '../api/index.js';
import { Plus, Package } from 'lucide-react';
import { motion } from 'motion/react';

const Services = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        serviceName: '',
        servicePrice: 0,
        serviceDescription: ''
    });

    const nextServiceCode = services.length > 0 
        ? Math.max(...services.map(s => Number(s.serviceCode))) + 1 
        : 1;

    useEffect(() => {
        fetchServices();
    }, []);

    const fetchServices = async () => {
        try {
            const { data } = await api.get('/services');
            setServices(data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/services', formData);
            setFormData({
                serviceName: '',
                servicePrice: 0,
                serviceDescription: ''
            });
            setShowForm(false);
            fetchServices();
        } catch (error) {
            alert('Failed to add service');
        }
    };

    return (
        <div className="space-y-6 md:space-y-8">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">Service Catalog</h2>
                    <p className="text-xs md:text-sm text-slate-500">Master list of diagnostic & repair protocols</p>
                </div>
                <button 
                    onClick={() => setShowForm(!showForm)}
                    className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2"
                >
                    <Plus className="w-4 h-4" />
                    <span className="text-sm">{showForm ? 'Cancel Protocol Definition' : 'Define New Service'}</span>
                </button>
            </header>

            {showForm && (
                <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="card p-4 md:p-8 border-indigo-100 bg-white"
                >
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Service Code (Auto)</label>
                            <input 
                                className="input-field font-bold bg-slate-50 cursor-not-allowed"
                                value={nextServiceCode}
                                readOnly
                                disabled
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Service Title</label>
                            <input 
                                className="input-field"
                                placeholder="Full Engine Diagnosis"
                                value={formData.serviceName}
                                onChange={e => setFormData({...formData, serviceName: e.target.value})}
                                required
                                pattern="[a-zA-Z\s]+"
                                title="Letters only"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Standard Fee (RWF)</label>
                            <input 
                                type="number"
                                className="input-field font-mono"
                                value={formData.servicePrice}
                                onChange={e => setFormData({...formData, servicePrice: parseFloat(e.target.value)})}
                                required
                                min="0"
                                title="Fee must not be negative"
                            />
                        </div>
                        <div className="md:col-span-2 space-y-1.5">
                            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Operational Description</label>
                            <textarea 
                                className="input-field h-24 resize-none"
                                placeholder="Detailed steps and scope of service..."
                                value={formData.serviceDescription}
                                onChange={e => setFormData({...formData, serviceDescription: e.target.value})}
                            />
                        </div>
                        <div className="md:col-span-1 pt-6">
                            <button type="submit" className="w-full bg-slate-900 text-white py-3.5 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-slate-800 transition shadow-lg">
                                Add to Directory
                            </button>
                        </div>
                    </form>
                </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {services.map((service) => (
                    <div key={service.serviceCode} className="card p-6 flex flex-col justify-between hover:border-indigo-200 hover:shadow-md transition-all group">
                        <div>
                            <div className="flex justify-between items-start mb-6">
                                <div className="p-2.5 rounded-xl bg-slate-50 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                    <Package className="w-6 h-6" />
                                </div>
                                <span className="text-[10px] font-bold text-slate-300 uppercase group-hover:text-indigo-300">{service.serviceCode}</span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 mb-2 truncate group-hover:text-indigo-900 transition-colors">{service.serviceName}</h3>
                            <p className="text-xs text-slate-500 mb-6 line-clamp-3 leading-relaxed">{service.serviceDescription || 'No description provided.'}</p>
                        </div>
                        <div className="pt-4 border-t border-slate-50 flex justify-between items-center">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Base Rate</span>
                            <span className="text-lg font-bold text-slate-900 tracking-tight">{service.servicePrice.toLocaleString()} <span className="text-[10px] font-normal text-slate-400 ml-1">RWF</span></span>
                        </div>
                    </div>
                ))}
                {services.length === 0 && !loading && (
                    <div className="col-span-full card border-dashed border-2 bg-slate-50/50 p-16 text-center text-slate-400 italic">No services defined in catalog.</div>
                )}
            </div>
        </div>
    );
};

export default Services;
