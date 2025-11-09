// backend/server.js
const express = require('express');
const path = require('path');
const cors = require('cors');
const storage = require('./storage');

const app = express();

// --- middleware ---
app.use(cors());
app.use(express.json());                         // parse JSON bodies
app.use(express.urlencoded({ extended: true })); // parse <form> bodies

// --- serve frontend statically ---
const frontendDir = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendDir));

/* =======================
   AUTH (demo)
   ======================= */

// Demo login: accepts any non-empty username/password
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username && password) {
    return res.status(200).json({
      message: `Login successful! Welcome, ${username}`,
      username
    });
  }
  return res.status(400).json({ message: 'Please provide username and password' });
});

// Serve the login page explicitly
app.get('/login', (req, res) => {
  res.sendFile(path.join(frontendDir, 'login.html'));
});

/* =======================
   Campaigns API
   ======================= */

const ALLOWED_STATUS = new Set(['Active', 'Paused', 'Completed']);
const normalizeStatus = (s) => (ALLOWED_STATUS.has(s) ? s : 'Active');

// Create campaign
app.post('/api/campaigns', async (req, res) => {
  try {
    const { name, start_date, end_date, budget, status } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });

    const payload = {
      name,
      start_date: start_date || null,
      end_date: end_date || null,
      budget: budget ?? null,
      status: normalizeStatus(status || 'Active'),
    };
    const created = await storage.createCampaign(payload);
    res.status(201).json(created);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create campaign' });
  }
});

// Read all
app.get('/api/campaigns', async (req, res) => {
  try {
    const campaigns = await storage.getAllCampaigns();
    res.json(campaigns);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to read campaigns' });
  }
});

// Read one
app.get('/api/campaigns/:id', async (req, res) => {
  try {
    const item = await storage.getCampaignById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to read campaign' });
  }
});

// Update (full)
app.put('/api/campaigns/:id', async (req, res) => {
  try {
    const changes = { ...req.body };
    if ('status' in changes) changes.status = normalizeStatus(changes.status);
    const updated = await storage.updateCampaign(req.params.id, changes);
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update campaign' });
  }
});

// Update status only (convenience)
app.patch('/api/campaigns/:id/status', async (req, res) => {
  try {
    const status = normalizeStatus(req.body.status);
    const updated = await storage.updateCampaign(req.params.id, { status });
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// Delete
app.delete('/api/campaigns/:id', async (req, res) => {
  try {
    const ok = await storage.deleteCampaign(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to delete campaign' });
  }
});

/* =======================
   SPA CATCH-ALL (KEEP LAST)
   ======================= */
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.sendFile(path.join(frontendDir, 'index.html'));
});

// --- start server ---
const PORT = process.env.PORT ? Number(process.env.PORT) : 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📄 Using data file: ${process.env.DATA_FILE || path.join(__dirname, 'data', 'campaigns.json')}`);
});
