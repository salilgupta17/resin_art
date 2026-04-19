import React, { useState, useEffect, useRef } from 'react';

const AdminDashboard = () => {
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('orders'); 
    
    // Form States
    const [isUploading, setIsUploading] = useState(false);
    const [newProductName, setNewProductName] = useState('');
    const [newProductPrice, setNewProductPrice] = useState('');
    const [newProductStock, setNewProductStock] = useState('1');
    const [newProductCategory, setNewProductCategory] = useState('Wall Art');
    const fileInputRef = useRef(null);

    const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    const fetchData = async () => {
        try {
            // Live DB Fetch Hooks
            const [productsRes, ordersRes] = await Promise.all([
                fetch(`${backendUrl}/api/admin/products`),
                fetch(`${backendUrl}/api/admin/orders`)
            ]);
            
            if (productsRes.ok) setProducts(await productsRes.json());
            if (ordersRes.ok) setOrders(await ordersRes.json());
        } catch (err) {
            console.error('Failed to sync live data:', err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateProduct = async (e) => {
        e.preventDefault();
        const file = fileInputRef.current?.files[0];
        if (!file) {
            alert("Please select a high-res image for the gallery.");
            return;
        }

        setIsUploading(true);
        try {
            // Step 1: Push binary to Cloudinary CDN
            const formData = new FormData();
            formData.append('image', file);

            const uploadRes = await fetch(`${backendUrl}/api/admin/products/upload`, {
                method: 'POST',
                body: formData,
            });
            
            if (!uploadRes.ok) throw new Error("CDN Upload Failed");
            const uploadData = await uploadRes.json();
            const imageUrl = uploadData.url;

            // Step 2: Inject full schema to MongoDB
            const productRes = await fetch(`${backendUrl}/api/admin/products`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: newProductName,
                    price: newProductPrice,
                    stock: newProductStock,
                    category: newProductCategory,
                    images: [imageUrl]
                })
            });

            if (!productRes.ok) throw new Error("DB Save Failed");
            
            alert(`Boom! ${newProductName} is live!`);
            // Reset form
            setNewProductName('');
            setNewProductPrice('');
            setNewProductStock('1');
            fileInputRef.current.value = "";
            
            // Reload DB Table
            fetchData();
        } catch (err) {
            console.error(err);
            alert('Upload process encountered an error.');
        } finally {
            setIsUploading(false);
        }
    };

    const handleStockUpdate = async (id, newStock) => {
        setProducts(products.map(p => p._id === id ? { ...p, stock: newStock } : p));
        try {
            await fetch(`${backendUrl}/api/admin/products/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ stock: newStock })
            });
        } catch(e) { console.error('Failed stock sync'); }
    };

    const handleDeleteProduct = async (id) => {
        if (!window.confirm('Are you sure you want to permanently delete this product?')) return;
        try {
            const res = await fetch(`${backendUrl}/api/admin/products/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setProducts(products.filter(p => p._id !== id));
            }
        } catch (err) {
            console.error('Delete error', err);
            alert('Failed to delete.');
        }
    };

    const handleStatusUpdate = async (orderId, newStatus) => {
        setOrders(orders.map(o => o._id === orderId ? { ...o, currentStatus: newStatus } : o));
        try {
            await fetch(`${backendUrl}/api/admin/orders/${orderId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
        } catch(e) { console.error('Failed order sync'); }
    };

    return (
        <div className="bg-gray-50 min-h-screen pb-10">
            <nav className="bg-[#1f2937] text-white p-4 shadow-md flex justify-between items-center px-8">
                <h1 className="text-xl font-bold italic tracking-tight">RESIN<span className="text-[#ffe11b]">kart</span> <span className="text-sm font-normal not-italic text-gray-300 ml-2">| Admin Workspace</span></h1>
                <div className="flex space-x-6 text-sm font-medium">
                    <button onClick={() => setActiveTab('orders')} className={`hover:text-blue-300 transition ${activeTab === 'orders' ? 'text-[#ffe11b] border-b-2 border-[#ffe11b]' : ''}`}>Order Tracker</button>
                    <button onClick={() => setActiveTab('inventory')} className={`hover:text-blue-300 transition ${activeTab === 'inventory' ? 'text-[#ffe11b] border-b-2 border-[#ffe11b]' : ''}`}>Inventory Manager</button>
                    <a href="/" className="text-gray-400 hover:text-white transition">Exit Portal</a>
                </div>
            </nav>

            <div className="max-w-6xl mx-auto mt-8 p-4">
                {activeTab === 'orders' && (
                    <div className="bg-white shadow rounded-md p-6 border border-gray-100">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">Delivery Tracker</h2>
                        {orders.length === 0 ? <p className="text-gray-500 italic">No orders logged in database yet.</p> : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-100 text-gray-600 text-sm uppercase tracking-wider">
                                        <th className="p-4 rounded-tl-sm">Order ID</th>
                                        <th className="p-4">Customer</th>
                                        <th className="p-4">Total</th>
                                        <th className="p-4 rounded-tr-sm">Tracking Status</th>
                                    </tr>
                                </thead>
                                <tbody className="text-gray-700">
                                    {orders.map(order => (
                                        <tr key={order._id} className="border-b last:border-0 hover:bg-gray-50 transition">
                                            <td className="p-4 font-mono text-sm text-gray-500">{order._id.substring(0,8)}</td>
                                            <td className="p-4">
                                                <p className="font-semibold text-gray-800">{order.user.name}</p>
                                                <p className="text-xs text-gray-400 mt-1">{order.user.address}</p>
                                            </td>
                                            <td className="p-4 font-bold">${order.totalAmount}</td>
                                            <td className="p-4">
                                                <select 
                                                    value={order.currentStatus}
                                                    onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                                                    className="border rounded p-1.5 focus:ring-1 focus:ring-blue-500 outline-none text-sm font-bold bg-white"
                                                    style={{ 
                                                        borderColor: order.currentStatus === 'Delivered' ? '#10b981' : 
                                                                     order.currentStatus === 'Shipped' ? '#fb923c' : '#d1d5db',
                                                        color: order.currentStatus === 'Delivered' ? '#047857' : 
                                                               order.currentStatus === 'Shipped' ? '#c2410c' : '#374151'
                                                    }}
                                                >
                                                    <option value="Processing">Processing</option>
                                                    <option value="Shipped">Shipped</option>
                                                    <option value="In-Transit">In-Transit</option>
                                                    <option value="Delivered">Delivered</option>
                                                </select>
                                                <span className="text-[10px] text-gray-400 block mt-1.5 uppercase font-medium tracking-wide">Live sync to client</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        )}
                    </div>
                )}

                {activeTab === 'inventory' && (
                    <div className="space-y-6">
                        {/* New Product Pipeline Card */}
                        <form onSubmit={handleCreateProduct} className="bg-white shadow rounded-md p-6 border-l-4 border-[#2874f0] bg-blue-50/20">
                            <h3 className="text-xl font-bold text-gray-800 mb-1">Add Dynamic Inventory</h3>
                            <p className="text-sm text-gray-500 mb-6 font-medium">Create a new Resin drop. Images upload automatically to Cloudinary.</p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Product Title</label>
                                    <input type="text" required value={newProductName} onChange={e=>setNewProductName(e.target.value)} className="w-full border border-gray-300 rounded p-2 focus:ring-2 focus:ring-[#2874f0] outline-none" placeholder="Ocean Coaster" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Category</label>
                                    <select value={newProductCategory} onChange={e=>setNewProductCategory(e.target.value)} className="w-full border border-gray-300 rounded p-2 focus:ring-2 focus:ring-[#2874f0] outline-none font-medium">
                                        <option value="Coasters">Coasters</option>
                                        <option value="Wall Art">Wall Art</option>
                                        <option value="Jewelry">Jewelry</option>
                                        <option value="Custom">Custom Casts</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Price ($)</label>
                                    <input type="number" required step="0.01" value={newProductPrice} onChange={e=>setNewProductPrice(e.target.value)} className="w-full border border-gray-300 rounded p-2 focus:ring-2 focus:ring-[#2874f0] outline-none font-mono" placeholder="49.99" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Stock Count</label>
                                    <input type="number" required min="1" value={newProductStock} onChange={e=>setNewProductStock(e.target.value)} className="w-full border border-gray-300 rounded p-2 focus:ring-2 focus:ring-[#2874f0] outline-none font-mono" />
                                </div>
                            </div>
                            
                            <div className="flex flex-col sm:flex-row items-center justify-between bg-white border border-gray-200 p-4 rounded-sm shadow-sm gap-4">
                                <div className="flex-1 w-full">
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">High-Res Photograph</label>
                                    <input type="file" required accept="image/*" ref={fileInputRef} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer" />
                                </div>
                                <button type="submit" disabled={isUploading} className={`w-full sm:w-auto px-8 py-3 rounded-sm font-bold shadow uppercase transition text-white whitespace-nowrap ${isUploading ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#fb641b] hover:bg-[#e05615] active:scale-95'}`}>
                                    {isUploading ? 'Syncing to Cloud...' : '+ Inject to Live DB'}
                                </button>
                            </div>
                        </form>

                        <div className="bg-white shadow rounded-md p-6 border border-gray-100">
                            <h2 className="text-2xl font-bold text-gray-800 mb-6">Live Stock Ledger</h2>
                            {products.length === 0 ? <p className="text-gray-500 italic">No products found in MongoDB. Create one above!</p> : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-gray-100 text-gray-600 text-sm uppercase tracking-wider">
                                            <th className="p-4 rounded-tl-sm">Product Name</th>
                                            <th className="p-4">Cloudinary CDN Link</th>
                                            <th className="p-4">Rate ($)</th>
                                            <th className="p-4 rounded-tr-sm">Stock Configuration</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-gray-700">
                                        {products.map(product => (
                                            <tr key={product._id} className="border-b last:border-0 hover:bg-gray-50 transition">
                                                <td className="p-4">
                                                    <span className="font-semibold text-gray-800 block">{product.name}</span>
                                                    <span className="text-xs text-gray-400 font-bold uppercase">{product.category}</span>
                                                </td>
                                                <td className="p-4">
                                                    {product.images && product.images[0] ? (
                                                        <a href={product.images[0]} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline text-xs font-mono break-all inline-block max-w-[200px] truncate">
                                                            [Secure Cloud Link]
                                                        </a>
                                                    ) : <span className="text-gray-400 text-xs italic">No Image</span>}
                                                </td>
                                                <td className="p-4 font-mono">${product.price}</td>
                                                <td className="p-4">
                                                    <div className="flex items-center space-x-3">
                                                        <input 
                                                            type="number" 
                                                            value={product.stock}
                                                            onChange={(e) => handleStockUpdate(product._id, parseInt(e.target.value) || 0)}
                                                            className="border border-gray-300 rounded-sm p-1.5 w-16 text-center font-bold text-blue-700 bg-blue-50 focus:ring-1 focus:ring-blue-500 outline-none"
                                                        />
                                                        {product.stock <= 0 && <span className="text-[10px] text-red-600 font-bold bg-red-100 px-2 py-0.5 rounded shadow-sm">SOLD OUT</span>}
                                                        <button 
                                                            onClick={() => handleDeleteProduct(product._id)}
                                                            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded transition shadow-sm border border-red-100 bg-white"
                                                            title="Delete Product"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
