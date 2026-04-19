import React, { useState } from 'react';
import { ShoppingCart, X, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import CheckoutModal from './CheckoutModal';

const CartModal = ({ onClose }) => {
    const { cartItems, removeFromCart, clearCart, getCartTotal } = useCart();
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

    if (isCheckoutOpen) {
        return <CheckoutModal cartItems={cartItems} onClose={() => { setIsCheckoutOpen(false); onClose(); }} />;
    }

    return (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-opacity">
            <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col animate-slide-in-right">
                
                {/* Header */}
                <div className="flex justify-between items-center p-5 border-b bg-flipkartBlue text-white">
                    <div className="flex items-center space-x-2">
                        <ShoppingCart size={24} />
                        <h2 className="text-xl font-bold">My Cart</h2>
                    </div>
                    <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full transition">
                        <X size={24} />
                    </button>
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {cartItems.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-4">
                            <ShoppingCart size={64} className="opacity-20" />
                            <p className="font-medium text-lg">Your cart is empty!</p>
                            <button onClick={onClose} className="px-6 py-2 bg-flipkartYellow text-black font-bold rounded-sm shadow hover:bg-[#ffb000]">
                                Start Shopping
                            </button>
                        </div>
                    ) : (
                        cartItems.map((item) => (
                            <div key={item._id || item.id} className="flex bg-gray-50 border rounded-sm p-3 items-center shadow-sm">
                                <img 
                                    src={item.images && item.images[0] ? item.images[0] : 'https://via.placeholder.com/60'} 
                                    alt={item.name} 
                                    className="w-16 h-16 object-cover rounded-sm border"
                                />
                                <div className="ml-4 flex-1">
                                    <h3 className="text-sm font-bold text-gray-800 line-clamp-1">{item.name}</h3>
                                    <p className="text-xs text-gray-500 mt-1">Qty: <span className="font-bold text-black">{item.quantity || 1}</span></p>
                                    <p className="text-sm font-bold text-flipkartBlue mt-1">${item.price}</p>
                                </div>
                                <button 
                                    onClick={() => removeFromCart(item._id || item.id)}
                                    className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded"
                                    title="Remove from Cart"
                                >
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer Controls */}
                {cartItems.length > 0 && (
                    <div className="p-5 border-t bg-gray-50 shadow-inner">
                        <div className="flex justify-between items-center mb-4 text-black">
                            <span className="font-medium text-gray-600">Total Amount:</span>
                            <span className="text-2xl font-bold">${getCartTotal().toFixed(2)}</span>
                        </div>
                        <div className="flex space-x-3">
                            <button 
                                onClick={clearCart}
                                className="flex-1 py-3 bg-white border border-gray-300 text-gray-700 font-bold rounded-sm hover:bg-gray-100 transition"
                            >
                                Clear
                            </button>
                            <button 
                                onClick={() => setIsCheckoutOpen(true)}
                                className="flex-[2] py-3 bg-[#fb641b] text-white font-bold rounded-sm shadow hover:bg-[#e05615] active:scale-95 transition"
                            >
                                Place Order
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CartModal;
