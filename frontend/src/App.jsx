import {BrowserRouter, Routes, Route} from 'react-router-dom'
import LogInForm from './components/LogInForm'
import Chatbot from './components/Chatbot'


function App() {
  

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/auth' element={<LogInForm />}></Route>
          <Route path='/chatbot' element={<Chatbot />}></Route>
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
