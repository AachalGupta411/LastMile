const express = require('express');
const router = express.Router();
const Delivery = require('../models/delivery');
const Courier = require('../models/courier');
const { authenticateToken } = require('../middleware/auth');
const geocodingService = require('../services/geocoding');
const courierAssignmentService = require('../services/courierAssignment');

// Create a new delivery
router.post('/', authenticateToken, async (req, res) => {
	try {
		// Extract customer ID from JWT token
		const customerId = req.user.id;
		
		// Validate required fields
		const { pickup, drop, deliveryDate } = req.body;
		
		if (!pickup || !pickup.address || !pickup.location || !pickup.location.coordinates) {
			return res.status(400).json({ 
				error: 'Pickup location is required with address and coordinates' 
			});
		}
		
		if (!drop || !drop.address || !drop.location || !drop.location.coordinates) {
			return res.status(400).json({ 
				error: 'Drop location is required with address and coordinates' 
			});
		}
		
		// Validate coordinates format [longitude, latitude]
		if (!Array.isArray(pickup.location.coordinates) || pickup.location.coordinates.length !== 2) {
			return res.status(400).json({ 
				error: 'Pickup coordinates must be [longitude, latitude]' 
			});
		}
		
		if (!Array.isArray(drop.location.coordinates) || drop.location.coordinates.length !== 2) {
			return res.status(400).json({ 
				error: 'Drop coordinates must be [longitude, latitude]' 
			});
		}
		
		// Validate coordinate ranges
		const [pickupLng, pickupLat] = pickup.location.coordinates;
		const [dropLng, dropLat] = drop.location.coordinates;
		
		if (pickupLng < -180 || pickupLng > 180 || pickupLat < -90 || pickupLat > 90) {
			return res.status(400).json({ 
				error: 'Invalid pickup coordinates' 
			});
		}
		
		if (dropLng < -180 || dropLng > 180 || dropLat < -90 || dropLat > 90) {
			return res.status(400).json({ 
				error: 'Invalid drop coordinates' 
			});
		}
		
			// Validate deliveryDate if provided (should be a valid ISO date)
			let parsedDeliveryDate = null;
			if (deliveryDate) {
				parsedDeliveryDate = new Date(deliveryDate);
				if (isNaN(parsedDeliveryDate.getTime())) {
					return res.status(400).json({ error: 'deliveryDate must be a valid date string' });
				}
			}

			// Ensure deliveryDate is not before today (local date)
			if (parsedDeliveryDate) {
				const today = new Date();
				// normalize both to local midnight for comparison
				today.setHours(0,0,0,0);
				const cmpDate = new Date(parsedDeliveryDate);
				cmpDate.setHours(0,0,0,0);
				if (cmpDate < today) {
					return res.status(400).json({ error: 'deliveryDate cannot be before today' });
				}
			}
		
		// Create delivery object
		const deliveryData = {
			customerId,
			pickup: {
				address: pickup.address,
				location: {
					type: 'Point',
					coordinates: pickup.location.coordinates
				}
			},
			drop: {
				address: drop.address,
				location: {
					type: 'Point',
					coordinates: drop.location.coordinates
				}
			},
					deliveryDate: parsedDeliveryDate,
			status: 'pending'
		};
		
		const delivery = new Delivery(deliveryData);

		// Use enhanced courier assignment algorithm
			// Call courier assignment without priority (uses internal defaults)
			const bestCourier = await courierAssignmentService.findBestCourier(
				pickup.location,
				drop.location
			);

		if (bestCourier) {
			delivery.courierId = bestCourier.courier._id;
			delivery.status = 'ofd';
			await courierAssignmentService.assignCourier(bestCourier.courier._id, delivery._id);
		}

		await delivery.save();
		
		// Populate the response with courier and customer details
		await delivery.populate('courierId customerId');
		
		res.status(201).json({
			message: 'Delivery created successfully',
			delivery: {
				id: delivery._id,
				status: delivery.status,
				deliveryDate: delivery.deliveryDate,
				pickup: delivery.pickup,
				drop: delivery.drop,
				courier: delivery.courierId ? {
					id: delivery.courierId._id,
					name: delivery.courierId.name,
					phone: delivery.courierId.phone,
					vehicle: delivery.courierId.vehicle
				} : null,
				createdAt: delivery.createdAt
			}
		});
	} catch (err) {
		console.error('Delivery creation error:', err);
		res.status(500).json({ 
			error: 'Failed to create delivery',
			details: err.message 
		});
	}
});

// Get all deliveries
router.get('/', authenticateToken, async (req, res) => {
	try {
		const deliveries = await Delivery.find().populate('courierId').populate('customerId');
		res.json(deliveries);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Get a delivery by ID
router.get('/:id', async (req, res) => {
	try {
		const delivery = await Delivery.findById(req.params.id).populate('courierId').populate('customerId');
		if (!delivery) return res.status(404).json({ error: 'Delivery not found' });
		res.json(delivery);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Update a delivery
router.put('/:id', async (req, res) => {
	try {
		const delivery = await Delivery.findByIdAndUpdate(req.params.id, req.body, { new: true });
		if (!delivery) return res.status(404).json({ error: 'Delivery not found' });
		res.json(delivery);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Delete a delivery
router.delete('/:id', async (req, res) => {
	try {
		const delivery = await Delivery.findByIdAndDelete(req.params.id);
		if (!delivery) return res.status(404).json({ error: 'Delivery not found' });
		res.json({ message: 'Delivery deleted' });
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Geocode address to coordinates
router.post('/geocode', authenticateToken, async (req, res) => {
	try {
		const { address } = req.body;
		
		if (!address) {
			return res.status(400).json({ error: 'Address is required' });
		}

		const geocoded = await geocodingService.geocode(address);
		
		res.json({
			success: true,
			coordinates: [geocoded.lng, geocoded.lat],
			formatted_address: geocoded.formatted_address,
			confidence: geocoded.confidence
		});
	} catch (err) {
		console.error('Geocoding error:', err);
		res.status(400).json({ 
			error: 'Failed to geocode address',
			details: err.message 
		});
	}
});

// Update delivery status
router.patch('/:id/status', async (req, res) => {
	try {
		const { status } = req.body;
		const delivery = await Delivery.findById(req.params.id);
		if (!delivery) return res.status(404).json({ error: 'Delivery not found' });
		delivery.status = status;
		await delivery.save();
		
		// If delivered, release courier
		if (status === 'delivered' && delivery.courierId) {
			await courierAssignmentService.releaseCourier(delivery.courierId);
		}
		
		res.json(delivery);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

module.exports = router;
