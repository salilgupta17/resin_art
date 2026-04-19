import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Banner from '../components/Banner';
import CategoryIcons from '../components/CategoryIcons';
import ProductCard from '../components/ProductCard';

const HomePage = () => {
    const [products, setProducts] = useState([]);
    const [searchParams] = useSearchParams();

    useEffect(() => {
        const fetchLiveProducts = async () => {
            try {
                const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
                const search = searchParams.get('search') || '';
                const category = searchParams.get('category') || '';
                
                let query = '?';
                if (search) query += `search=${encodeURIComponent(search)}&`;
                if (category) query += `category=${encodeURIComponent(category)}`;
                
                const response = await fetch(`${backendUrl}/api/products${query !== '?' ? query : ''}`);
                if (response.ok) {
                    const data = await response.json();
                    setProducts(data);
                }
            } catch (err) {
                console.error("Failed to sync storefront products", err);
            }
        };
        fetchLiveProducts();
    }, [searchParams]);

    return (
        <div className="bg-flipkartGray min-h-screen">
            <Navbar />
            
            <div className="pt-[68px]">
                <CategoryIcons />
                
                <div className="px-2 md:px-4 py-2">
                    <Banner />
                </div>

                <div className="mt-4 px-2 md:px-4">
                    <div className="bg-white shadow-sm rounded-sm p-4">
                        <div className="flex justify-between items-center border-b pb-3 mb-4">
                            <h2 className="text-xl font-bold">New Resin Drops</h2>
                            <button className="bg-flipkartBlue text-white px-4 py-1.5 rounded shadow text-sm font-semibold">VIEW ALL</button>
                        </div>
                        
                        {products.length === 0 ? (
                            <div className="text-center py-20 text-gray-500 font-medium italic border bg-gray-50 rounded-sm">
                                Storefront is eagerly awaiting your first real MongoDB uploads! <br/> Visit <a href="/admin" className="text-blue-500 underline hover:text-blue-600">the Admin Workspace</a> to inject live art.
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 lg:grid-cols-5 md:grid-cols-3 gap-4">
                                {products.map(product => (
                                    <ProductCard key={product._id || product.id} product={product} />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomePage;
