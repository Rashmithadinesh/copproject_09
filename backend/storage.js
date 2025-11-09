// backend/storage.js
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');

const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'campaigns.json');
const DATA_DIR = path.dirname(DATA_FILE);

// Serialize writes to avoid corruption when multiple requests hit at once
let writeQueue = Promise.resolve();

async function ensureFile() {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  try {
    await fsp.access(DATA_FILE, fs.constants.F_OK);
  } catch {
    const initial = { lastId: 0, campaigns: [] };
    await fsp.writeFile(DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
}

async function readAll() {
  await ensureFile();
  const raw = await fsp.readFile(DATA_FILE, 'utf8');
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed.lastId !== 'number') parsed.lastId = Number(parsed.lastId) || 0;
    if (!Array.isArray(parsed.campaigns)) parsed.campaigns = [];
    return parsed;
  } catch (e) {
    const backup = DATA_FILE + '.corrupt-' + Date.now() + '.bak';
    await fsp.writeFile(backup, raw, 'utf8');
    const reset = { lastId: 0, campaigns: [] };
    await fsp.writeFile(DATA_FILE, JSON.stringify(reset, null, 2), 'utf8');
    return reset;
  }
}

async function atomicWrite(obj) {
  const tmp = DATA_FILE + '.tmp';
  await fsp.writeFile(tmp, JSON.stringify(obj, null, 2), 'utf8');
  await fsp.rename(tmp, DATA_FILE);
}

function withWriteLock(fn) {
  writeQueue = writeQueue.then(fn).catch(err => {
    console.error('Storage write error:', err);
  });
  return writeQueue;
}

// -------- helpers --------
function toStringOrNull(v) {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s.length ? s : null;
}
function toNumberOrNull(v) {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
const isoNow = () => new Date().toISOString();

// --------- public API ----------
module.exports = {
  async getAllCampaigns() {
    const data = await readAll();
    return data.campaigns;
  },

  async getCampaignById(id) {
    const data = await readAll();
    const numId = Number(id);
    return data.campaigns.find(c => c.id === numId) || null;
  },

  async createCampaign(payload) {
    return withWriteLock(async () => {
      const data = await readAll();
      const id = (data.lastId || 0) + 1;
      const now = isoNow();

      const campaign = {
        id,
        name: toStringOrNull(payload.name) || 'Untitled',
        start_date: toStringOrNull(payload.start_date),   // YYYY-MM-DD or null
        end_date: toStringOrNull(payload.end_date),
        budget: toNumberOrNull(payload.budget),
        status: toStringOrNull(payload.status) || 'Active', // Active / Paused / Completed
        created_at: now,
        updated_at: now,
      };

      data.lastId = id;
      data.campaigns.push(campaign);
      await atomicWrite(data);
      return campaign;
    });
  },

  async updateCampaign(id, changes) {
    return withWriteLock(async () => {
      const data = await readAll();
      const numId = Number(id);
      const idx = data.campaigns.findIndex(c => c.id === numId);
      if (idx === -1) return null;

      const current = data.campaigns[idx];
      const updated = {
        ...current,
        ...(changes.name !== undefined ? { name: toStringOrNull(changes.name) || 'Untitled' } : {}),
        ...(changes.start_date !== undefined ? { start_date: toStringOrNull(changes.start_date) } : {}),
        ...(changes.end_date !== undefined ? { end_date: toStringOrNull(changes.end_date) } : {}),
        ...(changes.budget !== undefined ? { budget: toNumberOrNull(changes.budget) } : {}),
        ...(changes.status !== undefined ? { status: toStringOrNull(changes.status) || current.status } : {}),
        updated_at: isoNow(),
      };

      data.campaigns[idx] = updated;
      await atomicWrite(data);
      return updated;
    });
  },

  async deleteCampaign(id) {
    return withWriteLock(async () => {
      const data = await readAll();
      const numId = Number(id);
      const before = data.campaigns.length;
      data.campaigns = data.campaigns.filter(c => c.id !== numId);
      const deleted = data.campaigns.length !== before;
      if (deleted) await atomicWrite(data);
      return deleted;
    });
  }
};
