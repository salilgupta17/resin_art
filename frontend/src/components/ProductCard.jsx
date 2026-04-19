import React, { useState } from 'react';
import CheckoutModal from './CheckoutModal';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
    const [showCheckout, setShowCheckout] = useState(false);
    const { addToCart } = useCart();
    return (
        <div className="group border border-gray-100 hover:shadow-[0_0_15px_rgba(0,0,0,0.1)] transition duration-300 bg-white rounded-sm flex flex-col relative overflow-hidden h-full cursor-pointer">
            
            {/* Image Container */}
            <div className="relative w-full h-48 md:h-56 p-4">
                <img 
                    src={(product.images && product.images.length > 0) ? product.images[0] : (product.img || 'https://via.placeholder.com/400x400?text=No+Image')} 
                    alt={product.name} 
                    className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                />
                
                {/* Favorite Heart Icon - Optional subtle touch */}
                <div className="absolute top-3 right-3 text-gray-300 hover:text-red-500 transition">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                    </svg>
                </div>
            </div>

            {/* Content Details */}
            <div className="p-4 pt-0 flex flex-col flex-grow">
                <h3 className="text-sm font-medium text-gray-800 truncate block hover:text-flipkartBlue transition">
                    {product.name}
                </h3>
                <p className="text-xs text-gray-500 mt-1 uppercase tracking-wide font-bold">{product.category || product.tag}</p>
                
                <div className="mt-2 flex items-baseline space-x-2">
                    <span className="text-base font-bold text-gray-900">${product.price}</span>
                    {(product.discountPercentage || product.discount) > 0 && (
                        <>
                            <span className="text-sm text-gray-500 line-through">${(product.price * (1 + (product.discountPercentage || product.discount) / 100)).toFixed(2)}</span>
                            <span className="text-sm font-bold text-green-600">{product.discountPercentage || product.discount}% off</span>
                        </>
                    )}
                </div>
                
                {/* Flipkart assured / Free Delivery badge mockup */}
                <div className="text-[11px] text-gray-500 mt-2 font-medium">
                    Free Delivery
                </div>

                <div className="mt-auto pt-4 flex space-x-2">
                    <button 
                        onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                        className="w-1/2 bg-flipkartYellow border border-transparent text-gray-900 font-bold py-2 px-2 rounded-sm hover:bg-[#ffb03a] transition drop-shadow-sm uppercase text-[12px]"
                    >
                        Add to Cart
                    </button>
                    <button 
                        onClick={(e) => { e.stopPropagation(); setShowCheckout(true); }}
                        className="w-1/2 bg-flipkartLightOrange border border-transparent text-white font-bold py-2 px-2 rounded-sm hover:bg-[#fb5314] transition drop-shadow-sm uppercase text-[12px]"
                    >
                        Buy Now
                    </button>
                </div>
            </div>
            
            {/* Absolute Save % Tag */}
            {(product.discountPercentage || product.discount) > 20 && (
                <div className="absolute top-0 left-0 bg-[#ff6161] text-white text-xs font-bold px-2 py-1 rounded-br-lg shadow-sm z-10 block">
                    Special Offer
                </div>
            )}

            {showCheckout && (
                <CheckoutModal product={product} onClose={() => setShowCheckout(false)} />
            )}
        </div>
    );
};

export default ProductCard;
