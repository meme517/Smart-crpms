import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { 
    LayoutDashboard, 
    Car, 
    Wrench, 
    CreditCard, 
    LogOut, 
    BarChart3,
    Package,
    Plus,
    Menu,
    X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Layout = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

    const navItems = [
        { name: 'Dashboard', path: '/', icon: <LayoutDashboard className="w-5 h-5" /> },
        { name: 'Cars', path: '/cars', icon: <Car className="w-5 h-5" /> },
        { name: 'Services', path: '/services', icon: <Package className="w-5 h-5" /> },
        { name: 'Service Records', path: '/records', icon: <Wrench className="w-5 h-5" /> },
        { name: 'Payments', path: '/payments', icon: <CreditCard className="w-5 h-5" /> },
        { name: 'Reports', path: '/reports', icon: <BarChart3 className="w-5 h-5" /> },
    ];

    const SidebarContent = () => (
        <>
            <div className="p-6 border-b border-slate-800">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white font-bold shrink-0">SP</div>
                    <div>
                        <h1 className="text-white font-bold leading-none uppercase tracking-tighter text-lg">SmartPark</h1>
                        <p className="text-[10px] text-slate-500 uppercase font-medium mt-1">Rubavu District Branch</p>
                    </div>
                </div>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                <div className="text-[10px] text-slate-500 uppercase font-bold px-3 mb-2 tracking-widest">Main Menu</div>
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={({ isActive }) => 
                            `flex items-center gap-3 px-3 py-2 rounded-md transition-all text-sm font-medium ${
                                isActive 
                                ? 'bg-slate-800 text-white shadow-sm' 
                                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <span className={isActive ? 'text-indigo-400' : ''}>
                                    {React.cloneElement(item.icon, { className: 'w-4 h-4' })}
                                </span>
                                {item.name}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-8 h-8 rounded bg-slate-800 text-white flex items-center justify-center font-bold shrink-0 text-xs">
                            {user?.username?.[0].toUpperCase() || 'A'}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-semibold text-white truncate">{user?.username || 'Rubavu_Admin'}</p>
                            <p className="text-[10px] text-slate-500 truncate">Manager Profile</p>
                        </div>
                    </div>
                    <button 
                        onClick={handleLogout}
                        className="p-2 rounded-md hover:bg-red-500/10 text-red-400 transition-colors"
                        title="Logout"
                    >
                        <LogOut className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </>
    );

    return (
        <div className="flex flex-col lg:flex-row h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:flex w-64 bg-slate-900 text-slate-300 flex-col border-r border-slate-800 shrink-0">
                <SidebarContent />
            </aside>

            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={toggleMobileMenu}
                            className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
                        />
                        <motion.aside 
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'spring', damping: 20, stiffness: 150 }}
                            className="fixed inset-y-0 left-0 w-72 bg-slate-900 text-slate-300 flex flex-col z-50 lg:hidden border-r border-slate-800"
                        >
                            <SidebarContent />
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden w-full">
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8 shrink-0 shadow-sm z-10">
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={toggleMobileMenu}
                            className="lg:hidden p-2 -ml-2 rounded-md hover:bg-slate-100 text-slate-600"
                        >
                            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                        <div className="min-w-0">
                            <h2 className="text-sm md:text-lg font-bold text-slate-800 truncate">CRPMS SmartPark</h2>
                            <p className="text-[10px] md:text-xs text-slate-500 truncate">Real-time Repair Tracking</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 md:gap-6">
                        <div className="text-right hidden sm:block">
                            <p className="text-xs font-semibold">{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                            <p className="text-[10px] text-slate-400 uppercase tracking-tighter">Rubavu Branch</p>
                        </div>
                        <NavLink to="/records" className="btn-primary flex items-center gap-2 text-xs md:text-sm px-3 md:px-4">
                             <Plus className="w-4 h-4" />
                             <span className="hidden sm:inline">New Record</span>
                        </NavLink>
                    </div>
                </header>

                <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="max-w-7xl mx-auto w-full"
                    >
                        {children}
                    </motion.div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
