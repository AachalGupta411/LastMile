
const express = require('express');
const router = express.Router();
const Courier = require('../models/courier');
const { authenticateToken } = require('../middleware/auth');

// Create a new courier
router.post('/', authenticateToken, async (req, res) => {
	try {
		const courier = new Courier(req.body);
		await courier.save();
		res.json(courier);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Get all couriers
router.get('/', authenticateToken, async (req, res) => {
	try {
		const couriers = await Courier.find();
		res.json(couriers);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Get a courier by ID
router.get('/:id', async (req, res) => {
	try {
		const courier = await Courier.findById(req.params.id);
		if (!courier) return res.status(404).json({ error: 'Courier not found' });
		res.json(courier);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Update a courier
router.put('/:id', async (req, res) => {
	try {
		const courier = await Courier.findByIdAndUpdate(req.params.id, req.body, { new: true });
		if (!courier) return res.status(404).json({ error: 'Courier not found' });
		res.json(courier);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Delete a courier
router.delete('/:id', async (req, res) => {
	try {
		const courier = await Courier.findByIdAndDelete(req.params.id);
		if (!courier) return res.status(404).json({ error: 'Courier not found' });
		res.json({ message: 'Courier deleted' });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Update courier status
router.patch('/:id/status', async (req, res) => {
	try {
		const { status } = req.body;
		const courier = await Courier.findById(req.params.id);
		if (!courier) return res.status(404).json({ error: 'Courier not found' });
		courier.status = status;
		await courier.save();
		res.json(courier);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

module.exports = router;
