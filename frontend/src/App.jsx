import { LogIn } from 'lucide-react'
import React from 'react'
import { BrowserRouter } from 'react-router-dom'

function App() {
  return (
    <>
    <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login/>}/>
      
    </Routes> 
    
    </BrowserRouter>
    
    
    </>
  )
}

export default App