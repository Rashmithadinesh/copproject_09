const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  db.query('SELECT * FROM campaigns', (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});


router.post('/', (req, res) => {
  const { campaign_name, client_name, start_date, status } = req.body;
  db.query(
    'INSERT INTO campaigns (campaign_name, client_name, start_date, status) VALUES (?, ?, ?, ?)',
    [campaign_name, client_name, start_date, status],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.json({ id: result.insertId, campaign_name, client_name, start_date, status });
    }
  );
});

router.put('/:id', (req, res) => {
  const { status } = req.body;
  db.query('UPDATE campaigns SET status=? WHERE id=?', [status, req.params.id], err => {
    if (err) return res.status(500).send(err);
    res.json({ message: 'Status updated' });
  });
});

router.delete('/:id', (req, res) => {
  db.query('DELETE FROM campaigns WHERE id=?', [req.params.id], err => {
    if (err) return res.status(500).send(err);
    res.json({ message: 'Campaign deleted' });
  });
});

module.exports = router;
