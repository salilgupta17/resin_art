import React from 'react';
import { useNavigate } from 'react-router-dom';

const CategoryIcons = () => {
    const navigate = useNavigate();
    const categories = [
        { id: 1, title: 'Top Offers', img: 'https://loremflickr.com/200/200/sale,discount' },
        { id: 2, title: 'Coasters', img: 'https://loremflickr.com/200/200/coaster,resin' },
        { id: 3, title: 'Wall Art', img: 'https://loremflickr.com/200/200/painting,epoxy' },
        { id: 4, title: 'Jewelry', img: 'https://loremflickr.com/200/200/jewelry,resin' },
        { id: 5, title: 'Keychains', img: 'https://loremflickr.com/200/200/keychain,resin' },
        { id: 6, title: 'Custom', img: 'https://loremflickr.com/200/200/craft,diy' },
    ];

    const handleCategoryClick = (title) => {
        if (title === 'Top Offers') {
            navigate(`/`);
        } else {
            navigate(`/?category=${encodeURIComponent(title)}`);
        }
    };

    return (
        <div className="bg-white shadow-sm pt-4 pb-3 px-2 md:px-12 mb-2 w-full overflow-x-auto no-scrollbar">
            <div className="flex justify-between md:justify-center items-end min-w-max md:space-x-12 px-4">
                {categories.map((cat) => (
                    <div key={cat.id} className="flex flex-col items-center cursor-pointer group px-4" onClick={() => handleCategoryClick(cat.title)}>
                        <div className="w-[64px] h-[64px] rounded-full overflow-hidden mb-2 bg-gray-100 group-hover:scale-105 transition duration-300">
                            <img src={cat.img} alt={cat.title} className="w-full h-full object-cover" />
                        </div>
                        <span className="text-sm font-medium text-gray-800 group-hover:text-flipkartBlue transition py-1">{cat.title}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CategoryIcons;
