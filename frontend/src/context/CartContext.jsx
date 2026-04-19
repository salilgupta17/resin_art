import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(() => {
        const savedCart = localStorage.getItem('resinCart');
        if (savedCart) {
            try {
                return JSON.parse(savedCart);
            } catch (err) {
                return [];
            }
        }
        return [];
    });

    useEffect(() => {
        localStorage.setItem('resinCart', JSON.stringify(cartItems));
    }, [cartItems]);

    const addToCart = (product) => {
        setCartItems(prev => {
            const exists = prev.find(item => (item._id || item.id) === (product._id || product.id));
            if (exists) {
                return prev.map(item => 
                    (item._id || item.id) === (product._id || product.id) 
                    ? { ...item, quantity: (item.quantity || 1) + 1 } 
                    : item
                );
            }
            return [...prev, { ...product, quantity: 1 }];
        });
    };

    const removeFromCart = (productId) => {
        setCartItems(prev => prev.filter(item => (item._id || item.id) !== productId));
    };

    const clearCart = () => setCartItems([]);

    const getCartCount = () => {
        return cartItems.reduce((total, item) => total + (item.quantity || 1), 0);
    };

    const getCartTotal = () => {
        return cartItems.reduce((total, item) => {
            const price = item.price || 0;
            const qty = item.quantity || 1;
            return total + (price * qty);
        }, 0);
    };

    return (
        <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, clearCart, getCartCount, getCartTotal }}>
            {children}
        </CartContext.Provider>
    );
};
