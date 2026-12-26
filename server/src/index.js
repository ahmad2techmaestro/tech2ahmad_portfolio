import { createApp } from './app.js';
import { config } from './config.js';
import { connectDb } from './store.js';

try { console.log((await connectDb()) ? 'MongoDB connected' : 'No MONGODB_URI — using in-memory message store'); }
catch (e) { console.warn('MongoDB connection failed, using in-memory store:', e.message); }
createApp().listen(config.port, () => console.log(`API on :${config.port}  docs: /docs`));
