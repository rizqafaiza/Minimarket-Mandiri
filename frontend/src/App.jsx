import {BrowserRouter, Routes, Route} from 'react-router-dom'
import LogInForm from './components/LogInForm'
import './App.css'

function App() {
  

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<LogInForm />}></Route>
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
