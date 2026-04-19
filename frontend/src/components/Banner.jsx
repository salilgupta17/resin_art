import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Banner = () => {
    // Dynamic slider logic
    const banners = [
        { id: 1, img: 'https://loremflickr.com/1200/400/epoxy,resin,art', alt: 'New Resin Wall Art Drops' },
        { id: 2, img: 'https://loremflickr.com/1200/400/epoxy,coaster', alt: 'Premium Coaster Sets 50% Off' },
        { id: 3, img: 'https://loremflickr.com/1200/400/resin,jewelry', alt: 'Exclusive Resin Jewelry' }
    ];

    const [currentIndex, setCurrentIndex] = useState(0);

    const prevSlide = () => {
        const isFirst = currentIndex === 0;
        setCurrentIndex(isFirst ? banners.length - 1 : currentIndex - 1);
    };

    const nextSlide = () => {
        const isLast = currentIndex === banners.length - 1;
        setCurrentIndex(isLast ? 0 : currentIndex + 1);
    };

    useEffect(() => {
        const timer = setInterval(() => {
            nextSlide();
        }, 3000);
        return () => clearInterval(timer);
    }, [currentIndex]);

    return (
        <div className="relative group w-full h-[180px] md:h-[280px] w-full mx-auto shadow-sm overflow-hidden bg-white">
            <div 
                className="w-full h-full bg-center bg-cover duration-500" 
                style={{ backgroundImage: `url(${banners[currentIndex].img})` }}
            >
                {/* Optional dark overlay for legibility if needed */}
                <div className="absolute inset-0 bg-black/10"></div>
                
                {/* Banner Text Overlay */}
                <div className="absolute top-1/2 left-8 md:left-16 -translate-y-1/2 text-white">
                    <span className="bg-flipkartYellow text-black text-xs font-bold px-2 py-1 uppercase rounded-sm mb-2 inline-block">New Drops</span>
                    <h2 className="text-2xl md:text-5xl font-extrabold drop-shadow-md">{banners[currentIndex].alt.split(' ').slice(0, 3).join(' ')}</h2>
                    <p className="hidden md:block text-lg font-medium drop-shadow-md mt-2">Discover the finest epoxy resin craftsmanship.</p>
                </div>
            </div>

            {/* Left Arrow */}
            <div className="hidden group-hover:block absolute top-[50%] -translate-x-0 translate-y-[-50%] left-0 text-2xl rounded-r-sm p-4 md:p-6 bg-white/80 text-black cursor-pointer shadow-lg hover:bg-white transition">
                <ChevronLeft size={30} onClick={prevSlide} />
            </div>
            
            {/* Right Arrow */}
            <div className="hidden group-hover:block absolute top-[50%] -translate-x-0 translate-y-[-50%] right-0 text-2xl rounded-l-sm p-4 md:p-6 bg-white/80 text-black cursor-pointer shadow-lg hover:bg-white transition">
                <ChevronRight size={30} onClick={nextSlide} />
            </div>

            {/* Dots */}
            <div className="absolute bottom-4 flex justify-center w-full">
                {banners.map((slide, slideIndex) => (
                    <div 
                        key={slide.id}
                        onClick={() => setCurrentIndex(slideIndex)}
                        className={`mx-1 cursor-pointer w-2 h-2 rounded-full transition-all duration-300 ${currentIndex === slideIndex ? 'bg-white w-4' : 'bg-white/50'}`}
                    />
                ))}
            </div>
        </div>
    );
};

export default Banner;
