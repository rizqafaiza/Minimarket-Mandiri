import {BrowserRouter, Routes, Route, Navigate} from 'react-router-dom'
import LogInForm from './components/LogInForm'
import ProductCatalog from './components/ProductCatalog'
import ProductDetail from './components/ProductDetail'
import AdminProductManager from './components/AdminProductManager'
import './App.css'

function App() {
  

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/auth' element={<LogInForm />}></Route>
          <Route path='/produk' element={<ProductCatalog />}></Route>
          <Route path='/produk/:id' element={<ProductDetail />}></Route>
          <Route path='/admin/produk' element={<AdminProductManager />}></Route>
          <Route path='/' element={<Navigate to='/produk' replace />}></Route>
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
