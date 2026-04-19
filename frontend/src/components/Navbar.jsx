import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, User, ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import CartModal from './CartModal';

const Navbar = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isCartOpen, setIsCartOpen] = useState(false);
    const navigate = useNavigate();
    const { getCartCount } = useCart();
    const { user, logout } = useAuth();

    const handleSearch = (e) => {
        if (e.key === 'Enter' || e.type === 'click') {
            if (searchTerm.trim()) {
                navigate(`/?search=${encodeURIComponent(searchTerm)}`);
            } else {
                navigate(`/`);
            }
        }
    };

    return (
        <nav className="bg-flipkartBlue text-white fixed top-0 left-0 w-full z-50 shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-[68px]">
                    
                    {/* Logo Section */}
                    <div className="flex-shrink-0 flex items-center cursor-pointer gap-2">
                        <div className="text-2xl font-bold italic tracking-tight">RESIN<span className="text-flipkartYellow">kart</span></div>
                        <div className="hidden sm:block text-xs text-gray-200 mt-1 hover:underline italic">
                            Explore Plus
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="flex-1 max-w-2xl px-4 ml-6 hidden md:block">
                        <div className="relative">
                            <input 
                                type="text" 
                                placeholder="Search for Resin Art, Coasters, Wall Decor and more" 
                                className="w-full text-black py-2 pl-4 pr-10 rounded-sm focus:outline-none shadow-sm h-[36px] text-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={handleSearch}
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer" onClick={handleSearch}>
                                <Search size={20} className="text-flipkartBlue" />
                            </div>
                        </div>
                    </div>

                    {/* Actions Menu */}
                    <div className="flex items-center space-x-6 lg:space-x-8 ml-6">
                        
                        {user ? (
                            <div className="relative group cursor-pointer z-50">
                                <div className="flex items-center space-x-1 font-semibold text-sm hover:text-gray-200 transition h-full py-2 text-white">
                                    <User size={20} className="mr-1" />
                                    <span className="hidden lg:block w-max">Hi, {user.name?.split(' ')[0] || 'Profile'}</span>
                                    <ChevronDown size={16} />
                                </div>

                                {/* Dropdown Menu */}
                                <div className="absolute top-[80%] right-0 w-48 bg-white text-black shadow-xl rounded-sm opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-200 transform origin-top-right border border-gray-100">
                                    <div className="py-2 flex flex-col">
                                        <div 
                                            onClick={() => navigate('/profile')} 
                                            className="px-4 py-2.5 hover:bg-gray-50 flex items-center cursor-pointer font-medium text-sm transition"
                                        >
                                            My Profile
                                        </div>
                                        <div 
                                            onClick={() => navigate('/profile')} 
                                            className="px-4 py-2.5 hover:bg-gray-50 flex items-center cursor-pointer font-medium text-sm transition"
                                        >
                                            Orders
                                        </div>
                                        <div 
                                            onClick={() => navigate('/profile')} 
                                            className="px-4 py-2.5 hover:bg-gray-50 flex items-center cursor-pointer font-medium text-sm transition"
                                        >
                                            Saved Cards
                                        </div>
                                        <div className="border-t my-1"></div>
                                        <div 
                                            onClick={logout} 
                                            className="px-4 py-2.5 hover:bg-red-50 text-red-600 flex items-center cursor-pointer font-bold text-sm transition"
                                        >
                                            Logout
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <button 
                                onClick={() => navigate('/auth')}
                                className="bg-white text-flipkartBlue font-medium px-8 py-1 rounded-sm shadow-sm h-[32px] hover:bg-gray-50"
                            >
                                Login
                            </button>
                        )}

                        <a href="/track" className="hidden md:flex items-center text-sm uppercase tracking-wide font-bold hover:text-flipkartYellow transition">
                            Track Order
                        </a>

                        <div 
                            className="flex items-center cursor-pointer font-medium hover:text-gray-200 transition relative"
                            onClick={() => setIsCartOpen(true)}
                        >
                            <ShoppingCart size={20} className="mr-2" />
                            <span>Cart</span>
                            {getCartCount() > 0 && (
                                <span className="absolute -top-1.5 left-2 bg-[#ff6161] text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center border-2 border-flipkartBlue">
                                    {getCartCount()}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            {/* Mobile Search Bar */}
            <div className="md:hidden p-2 bg-flipkartBlue border-t border-[#4686f1]">
                <div className="relative">
                    <input 
                        type="text" 
                        placeholder="Search for Resin Art..." 
                        className="w-full text-black py-2 pl-4 pr-10 rounded-sm focus:outline-none shadow-sm h-[36px] text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={handleSearch}
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer" onClick={handleSearch}>
                        <Search size={20} className="text-flipkartBlue" />
                    </div>
                </div>
            </div>
            
            {/* Cart Modal Mount */}
            {isCartOpen && <CartModal onClose={() => setIsCartOpen(false)} />}
        </nav>
    );
};

export default Navbar;
