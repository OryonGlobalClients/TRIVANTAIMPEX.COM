import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import { Inquiry } from './models/Inquiry.js';
import { Application } from './models/Application.js';
import { SiteConfig } from './models/SiteConfig.js';
import { AdminUser, hashPassword, verifyPassword } from './models/AdminUser.js';
import { CloudinaryConfig } from './models/CloudinaryConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
const AUTH_SECRET = process.env.ADMIN_AUTH_SECRET || 'trivanta_impex_secure_token_key_2026';
const DEFAULT_ADMIN_USER = (process.env.ADMIN_DEFAULT_USERNAME || 'trivanta').trim().toLowerCase();
const DEFAULT_ADMIN_PASS = process.env.ADMIN_DEFAULT_PASSWORD || 'trivanta@2026';

app.use(cors());
app.use(express.json({ limit: '15mb' }));

let isConnected = false;
let isSeeded = false;

async function ensureSeeded() {
  if (isSeeded) return;
  try {
    const adminCount = await AdminUser.countDocuments();
    if (adminCount === 0) {
      const { salt, hash } = hashPassword(DEFAULT_ADMIN_PASS);
      await AdminUser.create({
        username: DEFAULT_ADMIN_USER,
        passwordHash: hash,
        passwordSalt: salt,
        name: 'Trivanta Administrator',
        role: 'Super Administrator',
      });
      console.log(`Seeded default admin account "${DEFAULT_ADMIN_USER}" in MongoDB`);
    }

    const envCloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
    const envApiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
    const envApiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();
    const envFolder = (process.env.CLOUDINARY_FOLDER || 'trivanta-impex').trim();

    if (envCloudName && envApiKey && envApiSecret) {
      const existingCloud = await CloudinaryConfig.findOne({ key: 'main' });
      if (!existingCloud || !existingCloud.cloudName) {
        await CloudinaryConfig.findOneAndUpdate(
          { key: 'main' },
          {
            key: 'main',
            cloudName: envCloudName,
            apiKey: envApiKey,
            apiSecret: envApiSecret,
            folder: envFolder,
          },
          { upsert: true, new: true }
        );
      }
    }

    isSeeded = true;
  } catch (err) {
    console.error('Seed check error:', err.message);
  }
}

async function connectDB() {
  if (isConnected || mongoose.connection.readyState === 1) {
    isConnected = true;
    await ensureSeeded();
    return;
  }
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not set in environment variables');
  }
  await mongoose.connect(MONGODB_URI);
  isConnected = true;
  await ensureSeeded();
}

// Sign & Verify stateless HMAC Admin Tokens
function signAdminToken(admin) {
  const payload = {
    uid: admin._id.toString(),
    username: admin.username,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifyAdminToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payloadB64, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(payloadB64).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload || !payload.uid || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

async function requireAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const decoded = verifyAdminToken(token);
    if (!decoded) {
      return res.status(401).json({ error: 'Unauthorized. Please log in again.' });
    }
    const admin = await AdminUser.findById(decoded.uid);
    if (!admin) {
      return res.status(401).json({ error: 'Admin account not found.' });
    }
    req.admin = admin;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid authentication token.' });
  }
}

