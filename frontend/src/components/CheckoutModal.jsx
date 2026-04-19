import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const CheckoutModal = ({ product, cartItems, onClose }) => {
    const [processState, setProcessState] = useState('idle');
    const [intentData, setIntentData] = useState(null);
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleCheckout = async () => {
        setProcessState('creating');
        try {
            const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            const response = await fetch(`${backendUrl}/api/payment/create-order`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user: {
                        name: user.name || 'Guest User',
                        email: user.email || 'guest@example.com',
                        phone: user.phone || '1234567890',
                        address: user.shippingAddress || '123 Mock Lane'
                    },
                    items: cartItems 
                        ? cartItems.map(item => ({ product: item._id || item.id, quantity: item.quantity || 1, price: item.price, discount: item.discountPercentage || 0 }))
                        : [{ product: product.id || product._id, quantity: 1, price: product.price, discount: product.discountPercentage }]
                })
            });

            const data = await response.json();
            if (data.clientSecret) {
                setIntentData(data);
                setProcessState('checkout');
            } else {
                setProcessState('idle');
                alert('Checkout backend failed. Check backend console logs.');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            setProcessState('idle');
            alert('Could not connect to backend.');
        }
    };

        const simulatePaymentGatewaySuccess = async () => {
            setProcessState('verifying');

            // Mock Stripe Webhook Ping bypassing security for Sandbox demonstration
            const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            await fetch(`${backendUrl}/api/payment/verify-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'payment_intent.succeeded',
                    data: { object: { id: intentData.clientSecret.split('_secret_')[0] } }
                })
            });

            setTimeout(() => setProcessState('success'), 1500);
        };

        if (!user) {
            return (
                <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-2xl w-full max-w-sm overflow-hidden relative">
                        <div className="p-6 text-center">
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 mb-4">
                                <svg className="h-6 w-6 text-[#2874f0]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                            </div>
                            <h3 className="text-lg leading-6 font-bold text-gray-900">Sign in to Checkout</h3>
                            <p className="text-sm text-gray-500 mt-2">You need a Resinkart account to securely complete this transaction.</p>

                            <div className="mt-6 flex flex-col gap-3">
                                <button onClick={() => navigate('/auth')} className="w-full bg-[#fb641b] text-white font-bold py-2.5 rounded-sm uppercase tracking-wide hover:bg-[#e05615] transition">
                                    Login / Sign Up
                                </button>
                                <button onClick={onClose} className="w-full text-gray-500 font-bold hover:text-gray-700 text-sm p-2 transition">
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
                <div className="bg-white rounded-lg shadow-2xl w-full max-w-md overflow-hidden relative">

                    <div className="bg-[#2874f0] text-white p-4 font-bold text-lg flex justify-between items-center">
                        Secure Checkout
                        <button onClick={onClose} className="text-gray-200 hover:text-white transition">&times;</button>
                    </div>

                    <div className="p-6">
                        {processState === 'idle' && (
                            <div className="text-center">
                                <h3 className="text-xl font-bold mb-2">Order Summary</h3>
                                {cartItems ? (
                                    <p className="text-gray-600 mb-6 font-medium">Cart Bundle ({cartItems.length} items)</p>
                                ) : (
                                    <p className="text-gray-600 mb-6 font-medium">{product.name} (Qty 1)</p>
                                )}
                                <button
                                    onClick={handleCheckout}
                                    className="w-full bg-[#fb641b] text-white font-bold py-3 rounded-sm uppercase drop-shadow hover:bg-[#e05615] transition"
                                >
                                    Continue To Payment
                                </button>
                            </div>
                        )}

                        {processState === 'creating' && (
                            <div className="text-center py-8">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#2874f0] mx-auto mb-4"></div>
                                <p className="font-medium text-gray-500">Creating secure intent token...</p>
                            </div>
                        )}

                        {processState === 'checkout' && (
                            <div>
                                <div className="border border-gray-200 rounded p-4 mb-6 bg-gray-50 text-sm">
                                    <p className="mb-2"><span className="text-gray-500 font-medium">Order ID:</span> <span className="font-mono text-xs text-gray-800">{intentData.orderId}</span></p>
                                    <p className="mb-2"><span className="text-gray-500 font-medium">Token:</span> <span className="font-mono text-[10px] text-gray-800 truncate block">{intentData.clientSecret}</span></p>
                                    <div className="border-t my-2 pt-2 text-right">
                                        <p className="text-xl font-extrabold text-gray-900">${intentData.totalAmount}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={simulatePaymentGatewaySuccess}
                                    className="w-full bg-indigo-600 text-white font-bold py-3 rounded-sm drop-shadow hover:bg-indigo-700 transition"
                                >
                                    Pay with Mock Credit Card
                                </button>
                                <p className="mt-3 text-center text-[10px] text-gray-400">This simulates a successful stripe transaction firing a webhook.</p>
                            </div>
                        )}

                        {processState === 'verifying' && (
                            <div className="text-center py-8">
                                <div className="animate-pulse flex items-center justify-center space-x-2 text-[#fb641b]">
                                    <div className="h-3 w-3 bg-[#fb641b] rounded-full"></div>
                                    <div className="h-3 w-3 bg-[#fb641b] rounded-full"></div>
                                    <div className="h-3 w-3 bg-[#fb641b] rounded-full"></div>
                                </div>
                                <p className="font-medium text-gray-600 mt-4 text-sm tracking-wide">Validating Backend Webhook logic...</p>
                            </div>
                        )}

                        {processState === 'success' && (
                            <div className="text-center py-6">
                                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-200">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                </div>
                                <h2 className="text-2xl font-bold text-gray-800 mb-1">Payment Successful!</h2>
                                <p className="text-gray-500 text-sm mb-6">Status updated in MongoDB.</p>
                                <button onClick={onClose} className="w-full border border-gray-300 text-gray-700 font-bold py-2 rounded hover:bg-gray-50 transition border-b-4">
                                    Continue Shopping
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    export default CheckoutModal;
