import React, { useState } from 'react';

const TrackingPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [trackData, setTrackData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleTrack = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            const response = await fetch(`${backendUrl}/api/tracking/${encodeURIComponent(searchTerm)}`);
            if (response.ok) {
                const data = await response.json();
                setTrackData(data);
            } else {
                throw new Error("Local Demo Fallback");
            }
        } catch (err) {
            setError('Could not locate records for this Order ID or Phone Number. Please verify and try again.');
            setTrackData(null);
            setLoading(false);
            return;
        } 
        setLoading(false);
    };

    const statusMapper = {
        'Processing': 'Order Placed',
        'Shipped': 'Shipped',
        'In-Transit': 'Out for Delivery',
        'Delivered': 'Delivered'
    };

    const displayStatus = trackData ? (statusMapper[trackData.currentStatus] || trackData.currentStatus) : '';
    const stages = ['Order Placed', 'Shipped', 'Out for Delivery', 'Delivered'];
    const currentStepIndex = displayStatus ? stages.indexOf(displayStatus) : -1;

    return (
        <div className="bg-[#f1f3f6] min-h-screen">
            <nav className="bg-[#2874f0] text-white p-4 shadow-md flex justify-between items-center sm:px-8">
                <a href="/" className="text-xl font-bold italic tracking-tight cursor-pointer">RESIN<span className="text-[#ffe11b]">kart</span></a>
                <span className="font-semibold text-sm drop-shadow-sm tracking-wide">Package Core Service</span>
            </nav>

            <div className="max-w-3xl mx-auto mt-10 p-4">
                <div className="bg-white shadow-sm rounded-sm overflow-hidden border border-gray-200">
                    <div className="p-6 md:p-8 border-b border-gray-100 bg-gray-50">
                        <h2 className="text-2xl font-bold text-gray-800 mb-1">Track Your Order</h2>
                        <p className="text-sm text-gray-500 mb-6 font-medium">Please enter your Order ID or the Phone Number associated with the purchase.</p>
                        
                        <form onSubmit={handleTrack} className="flex space-x-2 md:space-x-4">
                            <input 
                                type="text" 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Order ID or Phone Number"
                                className="flex-1 border border-gray-300 rounded-sm py-3 px-4 focus:outline-none focus:ring-2 focus:ring-[#2874f0] font-mono tracking-wide"
                                required
                            />
                            <button type="submit" className="bg-[#fb641b] text-white px-6 md:px-10 py-3 rounded-sm font-bold shadow uppercase transition transform active:scale-95 text-sm md:text-base">
                                {loading ? 'Fetching...' : 'Track'}
                            </button>
                        </form>
                        {error && <p className="text-[#ff6161] text-sm mt-3 font-bold bg-red-50 p-2 rounded-sm border border-red-100 inline-block">{error}</p>}
                    </div>

                    {trackData && (
                        <div className="p-6 md:p-10">
                            <div className="mb-10 flex flex-col md:flex-row md:justify-between md:items-center border border-green-100 bg-green-50/50 rounded p-5 text-sm shadow-inner">
                                <div className="mb-4 md:mb-0">
                                    <span className="text-gray-500 block uppercase tracking-wider text-xs font-bold mb-1">Estimated Arrival</span>
                                    <span className="font-extrabold text-green-700 text-xl lg:text-2xl drop-shadow-sm">
                                        {trackData.estimatedDeliveryDate ? new Date(trackData.estimatedDeliveryDate).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : 'Pending validation'}
                                    </span>
                                </div>
                                <div className="md:border-l md:border-green-200 md:pl-6 text-left md:text-right">
                                    <span className="text-gray-500 block uppercase tracking-wider text-xs font-bold mb-1">Current State</span>
                                    <span className="font-black text-gray-800 text-xl lg:text-2xl uppercase tracking-widest">{displayStatus}</span>
                                </div>
                            </div>

                            <div className="relative pt-6 pb-6 px-2">
                                <div className="absolute top-[48px] left-0 w-full h-2 bg-gray-100 -z-10 rounded-full"></div>
                                
                                <div 
                                    className="absolute top-[48px] left-0 h-2 bg-[#26a541] -z-10 rounded-full transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_0_8px_rgba(38,165,65,0.4)]"
                                    style={{ width: `${(currentStepIndex / (stages.length - 1)) * 100}%` }}
                                ></div>

                                <div className="flex justify-between relative z-10 w-full">
                                    {stages.map((stage, idx) => {
                                        const isCompleted = idx <= currentStepIndex;
                                        const isActive = idx === currentStepIndex;
                                        return (
                                            <div key={stage} className="flex flex-col items-center">
                                                <div 
                                                    className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center font-bold text-sm md:text-base mb-3 transition-all duration-500 border-[3px]
                                                        ${isCompleted ? 'bg-[#26a541] text-white border-[#26a541]' : 'bg-white text-gray-300 border-gray-200'}
                                                        ${isActive ? 'shadow-[0_0_0_6px_rgba(38,165,65,0.2)] scale-110' : ''}
                                                    `}
                                                >
                                                    {isCompleted ? (
                                                        <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                                    ) : idx + 1}
                                                </div>
                                                <span className={`text-[10px] md:text-sm font-bold uppercase tracking-wider ${isCompleted ? 'text-gray-800' : 'text-gray-400'}`}>
                                                    {stage}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TrackingPage;