async function getActiveCloudinaryConfig() {
  const doc = await CloudinaryConfig.findOne({ key: 'main' });
  const cloudName = doc?.cloudName || (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = doc?.apiKey || (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = doc?.apiSecret || (process.env.CLOUDINARY_API_SECRET || '').trim();
  const folder = doc?.folder || (process.env.CLOUDINARY_FOLDER || 'trivanta-impex').trim();
  return {
    doc,
    cloudName,
    apiKey,
    apiSecret,
    folder,
    configured: Boolean(cloudName && apiKey && apiSecret),
    connected: Boolean(doc?.connected && cloudName && apiKey && apiSecret),
    lastTestedAt: doc?.lastTestedAt || null,
  };
}

function configureCloudinaryInstance({ cloudName, apiKey, apiSecret }) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

// Ensure DB connection before handling API requests
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    res.status(500).json({ error: 'Database connection failed' });
  }
});

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// ---------------- ADMIN AUTH (MongoDB Persisted) ----------------
app.post('/api/admin/login', async (req, res) => {
  try {
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = String(req.body?.password || '').trim();

    if (!username || !password) {
      return res.status(400).json({ error: 'Login ID and Password are required.' });
    }

    const admin = await AdminUser.findOne({ username });
    if (!admin || !verifyPassword(password, admin.passwordSalt, admin.passwordHash)) {
      return res.status(401).json({ error: 'Invalid Login ID or Password. Please check your credentials.' });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signAdminToken(admin);
    res.json({
      ok: true,
      token,
      user: {
        username: admin.username,
        name: admin.name,
        role: admin.role,
        loginTime: admin.lastLoginAt.toISOString(),
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/me', requireAdmin, async (req, res) => {
  res.json({
    username: req.admin.username,
    name: req.admin.name,
    role: req.admin.role,
    lastLoginAt: req.admin.lastLoginAt,
  });
});

app.put('/api/admin/credentials', requireAdmin, async (req, res) => {
  try {
    const { currentPassword, newUsername, newPassword } = req.body || {};
    if (!verifyPassword(String(currentPassword || '').trim(), req.admin.passwordSalt, req.admin.passwordHash)) {
      return res.status(400).json({ error: 'Current password does not match.' });
    }

    const trimmedUser = newUsername ? String(newUsername).trim().toLowerCase() : '';
    const trimmedPass = newPassword ? String(newPassword).trim() : '';

    if (!trimmedUser && !trimmedPass) {
      return res.status(400).json({ error: 'Provide a new Login ID or a new password to update.' });
    }

    if (trimmedUser) {
      if (trimmedUser.length < 3) {
        return res.status(400).json({ error: 'Login ID must be at least 3 characters long.' });
      }
      if (trimmedUser !== req.admin.username) {
        const duplicate = await AdminUser.findOne({ username: trimmedUser });
        if (duplicate) {
          return res.status(400).json({ error: 'That Login ID is already taken.' });
        }
        req.admin.username = trimmedUser;
      }
    }

    if (trimmedPass) {
      if (trimmedPass.length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters long.' });
      }
      const { salt, hash } = hashPassword(trimmedPass);
      req.admin.passwordSalt = salt;
      req.admin.passwordHash = hash;
    }

    await req.admin.save();
    const token = signAdminToken(req.admin);
    res.json({
      ok: true,
      token,
      user: {
        username: req.admin.username,
        name: req.admin.name,
        role: req.admin.role,
        loginTime: new Date().toISOString(),
      },
      message: 'Admin credentials saved to MongoDB database.',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/reset-credentials', requireAdmin, async (req, res) => {
  try {
    const { salt, hash } = hashPassword(DEFAULT_ADMIN_PASS);
    req.admin.username = DEFAULT_ADMIN_USER;
    req.admin.passwordSalt = salt;
    req.admin.passwordHash = hash;
    await req.admin.save();

    const token = signAdminToken(req.admin);
    res.json({
      ok: true,
      token,
      user: {
        username: req.admin.username,
        name: req.admin.name,
        role: req.admin.role,
        loginTime: new Date().toISOString(),
      },
      message: `Admin credentials reset to default (${DEFAULT_ADMIN_USER} / ${DEFAULT_ADMIN_PASS}).`,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- CLOUDINARY INTEGRATION ----------------
app.get('/api/cloudinary/status', requireAdmin, async (req, res) => {
  try {
    const cfg = await getActiveCloudinaryConfig();
    res.json({
      configured: cfg.configured,
      connected: cfg.connected,
      cloudName: cfg.cloudName,
      apiKey: cfg.apiKey,
      hasApiSecret: Boolean(cfg.apiSecret),
      folder: cfg.folder,
      lastTestedAt: cfg.lastTestedAt,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/cloudinary/config', requireAdmin, async (req, res) => {
  try {
    const existing = await CloudinaryConfig.findOne({ key: 'main' });
    const cloudName = String(req.body?.cloudName || '').trim();
    const apiKey = String(req.body?.apiKey || '').trim();
    const submittedSecret = String(req.body?.apiSecret || '').trim();
    const apiSecret = submittedSecret || existing?.apiSecret || (process.env.CLOUDINARY_API_SECRET || '').trim();
    const folder = String(req.body?.folder || 'trivanta-impex').trim() || 'trivanta-impex';

    if (!cloudName || !apiKey || !apiSecret) {
      return res.status(400).json({ error: 'Cloud Name, API Key, and API Secret are required to connect Cloudinary.' });
    }

    configureCloudinaryInstance({ cloudName, apiKey, apiSecret });

    let pingOk = false;
    let pingError = '';
    try {
      const pingResult = await cloudinary.api.ping();
      pingOk = pingResult?.status === 'ok';
    } catch (err) {
      pingError = err?.error?.message || err?.message || 'Could not authenticate with Cloudinary.';
    }

    const updated = await CloudinaryConfig.findOneAndUpdate(
      { key: 'main' },
      {
        key: 'main',
        cloudName,
        apiKey,
        apiSecret,
        folder,
        connected: pingOk,
        lastTestedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    if (!pingOk) {
      return res.status(400).json({
        error: `Credentials saved, but Cloudinary verification failed: ${pingError}`,
        configured: true,
        connected: false,
        cloudName: updated.cloudName,
        apiKey: updated.apiKey,
        hasApiSecret: true,
        folder: updated.folder,
      });
    }

    res.json({
      ok: true,
      configured: true,
      connected: true,
      cloudName: updated.cloudName,
      apiKey: updated.apiKey,
      hasApiSecret: true,
      folder: updated.folder,
      lastTestedAt: updated.lastTestedAt,
      message: `Connected to Cloudinary cloud "${updated.cloudName}" successfully!`,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/cloudinary/test', requireAdmin, async (req, res) => {
  try {
    const cfg = await getActiveCloudinaryConfig();
    if (!cfg.configured) {
      return res.status(400).json({ error: 'Cloudinary account is not configured yet.' });
    }

    configureCloudinaryInstance(cfg);
    const pingResult = await cloudinary.api.ping();
    const pingOk = pingResult?.status === 'ok';

    await CloudinaryConfig.findOneAndUpdate(
      { key: 'main' },
      {
        key: 'main',
        cloudName: cfg.cloudName,
        apiKey: cfg.apiKey,
        apiSecret: cfg.apiSecret,
        folder: cfg.folder,
        connected: pingOk,
        lastTestedAt: new Date(),
      },
      { upsert: true }
    );

    res.json({
      ok: pingOk,
      connected: pingOk,
      cloudName: cfg.cloudName,
      message: pingOk ? `Cloudinary connection healthy (${cfg.cloudName}).` : 'Cloudinary ping failed.',
    });
  } catch (err) {
    res.status(400).json({
      ok: false,
      connected: false,
      error: err?.error?.message || err.message || 'Cloudinary connection test failed.',
    });
  }
});

app.delete('/api/cloudinary/config', requireAdmin, async (req, res) => {
  try {
    await CloudinaryConfig.deleteOne({ key: 'main' });
    res.json({ ok: true, configured: false, connected: false, message: 'Cloudinary account disconnected.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/cloudinary/upload', requireAdmin, async (req, res) => {
  try {
    const cfg = await getActiveCloudinaryConfig();
    if (!cfg.configured) {
      return res.status(400).json({ error: 'Connect your Cloudinary account in Settings -> Cloudinary Connect first.' });
    }

    const { dataUrl, folder: customFolder } = req.body || {};
    if (!dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ error: 'No image data provided.' });
    }

    configureCloudinaryInstance(cfg);
    const targetFolder = customFolder ? `${cfg.folder}/${customFolder}` : cfg.folder;
    const result = await cloudinary.uploader.upload(dataUrl, {
      folder: targetFolder,
      resource_type: 'auto',
    });

    res.json({
      ok: true,
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
    });
  } catch (err) {
    res.status(400).json({ error: err?.error?.message || err.message || 'Upload to Cloudinary failed.' });
  }
});

app.get('/api/cloudinary/media', requireAdmin, async (req, res) => {
  try {
    const cfg = await getActiveCloudinaryConfig();
    if (!cfg.configured) {
      return res.json({ configured: false, items: [] });
    }

    configureCloudinaryInstance(cfg);
    const listResult = await cloudinary.api.resources({
      type: 'upload',
      prefix: cfg.folder,
      max_results: 30,
    });

    const items = (listResult.resources || []).map((r) => ({
      publicId: r.public_id,
      url: r.secure_url,
      format: r.format,
      width: r.width,
      height: r.height,
      bytes: r.bytes,
      createdAt: r.created_at,
    }));

    res.json({ configured: true, items });
  } catch (err) {
    res.status(400).json({ error: err?.error?.message || err.message || 'Failed to fetch Cloudinary media.' });
  }
});

app.delete('/api/cloudinary/media', requireAdmin, async (req, res) => {
  try {
    const cfg = await getActiveCloudinaryConfig();
    if (!cfg.configured) {
      return res.status(400).json({ error: 'Cloudinary is not configured.' });
    }
    const { publicId } = req.body || {};
    if (!publicId) {
      return res.status(400).json({ error: 'publicId is required.' });
    }
    configureCloudinaryInstance(cfg);
    await cloudinary.uploader.destroy(publicId);
    res.json({ ok: true, publicId });
  } catch (err) {
    res.status(400).json({ error: err?.error?.message || err.message || 'Failed to delete asset.' });
  }
});

// Public candidate upload endpoint (used by Careers form; silently skips if Cloudinary is not connected yet)
app.post('/api/upload/candidate', async (req, res) => {
  try {
    const cfg = await getActiveCloudinaryConfig();
    if (!cfg.configured) {
      return res.json({ uploaded: false, url: null });
    }
    const { dataUrl, kind } = req.body || {};
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Invalid image payload.' });
    }
    configureCloudinaryInstance(cfg);
    const subFolder = kind === 'signature' ? 'candidates/signatures' : 'candidates/photos';
    const result = await cloudinary.uploader.upload(dataUrl, {
      folder: `${cfg.folder}/${subFolder}`,
      resource_type: 'image',
    });
    res.json({ uploaded: true, url: result.secure_url, publicId: result.public_id });
  } catch (err) {
    console.warn('Candidate Cloudinary upload skipped:', err.message);
    res.json({ uploaded: false, url: null });
  }
});

// ---------------- INQUIRIES (Quote Requests) ----------------
app.get('/api/inquiries', async (req, res) => {
  try {
    const items = await Inquiry.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/inquiries', async (req, res) => {
  try {
    const created = await Inquiry.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/inquiries/:id', async (req, res) => {
  try {
    const updated = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Inquiry not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/inquiries/:id', async (req, res) => {
  try {
    const deleted = await Inquiry.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Inquiry not found' });
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ---------------- APPLICATIONS (Careers) ----------------
app.get('/api/applications', async (req, res) => {
  try {
    const items = await Application.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/applications', async (req, res) => {
  try {
    const created = await Application.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/applications/:id', async (req, res) => {
  try {
    const updated = await Application.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Application not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/applications/:id', async (req, res) => {
  try {
    const deleted = await Application.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Application not found' });
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ---------------- SITE CONFIG ----------------
app.get('/api/config', async (req, res) => {
  try {
    const doc = await SiteConfig.findOne({ key: 'main' });
    res.json(doc ? doc.data : null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/config', async (req, res) => {
  try {
    const doc = await SiteConfig.findOneAndUpdate(
      { key: 'main' },
      { key: 'main', data: req.body },
      { upsert: true, new: true }
    );
    res.json(doc.data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

if (process.env.VERCEL !== '1') {
  connectDB()
    .then(() => {
      console.log('Connected to MongoDB');
      app.listen(PORT, () => {
        console.log(`Trivanta Impex backend running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start backend:', err.message);
      process.exit(1);
    });
}

export default app;
