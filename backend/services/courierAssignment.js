const Courier = require('../models/courier');
const geocodingService = require('./geocoding');

class CourierAssignmentService {
  /**
   * Find the best courier for a delivery
   * @param {Object} pickupLocation - {coordinates: [lng, lat]}
   * @param {Object} dropLocation - {coordinates: [lng, lat]}
   * @param {string} priority - delivery priority
   * @returns {Promise<Object|null>} - Best courier or null
   */
  async findBestCourier(pickupLocation, dropLocation, priority = 'normal') {
    try {
      const [pickupLng, pickupLat] = pickupLocation.coordinates;
      const [dropLng, dropLat] = dropLocation.coordinates;

      // Calculate delivery distance
      const deliveryDistance = geocodingService.calculateDistance(
        pickupLat, pickupLng, dropLat, dropLng
      );

      // Define search radius based on priority
      const searchRadius = this.getSearchRadius(priority, deliveryDistance);
      
      // Find available couriers within radius
      const availableCouriers = await Courier.find({
        status: 'available',
        currentLocation: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: pickupLocation.coordinates
            },
            $maxDistance: searchRadius
          }
        }
      });

      if (availableCouriers.length === 0) {
        return null;
      }

      // Score and rank couriers
      const scoredCouriers = await this.scoreCouriers(
        availableCouriers, 
        pickupLocation, 
        dropLocation, 
        priority
      );

      // Return the best courier
      return scoredCouriers[0] || null;

    } catch (error) {
      console.error('Courier assignment error:', error);
      return null;
    }
  }

  /**
   * Get search radius based on priority and delivery distance
   * @param {string} priority 
   * @param {number} deliveryDistance 
   * @returns {number} radius in meters
   */
  getSearchRadius(priority, deliveryDistance) {
    const baseRadius = 15000; // 15km base radius
    
    switch (priority) {
      case 'urgent':
        return Math.min(baseRadius * 2, 30000); // 30km max for urgent
      case 'high':
        return Math.min(baseRadius * 1.5, 25000); // 25km max for high
      case 'normal':
        return baseRadius;
      case 'low':
        return Math.min(baseRadius * 0.8, 12000); // 12km max for low
      default:
        return baseRadius;
    }
  }

  /**
   * Score couriers based on multiple factors
   * @param {Array} couriers 
   * @param {Object} pickupLocation 
   * @param {Object} dropLocation 
   * @param {string} priority 
   * @returns {Promise<Array>} sorted couriers by score
   */
  async scoreCouriers(couriers, pickupLocation, dropLocation, priority) {
    const [pickupLng, pickupLat] = pickupLocation.coordinates;
    const [dropLng, dropLat] = dropLocation.coordinates;

    const scoredCouriers = couriers.map(courier => {
      const [courierLng, courierLat] = courier.currentLocation.coordinates;
      
      // Calculate distances
      const distanceToPickup = geocodingService.calculateDistance(
        courierLat, courierLng, pickupLat, pickupLng
      );
      
      const totalDeliveryDistance = geocodingService.calculateDistance(
        pickupLat, pickupLng, dropLat, dropLng
      );

      // Calculate score (lower is better)
      let score = 0;
      
      // Distance to pickup (40% weight)
      score += (distanceToPickup / 1000) * 0.4; // Convert to km
      
      // Vehicle suitability (20% weight)
      const vehicleScore = this.getVehicleScore(courier.vehicle, totalDeliveryDistance);
      score += vehicleScore * 0.2;
      
      // Priority matching (20% weight)
      const priorityScore = this.getPriorityScore(courier, priority);
      score += priorityScore * 0.2;
      
      // Historical performance (20% weight)
      const performanceScore = this.getPerformanceScore(courier);
      score += performanceScore * 0.2;

      return {
        courier,
        score,
        distanceToPickup: Math.round(distanceToPickup / 1000 * 100) / 100, // km
        totalDeliveryDistance: Math.round(totalDeliveryDistance / 1000 * 100) / 100 // km
      };
    });

    // Sort by score (ascending - lower score is better)
    return scoredCouriers.sort((a, b) => a.score - b.score);
  }

  /**
   * Get vehicle suitability score
   * @param {string} vehicle 
   * @param {number} distance 
   * @returns {number} score (0-1, lower is better)
   */
  getVehicleScore(vehicle, distance) {
    const distanceKm = distance / 1000;
    
    switch (vehicle.toLowerCase()) {
      case 'bike':
        return distanceKm > 5 ? 0.8 : 0.2; // Bike good for short distances
      case 'scooter':
        return distanceKm > 10 ? 0.6 : 0.1; // Scooter good for medium distances
      case 'car':
        return distanceKm > 20 ? 0.1 : 0.3; // Car good for long distances
      case 'truck':
        return distanceKm > 30 ? 0.1 : 0.5; // Truck for very long distances
      default:
        return 0.5;
    }
  }

  /**
   * Get priority matching score
   * @param {Object} courier 
   * @param {string} priority 
   * @returns {number} score (0-1, lower is better)
   */
  getPriorityScore(courier, priority) {
    // For now, all couriers are treated equally
    // In the future, you could track courier performance by priority
    return 0.3;
  }

  /**
   * Get historical performance score
   * @param {Object} courier 
   * @returns {number} score (0-1, lower is better)
   */
  getPerformanceScore(courier) {
    // For now, return a base score
    // In the future, you could track delivery success rate, customer ratings, etc.
    return 0.3;
  }

  /**
   * Assign courier to delivery
   * @param {string} courierId 
   * @param {string} deliveryId 
   * @returns {Promise<boolean>} success
   */
  async assignCourier(courierId, deliveryId) {
    try {
      const courier = await Courier.findById(courierId);
      if (!courier || courier.status !== 'available') {
        return false;
      }

      courier.status = 'busy';
      await courier.save();
      
      return true;
    } catch (error) {
      console.error('Courier assignment error:', error);
      return false;
    }
  }

  /**
   * Release courier after delivery completion
   * @param {string} courierId 
   * @returns {Promise<boolean>} success
   */
  async releaseCourier(courierId) {
    try {
      await Courier.findByIdAndUpdate(courierId, { status: 'available' });
      return true;
    } catch (error) {
      console.error('Courier release error:', error);
      return false;
    }
  }
}

module.exports = new CourierAssignmentService();
