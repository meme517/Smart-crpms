import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';
import Car from './models/Car.js';
import Service from './models/Service.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crpms';

const seed = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Car.deleteMany({});
    await Service.deleteMany({});

    // Seed Admin
    const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin', 10);
    await User.create({
      username: 'admin',
      password: hashedPassword,
      recoveryWord: 'july',
      isAdmin: true
    });
    console.log('Admin user seeded (admin/admin)');

    // Seed some cars (driverPhone must match /^(25078|25079|25072|25073)\d{7}$/)
    await Car.create([
      { plateNumber: 'RAA 101A', type: 'Bus', model: 'Toyota Coaster', manufacturingYear: 2018, driverPhone: '250780000001', mechanicName: 'Jean Paul' },
      { plateNumber: 'RAB 202B', type: 'Truck', model: 'Fuso', manufacturingYear: 2015, driverPhone: '250790000002', mechanicName: 'Pierre' }
    ]);
    console.log('Cars seeded');


    // Seed some services
    await Service.create([
      { serviceCode: 1, serviceName: 'Oil Change', servicePrice: 15000, serviceDescription: 'Standard oil and filter replacement' },
      { serviceCode: 2, serviceName: 'Brake Repair', servicePrice: 25000, serviceDescription: 'Brake pad replacement and checking' }
    ]);

    console.log('Services seeded');

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
};

seed();
