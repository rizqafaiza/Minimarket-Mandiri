import { Routes, Route, Navigate, Link } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar';
import Beranda from './components/Beranda';
import LogInForm from './components/LogInForm';
import BookingForm from './components/BookingForm';
import MyBooking from './components/MyBooking';
import AdminBooking from './components/AdminBooking';
import PurchaseForm from './components/PurchaseForm';
import TransactionHistory from './components/TransactionHistory';
import ProductCatalog from './components/ProductCatalog';
import ProductDetail from './components/ProductDetail';
import AdminProductManager from './components/AdminProductManager';
import Chatbot from './components/Chatbot';
import Footer from './components/Footer';


export default function App() {
  const token = localStorage.getItem('token');

  return (
    <div style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column"}}>
      <Navbar />
      <Routes>
        <Route path="/" element={<Beranda />} />
        <Route path="/login" element={<LogInForm />} />

        <Route path="/produk" element={<ProductCatalog />} />
        <Route path="/produk/:id" element={<ProductDetail />} />
        <Route path="/admin/produk" element={<AdminProductManager />} />
        <Route path="/booking" element={<BookingForm token={token} />} />
        <Route path="/booking-saya" element={<MyBooking token={token} />} />
        <Route path="/admin/booking" element={<AdminBooking token={token} />} />
        <Route path="/pembelian" element={<PurchaseForm token={token} />} />
        <Route path="/riwayat" element={<TransactionHistory token={token} />} />
        <Route path="/chatbot" element={<Chatbot />} />
      </Routes>
        <Footer />
    </div>
  );
}