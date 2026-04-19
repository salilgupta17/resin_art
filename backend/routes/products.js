const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// GET all products with dynamic filtering (search, category)
router.get('/', async (req, res) => {
    try {
        const { search, category } = req.query;
        let query = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        if (category && category !== 'All' && category !== 'Top Offers') {
            query.category = category;
        }

        const products = await Product.find(query).sort({ createdAt: -1 });
        res.json(products);
    } catch (err) {
        console.error('Dynnamic Products API Error:', err);
        res.status(500).json({ error: 'Failed to fetch dynamic products' });
    }
});

// GET single product by ID
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(product);
    } catch (err) {
        console.error('Fetch Product Detail Error:', err);
        res.status(500).json({ error: 'Failed to fetch product details' });
    }
});

module.exports = router;
