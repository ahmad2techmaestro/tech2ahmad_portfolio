import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { config } from './config.js';
import { buildChunks } from '../../shared/chunks.js';
import { buildIndex } from '../../shared/retrieve.js';

const here = path.dirname(fileURLToPath(import.meta.url));
import { publish } from '../../shared/content.js';
export const portfolio = publish(JSON.parse(fs.readFileSync(path.join(here, '../../content/portfolio.json'), 'utf8')));
export const index = buildIndex(buildChunks(portfolio));

const Message = mongoose.models.Message || mongoose.model('Message', new mongoose.Schema({
  name: { type: String, required: true, maxlength: 100 },
  email: { type: String, required: true, maxlength: 200 },
  message: { type: String, required: true, maxlength: 2000 }
}, { timestamps: true }));

const memory = [];
let dbOn = false;
export async function connectDb() {
  if (!config.mongoUri) return false;
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 });
  return (dbOn = true);
}
export const dbEnabled = () => dbOn;
export async function saveMessage(m) {
  if (dbOn) return (await Message.create(m)).toObject();
  memory.push({ ...m, createdAt: new Date() });
  return m; // in-memory fallback when MONGODB_URI is not set
}
