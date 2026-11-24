import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../db.js';
import { requireLogin } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { nama, email, password } = req.body;

    if (!nama || !email || !password) {
      return res.status(400).json({ message: 'Nama, email, dan password wajib diisi' });
    }
    if (password.length < 12) {
      return res.status(400).json({ message: 'Password minimal 12 karakter' });
    }

    const emailBersih = email.trim().toLowerCase();

    const ada = await pool.query('SELECT id FROM users WHERE email = $1', [emailBersih]);
    if (ada.rows.length > 0) {
      return res.status(409).json({ message: 'Email sudah terdaftar' });
    }

    const hash = await bcrypt.hash(password, 10);
    const hasil = await pool.query(
      `INSERT INTO users (nama, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, nama, email, role`,
      [nama.trim(), emailBersih, hash]
    );

    res.status(201).json({ message: 'Registrasi berhasil', user: hasil.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password wajib diisi' });
    }

    const hasil = await pool.query('SELECT * FROM users WHERE email = $1', [
      email.trim().toLowerCase(),
    ]);
    const user = hasil.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      token,
      user: { id: user.id, nama: user.nama, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});


router.get('/me', requireLogin, async (req, res) => {
  try {
    const hasil = await pool.query(
      'SELECT id, nama, email, role FROM users WHERE id = $1',
      [req.user.id]
    );
    if (hasil.rows.length === 0) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }
    res.json({ user: hasil.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});

export default router;