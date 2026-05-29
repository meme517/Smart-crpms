import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import * as carController from '../controllers/carController.js';
import * as serviceController from '../controllers/serviceController.js';
import * as recordController from '../controllers/serviceRecordController.js';
import * as paymentController from '../controllers/paymentController.js';
import * as reportController from '../controllers/reportController.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = Router();

// Auth
router.post('/auth/login', authController.login);
router.post('/auth/register', authController.register);
router.post('/auth/reset-password', authController.resetPassword);
router.get('/auth/me', authenticateToken, authController.getMe);

// Password validation (never returns the actual password)
router.post('/validate-password', authController.validatePassword);

// Cars

router.get('/cars', authenticateToken, carController.getCars);
router.post('/cars', authenticateToken, carController.createCar);

// Services
router.get('/services', authenticateToken, serviceController.getServices);
router.post('/services', authenticateToken, serviceController.createService);

// Records
router.get('/service-records', authenticateToken, recordController.getServiceRecords);
router.post('/service-records', authenticateToken, recordController.createServiceRecord);
router.put('/service-records/:id', authenticateToken, recordController.updateServiceRecord);
router.delete('/service-records/:id', authenticateToken, recordController.deleteServiceRecord);

// Payments
router.get('/payments', authenticateToken, paymentController.getPayments);
router.post('/payments', authenticateToken, paymentController.createPayment);

// Reports
router.get('/reports/bill/:plateNumber', authenticateToken, reportController.getBillReport);
router.get('/reports/daily', authenticateToken, reportController.getDailyReport);

export default router;
