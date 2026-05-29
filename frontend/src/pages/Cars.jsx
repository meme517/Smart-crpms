import React, { useState, useEffect } from 'react';
import api from '../api/index.js';
import { Plus, Search } from 'lucide-react';
import { motion } from 'motion/react';

const Cars = () => {
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        plateNumber: '',
        type: '',
        model: '',
        manufacturingYear: new Date().getFullYear(),
        driverPhone: '',
        mechanicName: ''
    });

    useEffect(() => {
        fetchCars();
    }, []);

    const fetchCars = async () => {
        try {
            const { data } = await api.get('/cars');
            setCars(data.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/cars', formData);
            setFormData({
                plateNumber: '',
                type: '',
                model: '',
                manufacturingYear: new Date().getFullYear(),
                driverPhone: '',
                mechanicName: ''
            });
            setShowForm(false);
            fetchCars();
        } catch (error) {
            alert('Failed to add car');
        }
    };

    return (
        <div className="space-y-6 md:space-y-8">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">Vehicle Management</h2>
                    <p className="text-xs md:text-sm text-slate-500">Registry of active units and owners</p>
                </div>
                <button 
                    onClick={() => setShowForm(!showForm)}
                    className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2"
                >
                    <Plus className="w-4 h-4" />
                    <span className="text-sm">{showForm ? 'Close Entry Form' : 'Add New Vehicle'}</span>
                </button>
            </header>

            {showForm && (
                <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="card p-4 md:p-8 border-indigo-100 bg-white"
                >
                    <div className="flex items-center gap-3 mb-6 pb-2 border-b border-slate-50">
                        <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center text-white text-[10px] font-bold">01</div>
                        <h3 className="font-bold text-slate-800 uppercase text-xs tracking-wider">Quick Register New Vehicle</h3>
                    </div>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Plate Number</label>
                            <input 
                                className="input-field font-semibold uppercase placeholder:normal-case"
                                placeholder="RAA 001 A"
                                value={formData.plateNumber}
                                onChange={e => setFormData({...formData, plateNumber: e.target.value})}
                                required
                                pattern="^(RAB|RAA|RAC|RAD|RAE|RAF|RAG|RAH|RAJ|RAI|GR|IT)\s?(?!000)\d{3}\s?[A-Z]$"
                                title="Format: Prefix (RAA, RAB, ..., GR, IT) + Numbers (001-999) + Letter (A-Z). Example: RAA 001 A"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Unit Type</label>
                            <input 
                                className="input-field"
                                placeholder="Toyota Hilux"
                                value={formData.type}
                                onChange={e => setFormData({...formData, type: e.target.value})}
                                required
                                pattern="[a-zA-Z\s]+"
                                title="Letters only"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Model Variant</label>
                            <input 
                                className="input-field"
                                placeholder="Hilux D4D"
                                value={formData.model}
                                onChange={e => setFormData({...formData, model: e.target.value})}
                                required
                                pattern="[a-zA-Z0-9\s]+"
                                title="Letters and numbers only"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Manufacturing Year</label>
                            <input 
                                type="number"
                                className="input-field"
                                value={formData.manufacturingYear}
                                onChange={e => setFormData({...formData, manufacturingYear: parseInt(e.target.value)})}
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Driver Contact</label>
                            <input 
                                className="input-field"
                                placeholder="250780000000"
                                value={formData.driverPhone}
                                onChange={e => setFormData({...formData, driverPhone: e.target.value})}
                                required
                                pattern="^(25078|25079|25072|25073)\d{7}$"
                                title="Must start with 25078, 25079, 25072, or 25073 and be exactly 12 digits"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Assigned Mechanic</label>
                            <input 
                                className="input-field"
                                placeholder="Lead Technician Name"
                                value={formData.mechanicName}
                                onChange={e => setFormData({...formData, mechanicName: e.target.value})}
                                required
                                pattern="[a-zA-Z\s]+"
                                title="Letters only, no symbols"
                            />
                        </div>
                        <div className="lg:col-span-3 pt-2">
                            <button type="submit" className="w-full bg-slate-900 text-white py-3 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-slate-800 transition shadow-md">
                                Confirm System Entry
                            </button>
                        </div>
                    </form>
                </motion.div>
            )}

            <div className="card">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Plate</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Specification</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Driver Channel</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Primary Mechanic</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 text-sm">
                            {cars.map((car) => (
                                <tr key={car.plateNumber} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <span className="font-bold text-slate-900 uppercase tracking-tight">{car.plateNumber}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-slate-700">{car.type}</div>
                                        <div className="text-xs text-slate-400">{car.model} — {car.manufacturingYear}</div>
                                    </td>
                                    <td className="px-6 py-4 font-mono text-xs text-slate-600">{car.driverPhone}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-indigo-500" />
                                            <span className="font-medium text-slate-700 uppercase text-xs tracking-tighter">{car.mechanicName}</span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {cars.length === 0 && !loading && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">Zero units found in registry.</td>
                                </tr>
                            )}
                            {loading && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 animate-pulse uppercase text-[10px] font-bold tracking-widest">Querying database...</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Cars;
