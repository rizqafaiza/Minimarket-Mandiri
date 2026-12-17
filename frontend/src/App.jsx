import { Routes, Route, Navigate, Link } from 'react-router-dom';
import LogInForm from './components/LogInForm';
import BookingForm from './components/BookingForm';
import MyBooking from './components/MyBooking';
import AdminBooking from './components/AdminBooking';
import PurchaseForm from './components/PurchaseForm';
import TransactionHistory from './components/TransactionHistory';

export default function App() {
  const token = localStorage.getItem('token');

  return (
    <div>
      {/* Navigasi sementara buat ngetes pindah halaman */}
      <nav style={{ display: 'flex', gap: '12px', padding: '12px', borderBottom: '1px solid #ddd' }}>
        <Link to="/login">Login</Link>
        <Link to="/booking">Booking</Link>
        <Link to="/booking-saya">Booking Saya</Link>
        <Link to="/admin/booking">Admin Booking</Link>
        <Link to="/pembelian">Pembelian</Link>
        <Link to="/riwayat">Riwayat</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LogInForm />} />
        <Route path="/booking" element={<BookingForm token={token} />} />
        <Route path="/booking-saya" element={<MyBooking token={token} />} />
        <Route path="/admin/booking" element={<AdminBooking token={token} />} />
        <Route path="/pembelian" element={<PurchaseForm token={token} />} />
        <Route path="/riwayat" element={<TransactionHistory token={token} />} />
      </Routes>
    </div>
  );
}
