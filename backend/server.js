import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';
import apiRouter from './routes/api.js';
import User from './models/User.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Default to local MongoDB if MONGODB_URI isn't provided.
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crpms';
const PORT = process.env.PORT || 3000;

async function startServer() {
    const app = express();

    // Connect to MongoDB
    try {
        if (MONGODB_URI) {
            await mongoose.connect(MONGODB_URI);
            console.log('Connected to External MongoDB successfully');
        } else {
            console.log('No MONGODB_URI provided. Starting MongoDB Memory Server for preview...');
            const { MongoMemoryServer } = await import('mongodb-memory-server');
            const mongoServer = await MongoMemoryServer.create();
            const uri = mongoServer.getUri();
            await mongoose.connect(uri);
            console.log('Connected to MongoDB Memory Server (Demo Mode)');
            
            // Seed admin user for demo mode
            const adminExists = await User.findOne({ username: 'admin' });
            if (!adminExists) {
                const hashedPassword = await bcrypt.hash('admin', 10);
                await User.create({
                    username: 'admin',
                    password: hashedPassword,
                    recoveryWord: 'july',
                    isAdmin: true
                });
                console.log('Demo mode: Admin user created (admin/admin)');
            }
        }
    } catch (err) {
        console.error('MongoDB connection error:', err);
    }

    // Fix old indexes with duplicate null values
    try {
        const db = mongoose.connection.db;
        const indexes = await db.collection('servicerecords').getIndexes();
        if (indexes.recordId_1) {
            await db.collection('servicerecords').dropIndex('recordId_1');
            console.log('Dropped old recordId_1 index');
        }
    

        } catch (err) {
        // Index cleanup errors are non-critical
        if (!err.message.includes('index not found')) {
            console.log('Index cleanup info:', err.message);
        }
    }

    app.use(helmet({
        contentSecurityPolicy: false,
    }));
    app.use(cors({
        origin: true,
        credentials: true
    }));
    app.use(express.json());

    // API Routes
    app.use('/api', apiRouter);

    // --- Vite Middleware ---
    if (process.env.NODE_ENV !== 'production') {
        const vite = await createViteServer({
            root: path.join(process.cwd(), 'frontend'),
            server: { middlewareMode: true },
            appType: 'spa',
        });
        app.use(vite.middlewares);
    } else {
        const distPath = path.join(process.cwd(), 'dist');
        app.use(express.static(distPath));
        app.get('*', (req, res) => {
            res.sendFile(path.join(distPath, 'index.html'));
        });
    }

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

startServer();


