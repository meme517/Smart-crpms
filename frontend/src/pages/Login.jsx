import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { Wrench } from 'lucide-react';
import PasswordStrengthInput from '../components/PasswordStrengthInput.jsx';

const Login = () => {

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [recoveryWord, setRecoveryWord] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [isForgot, setIsForgot] = useState(false);
    const [isPasswordValid, setIsPasswordValid] = useState(false);
    const [isNewPasswordValid, setIsNewPasswordValid] = useState(false);

    const [isRegister, setIsRegister] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const { login, api } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await login(username, password);
            navigate('/');
        } catch (err) {
            setError(err.message || 'Login failed');
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        try {
            const { data } = await api.post('/auth/register', {
                username,
                password,
                recoveryWord
            });
               if (data.success) {
                setSuccessMsg('Registration successful! You can now login.');
                setTimeout(() => {
                    setIsRegister(false);
                    setSuccessMsg('');
                    setPassword('');
                    setRecoveryWord('');
                }, 3000);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    const handleReset = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        try {
            const { data } = await api.post('/auth/reset-password', {
                username,
                recoveryWord,
                newPassword
            });
            if (data.success) {
                setSuccessMsg('Password has been reset successfully! You can now login.');
                setTimeout(() => {
                    setIsForgot(false);
                    setSuccessMsg('');
                    setPassword('');
                }, 3000);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Password reset failed');
        }
    };

    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 text-slate-900 font-sans p-4">
            <div className="w-full max-w-sm p-6 md:p-8 bg-white rounded-2xl shadow-xl border border-slate-100">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 bg-indigo-600 text-white rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-indigo-200">
                        <Wrench className="w-8 h-8" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 uppercase">
                        {isForgot ? 'Recovery' : isRegister ? 'Register' : 'SmartPark'}
                    </h1>
                    <p className="text-xs text-slate-500 font-medium mt-1">
                        {isForgot ? 'Secure Password Reset Protocol' : isRegister ? 'Create New Account' : 'Car Repair Management System'}
                    </p>
                </div>

                {isRegister ? (
                    <form onSubmit={handleRegister} className="space-y-5">
                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg font-medium">
                                {error}
                            </div>
                        )}
                        {successMsg && (
                            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 text-xs rounded-lg font-medium">
                                {successMsg}
                            </div>
                        )}
                        
                        <div className="space-y-1.5">
                            <label className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">Username</label>
                            <input 
                                type="text" 
                                className="input-field"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <PasswordStrengthInput
                                id="register-password"
                                name="password"
                                label="Password"
                                value={password}
                                onChange={setPassword}
                                required
                                onValidChange={(ok) => setIsPasswordValid(ok)}
                            />

                        </div>


                        <div className="space-y-1.5">
                            <label className="text-[11px] uppercase font-bold text-slate-500 tracking-wider font-mono">Recovery Word (Hint: Month)</label>
                            <input 
                                type="text" 
                                className="input-field"
                                placeholder="july"
                                value={recoveryWord}
                                onChange={(e) => setRecoveryWord(e.target.value)}
                                required
                            />
                        </div>

                        <button 
                            type="submit" 
                            disabled={!isPasswordValid}

                            className="w-full py-3.5 bg-indigo-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Create Account
                        </button>

                        
                        <button 
                            type="button"
                            onClick={() => setIsRegister(false)}
                            className="w-full text-[10px] uppercase font-bold text-slate-400 hover:text-indigo-600 transition-colors tracking-widest"
                        >
                            Back to Login
                        </button>
                    </form>
                ) : isForgot ? (
                    <form onSubmit={handleReset} className="space-y-5">
                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg font-medium">
                                {error}
                            </div>
                        )}
                        {successMsg && (
                            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 text-xs rounded-lg font-medium">
                                {successMsg}
                            </div>
                        )}
                        
                        <div className="space-y-1.5">
                            <label className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">Username</label>
                            <input 
                                type="text" 
                                className="input-field"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[11px] uppercase font-bold text-slate-500 tracking-wider font-mono">Recovery Word (Hint: Month)</label>
                            <input 
                                type="text" 
                                className="input-field"
                                placeholder="july"
                                value={recoveryWord}
                                onChange={(e) => setRecoveryWord(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">New Secure Password</label>
                            <PasswordStrengthInput
                                id="reset-password"
                                name="newPassword"
                                label="New Secure Password"
                                value={newPassword}
                                onChange={setNewPassword}
                                required
                                onValidChange={(ok) => setIsNewPasswordValid(ok)}
                            />


                        </div>

                        <button 
                            type="submit" 
                            disabled={!isNewPasswordValid}

                            className="w-full py-3.5 bg-indigo-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Commit New Password
                        </button>

                        
                        <button 
                            type="button"
                            onClick={() => setIsForgot(false)}
                            className="w-full text-[10px] uppercase font-bold text-slate-400 hover:text-indigo-600 transition-colors tracking-widest"
                        >
                            Return to Login
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg font-medium flex items-center gap-2">
                                <div className="w-1 h-1 rounded-full bg-red-600" />
                                {error}
                            </div>
                        )}
                        
                        <div className="space-y-1.5">
                            <label className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">Username</label>
                            <input 
                                type="text" 
                                className="input-field"
                                placeholder="manager_id"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex justify-between items-center">
                                <label className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">Password</label>
                                <button 
                                    type="button"
                                    onClick={() => setIsForgot(true)}
                                    className="text-[10px] font-bold text-indigo-600 hover:underline tracking-tight"
                                >
                                    Forgot?
                                </button>
                            </div>
                            <input 
                                type="password" 
                                className="input-field"
                                placeholder=""
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button 
                            type="submit" 
                            className="w-full py-3.5 bg-slate-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 mt-2"
                        >
                            Initialize Session
                        </button>
                        
                        <div className="text-center pt-2">
                            <button 
                                type="button"
                                onClick={() => setIsRegister(true)}
                                className="text-[11px] font-bold text-slate-600 hover:text-indigo-600 transition-colors tracking-wide"
                            >
                                Don't have an account? <span className="text-indigo-600">Register here</span>
                            </button>
                        </div>

                        <div className="text-center pt-2 border-t border-slate-100">
                            <p className="text-[9px] uppercase tracking-widest text-slate-400 font-medium">Restricted Access  Rubavu District</p>
                        </div>
                    </form>
                )}
            </div>
            
            <div className="mt-8 text-[11px] uppercase tracking-[0.3em] font-bold text-slate-400 opacity-50 flex items-center gap-3">
                <div className="w-8 h-[1px] bg-slate-300" />
                CRPMS Secure Terminal
                <div className="w-8 h-[1px] bg-slate-300" />
            </div>
        </div>
    );
};

export default Login;
