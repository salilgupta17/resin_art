import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, Package, CreditCard, LogOut, Loader, Settings, MapPin, Plus } from 'lucide-react';
import Navbar from '../components/Navbar';

const ProfilePage = () => {
    const { user, token, logout } = useAuth();
    const navigate = useNavigate();
    
    // Tab State
    const [activeTab, setActiveTab] = useState('orders'); // 'profile', 'orders', 'cards'
    
    // Data State
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/auth');
            return;
        }

        const fetchProfileData = async () => {
            setLoading(true);
            try {
                const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
                
                // Fetch Order History
                const res = await fetch(`${backendUrl}/api/profile/orders`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                
                if (res.ok) {
                    const data = await res.json();
                    setOrders(data.orders || []);
                }
            } catch (err) {
                console.error("Failed to sync profile data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchProfileData();
    }, [user, navigate, token]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    if (!user) return null; // Prevent flash before redirect

    return (
        <div className="bg-gray-100 min-h-screen">
            <Navbar />
            <div className="pt-[88px] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                
                <div className="flex flex-col md:flex-row gap-6 mt-4">
                    
                    {/* Left Sidebar Menu */}
                    <div className="w-full md:w-[280px] shrink-0">
                        {/* User Greeting Block */}
                        <div className="bg-white shadow-sm p-4 rounded-sm flex items-center mb-4 border border-gray-200 cursor-pointer hover:shadow transition">
                            <div className="w-12 h-12 rounded-full bg-blue-100 text-[#2874f0] flex items-center justify-center font-bold text-xl mr-4">
                                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">Hello,</p>
                                <p className="font-bold text-gray-800 text-lg leading-tight">{user.name || 'User'}</p>
                            </div>
                        </div>

                        {/* Navigation Menu */}
                        <div className="bg-white shadow-sm rounded-sm border border-gray-200 overflow-hidden divide-y">
                            
                            <div className="p-4 bg-gray-50 text-xs font-bold text-gray-400 uppercase tracking-widest">
                                Account Settings
                            </div>
                            <button 
                                onClick={() => setActiveTab('profile')}
                                className={`w-full text-left px-5 py-4 flex items-center transition ${activeTab === 'profile' ? 'bg-blue-50 text-[#2874f0] font-bold border-l-4 border-[#2874f0]' : 'text-gray-600 hover:text-[#2874f0] hover:bg-gray-50 border-l-4 border-transparent'}`}
                            >
                                <User size={20} className="mr-3" /> Profile Information
                            </button>
                            
                            <div className="p-4 bg-gray-50 text-xs font-bold text-gray-400 uppercase tracking-widest mt-2">
                                My Stuff
                            </div>
                            <button 
                                onClick={() => setActiveTab('orders')}
                                className={`w-full text-left px-5 py-4 flex items-center transition ${activeTab === 'orders' ? 'bg-blue-50 text-[#2874f0] font-bold border-l-4 border-[#2874f0]' : 'text-gray-600 hover:text-[#2874f0] hover:bg-gray-50 border-l-4 border-transparent'}`}
                            >
                                <Package size={20} className="mr-3" /> Order History
                            </button>
                            
                            <div className="p-4 bg-gray-50 text-xs font-bold text-gray-400 uppercase tracking-widest mt-2">
                                Payments
                            </div>
                            <button 
                                onClick={() => setActiveTab('cards')}
                                className={`w-full text-left px-5 py-4 flex items-center transition ${activeTab === 'cards' ? 'bg-blue-50 text-[#2874f0] font-bold border-l-4 border-[#2874f0]' : 'text-gray-600 hover:text-[#2874f0] hover:bg-gray-50 border-l-4 border-transparent'}`}
                            >
                                <CreditCard size={20} className="mr-3" /> Saved Cards
                            </button>

                            <button 
                                onClick={handleLogout}
                                className="w-full text-left px-5 py-4 flex items-center text-red-500 hover:bg-red-50 hover:text-red-600 transition font-medium border-l-4 border-transparent border-t mt-4"
                            >
                                <LogOut size={20} className="mr-3" /> Logout
                            </button>
                        </div>
                    </div>

                    {/* Right Main Content Pane */}
                    <div className="flex-1 bg-white shadow-sm border border-gray-200 rounded-sm">
                        
                        {/* Loader State */}
                        {loading && (
                            <div className="flex items-center justify-center p-20 text-gray-400 space-x-3">
                                <Loader className="animate-spin" size={24} />
                                <span>Syncing account details...</span>
                            </div>
                        )}

                        {!loading && activeTab === 'orders' && (
                            <div className="h-full">
                                <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                                    <h2 className="text-xl font-bold text-gray-800">My Orders</h2>
                                </div>
                                <div className="p-4 divide-y border-b border-gray-100">
                                    {orders.length === 0 ? (
                                        <div className="text-center py-20">
                                            <Package size={64} className="mx-auto text-gray-200 mb-4" />
                                            <p className="text-gray-500 text-lg font-medium">You haven't placed any orders yet!</p>
                                            <button onClick={() => navigate('/')} className="mt-4 px-6 py-2 bg-[#2874f0] text-white font-bold rounded shadow hover:bg-blue-700 transition">Start Shopping</button>
                                        </div>
                                    ) : (
                                        orders.map((order) => (
                                            <div key={order._id} className="py-6 flex flex-col md:flex-row justify-between gap-4 hover:bg-gray-50 transition px-4 rounded-sm border border-transparent hover:border-gray-100">
                                                <div>
                                                    <div className="flex items-center space-x-3 mb-2">
                                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm ${order.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                            {order.paymentStatus}
                                                        </span>
                                                        <span className="text-sm font-bold text-gray-400">ID: {order._id.substring(order._id.length - 8).toUpperCase()}</span>
                                                    </div>
                                                    <p className="text-sm text-gray-600 mb-1 font-medium">
                                                        Placed on <span className="text-black font-semibold">{new Date(order.createdAt).toLocaleDateString()}</span>
                                                    </p>
                                                    <p className="text-sm text-gray-600 font-medium">Total Items: <span className="text-black font-semibold">{order.items?.length || 0}</span></p>
                                                </div>
                                                <div className="flex flex-col items-start md:items-end justify-center">
                                                    <p className="text-2xl font-extrabold text-[#2874f0] mb-2">${order.totalAmount.toFixed(2)}</p>
                                                    <button className="text-xs uppercase font-bold text-white bg-gray-800 hover:bg-black px-4 py-1.5 rounded-sm shadow transition">
                                                        Track Package
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}

                        {!loading && activeTab === 'profile' && (
                            <div className="p-8 max-w-2xl">
                                <h2 className="text-2xl font-bold text-gray-800 mb-8 border-b pb-4">Personal Information</h2>
                                
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Full Name</label>
                                            <input type="text" disabled defaultValue={user.name || ''} className="w-full bg-gray-50 border border-gray-200 text-gray-800 px-4 py-2 rounded-sm font-medium focus:outline-none" placeholder="Not Provided" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Mobile Number</label>
                                            <input type="text" disabled defaultValue={user.phone || ''} className="w-full bg-gray-50 border border-gray-200 text-gray-800 px-4 py-2 rounded-sm font-medium focus:outline-none" placeholder="Not Provided" />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Email Address</label>
                                        <input type="email" disabled defaultValue={user.email || ''} className="w-full bg-gray-50 border border-gray-200 text-gray-800 px-4 py-2 rounded-sm font-medium focus:outline-none" placeholder="Not Provided" />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2 flex items-center">
                                            <MapPin size={14} className="mr-1" /> Delivery Address
                                        </label>
                                        <textarea disabled rows="3" defaultValue={user.shippingAddress || ''} className="w-full bg-gray-50 border border-gray-200 text-gray-800 px-4 py-2 rounded-sm font-medium focus:outline-none resize-none" placeholder="No saved address" />
                                    </div>

                                    <div className="pt-4 border-t">
                                        <button className="bg-[#2874f0] text-white font-bold py-2.5 px-8 rounded-sm shadow-sm hover:bg-blue-700 transition">
                                            Edit Details
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {!loading && activeTab === 'cards' && (
                            <div className="p-8">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-2xl font-bold text-gray-800">Saved Cards</h2>
                                    <button className="flex items-center text-sm font-bold text-[#2874f0] hover:text-blue-800 transition bg-blue-50 px-4 py-2 border border-blue-100 rounded-sm">
                                        <Plus size={16} className="mr-1" /> Add New Card
                                    </button>
                                </div>
                                <p className="text-gray-500 text-sm mb-8 font-medium">Manage your saved credit and debit cards for faster checkout.</p>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Mock Card */}
                                    <div className="border hover:border-[#2874f0] p-5 rounded-md relative shadow-sm cursor-pointer transition flex flex-col justify-between h-40 bg-gradient-to-br from-gray-800 to-gray-900 text-white overflow-hidden">
                                        <div className="absolute -right-10 -top-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                                        <div className="flex justify-between items-start">
                                            <div className="flex space-x-1">
                                                <div className="w-2 h-2 rounded-full bg-red-500/80"></div>
                                                <div className="w-2 h-2 rounded-full bg-yellow-500/80"></div>
                                            </div>
                                            <span className="text-xs uppercase tracking-widest font-mono text-gray-300">Visa</span>
                                        </div>
                                        <div>
                                            <p className="text-xl tracking-[0.2em] font-mono mb-1">**** **** **** 4242</p>
                                            <div className="flex justify-between text-xs text-gray-400 uppercase tracking-widest font-bold">
                                                <span>{user.name || 'GUEST USER'}</span>
                                                <span>12/28</span>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
