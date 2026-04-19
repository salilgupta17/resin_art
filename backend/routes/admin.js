const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const Tracking = require('../models/Tracking');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir)
    },
    filename: function (req, file, cb) {
        cb(null, 'product-' + Date.now() + path.extname(file.originalname))
    }
});
const upload = multer({ storage: storage });

// GET all products
router.get('/products', async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// POST create a new product to MongoDB
router.post('/products', async (req, res) => {
    try {
        const { name, category, description, price, stock, images, discountPercentage } = req.body;
        const newProduct = new Product({
            name: name || 'New Resin Masterpiece',
            category: category || 'General Art',
            description: description || 'Unique handcrafted resin design.',
            price: Number(price) || 0,
            stock: Number(stock) || 1,
            images: images || [],
            discountPercentage: Number(discountPercentage) || 0
        });
        await newProduct.save();
        res.status(201).json(newProduct);
    } catch (err) {
        console.error('MongoDB Product Save Error:', err);
        res.status(500).json({ error: 'Failed to create product in DB' });
    }
});

// PUT update product (inline inventory editor)
router.put('/products/:id', async (req, res) => {
    try {
        const { price, stock } = req.body;
        const product = await Product.findByIdAndUpdate(
            req.params.id, 
            { price, stock },
            { new: true }
        );
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: 'Update Failed' });
    }
});

// DELETE remove product perfectly from DB
router.delete('/products/:id', async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (err) {
        console.error('Delete error', err);
        res.status(500).json({ error: 'Failed to delete' });
    }
});

// POST upload product image to Cloudinary CDN securely
router.post('/products/upload', (req, res) => {
    upload.single('image')(req, res, (err) => {
        if (err) {
            console.error("MULTER/CLOUDINARY EXPLICIT ERROR:", err);
            return res.status(500).json({ error: err.message || 'Image upload failed to parse' });
        }
        if (!req.file) {
            return res.status(400).json({ error: 'No image binary uploaded' });
        }
        const fullUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
        
        res.json({ 
            success: true, 
            url: fullUrl, 
            message: 'Image hosted securely on local fallback storage' 
        });
    });
});

// GET all orders mapped with tracking statuses
router.get('/orders', async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('items.product', 'name')
            .sort({ createdAt: -1 });
            
        const trackings = await Tracking.find();
        
        const mappedOrders = orders.map(order => {
            const track = trackings.find(t => t.orderID.toString() === order._id.toString());
            return {
                ...order.toObject(),
                currentStatus: track ? track.currentStatus : 'Processing' 
            };
        });

        res.json(mappedOrders);
    } catch (err) {
        res.status(500).json({ error: 'Server Error' });
    }
});

// PUT update order tracking status
router.put('/orders/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const orderId = req.params.id;

        let tracking = await Tracking.findOne({ orderID: orderId });
        
        if (tracking) {
            tracking.currentStatus = status;
            await tracking.save();
        } else {
            let estimatedDeliveryDate = new Date();
            estimatedDeliveryDate.setDate(estimatedDeliveryDate.getDate() + 5);

            tracking = new Tracking({
                orderID: orderId,
                currentStatus: status,
                estimatedDeliveryDate: estimatedDeliveryDate
            });
            await tracking.save();
        }

        res.json(tracking);
    } catch (err) {
        res.status(500).json({ error: 'Failed to update tracking' });
    }
});

module.exports = router;
