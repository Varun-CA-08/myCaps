import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { authRequired } from '../middleware/auth.js';
import Flight from '../models/Flight.js';
import { producer } from '../config/kafka.js';
import { redis } from '../config/redis.js';

const router = Router();

/**
 * CREATE flight
 */
router.post(
  '/',
  authRequired(['admin', 'airline']),
  [
    body('flightNo').notEmpty().trim().escape(),
    body('airlineCode').notEmpty().trim().escape(),
    body('origin').notEmpty().trim().escape(),
    body('destination').notEmpty().trim().escape(),
    body('gate').optional().trim().escape(),
    body('scheduledDep')
      .notEmpty()
      .isISO8601()
      .withMessage('scheduledDep must be a valid ISO date'),
    body('scheduledArr')
      .notEmpty()
      .isISO8601()
      .withMessage('scheduledArr must be a valid ISO date'),
    body('status')
      .optional()
      .toLowerCase()
      .isIn(['scheduled', 'boarding', 'departed', 'arrived', 'delayed', 'cancelled'])
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

      const payload = { ...req.body, createdBy: req.user.sub };

      // Duplicate flight check
      const existingFlight = await Flight.findOne({
        flightNo: payload.flightNo,
        airlineCode: payload.airlineCode,
        scheduledDep: payload.scheduledDep
      });

      if (existingFlight) {
        return res.status(409).json({ message: 'Flight already exists' });
      }

      const f = await Flight.create(payload);

      await producer.send({
        topic: 'flight-events',
        messages: [{
          key: f.flightNo,
          value: JSON.stringify({
            type: 'flight',
            subtype: 'created',
            flightId: f._id,
            flightNo: f.flightNo,
            payload
          })
        }]
      });

      await redis.set(`flight:${f._id}:status`, JSON.stringify({
        flightNo: f.flightNo,
        gate: f.gate,
        status: f.status,
        scheduledDep: f.scheduledDep,
        scheduledArr: f.scheduledArr
      }), { EX: 3600 });

      res.status(201).json({ message: 'Flight created', flightId: f._id });
    } catch (err) {
      next(err);
    }
  }
);


/**
 * GET all flights
 */
router.get(
  '/',
  authRequired(['admin', 'airline', 'baggage']),
  async (req, res) => {
    try{
    const flights = await Flight.find().sort({ createdAt: -1 }).lean();
    res.json(flights);
  }catch(err){
    console.log('Error',err);
    
  }
}

);

/**
 * UPDATE flight by ID
 */
router.patch(
  '/:id',
  authRequired(['admin', 'airline']),
  [
    body('status')
      .optional()
      .toLowerCase()
      .isIn(['scheduled', 'boarding', 'departed', 'arrived', 'delayed', 'cancelled']),
    body('gate').optional().trim().escape(),
    body('scheduledDep').optional().isISO8601().withMessage('Invalid departure time'),
    body('scheduledArr').optional().isISO8601().withMessage('Invalid arrival time'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      const updates = req.body;

      // Prevent changes to protected fields
      const protectedFields = ['flightNo', 'createdBy', '_id'];
      protectedFields.forEach(field => delete updates[field]);

      const updatedFlight = await Flight.findByIdAndUpdate(
        id,
        updates,
        { new: true, runValidators: true }
      );

      if (!updatedFlight) {
        return res.status(404).json({ error: 'Flight not found' });
      }

      await producer.send({
        topic: 'flight-events',
        messages: [{
          key: updatedFlight.flightNo,
          value: JSON.stringify({
            type: 'flight',
            subtype: 'updated',
            flightId: updatedFlight._id,
            flightNo: updatedFlight.flightNo,
            payload: updates,
            timestamp: new Date().toISOString()
          })
        }]
      });

      await redis.set(
        `flight:${updatedFlight._id}:status`,
        JSON.stringify({
          flightNo: updatedFlight.flightNo,
          gate: updatedFlight.gate,
          status: updatedFlight.status,
          scheduledDep: updatedFlight.scheduledDep?.toISOString(),
          scheduledArr: updatedFlight.scheduledArr?.toISOString(),
          lastUpdated: new Date().toISOString()
        }),
        { EX: 3600 }
      );

      res.json({
        message: 'Flight updated successfully',
        flightId: updatedFlight._id
      });

    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE flight by ID
 */
router.delete(
  '/:id',
  authRequired(['admin']),
  async (req, res, next) => {
    try {
      const { id } = req.params;

      const deletedFlight = await Flight.findByIdAndDelete(id);

      if (!deletedFlight) {
        return res.status(404).json({ error: 'Flight not found' });
      }

      await producer.send({
        topic: 'flight-events',
        messages: [{
          key: deletedFlight.flightNo,
          value: JSON.stringify({
            type: 'flight',
            subtype: 'deleted',
            flightId: deletedFlight._id,
            flightNo: deletedFlight.flightNo,
            timestamp: new Date().toISOString()
          })
        }]
      });

      await redis.del(`flight:${deletedFlight._id}:status`);

      res.json({
        message: 'Flight deleted successfully',
        flightNo: deletedFlight.flightNo,
        deletedAt: new Date().toISOString()
      });

    } catch (error) {
      next(error);
    }
  }
);

export default router;
