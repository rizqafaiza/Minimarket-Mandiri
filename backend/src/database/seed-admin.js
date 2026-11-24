import 'dotenv/config';
import bcrypt from 'bcrypt';
import pool from '../src/db.js';

const email = process.argv[2];
const password = process.argv[3];

if (!email || !password) {
  console.log('Cara pakai: node database/seed-admin.js email@contoh.com passwordnya');
  process.exit(1);
}

const hash = await bcrypt.hash(password, 10);
await pool.query(
  `INSERT INTO users (nama, email, password_hash, role)
   VALUES ('Admin Toko', $1, $2, 'admin')
   ON CONFLICT (email) DO UPDATE SET role = 'admin', password_hash = $2`,
  [email.toLowerCase(), hash]
);
console.log('Admin siap:', email);
await pool.end();