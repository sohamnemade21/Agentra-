import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/login.jsx'
import Home from './pages/home.jsx'
import Agents from './pages/agents.jsx'
import Integration from './pages/integrations.pages.jsx'
import CreateAgents from './pages/createagent.jsx'
import { useDispatch, useSelector } from 'react-redux'
import { setUserData } from './redux/userSlice'
import { setAgents, setAgentsLoading } from './redux/agentSlice'
import { getAllAgent } from './features/agent.js'


const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000"

const me = async () => {
  const res = await fetch(`${API_URL}/api/auth/me`, {
    credentials: "include",
  })
  if (!res.ok) {
    throw new Error("Unauthorized")
  }
  return res.json()
}

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await me()

        dispatch(setUserData(data))
        console.log(data)

      } catch (error) {
        console.error(error)
      }

    }
    fetch()
  }, [])

  const fetchAgents = async () => {
    dispatch(setAgentsLoading(true))
    try {
      const data = await getAllAgent()
      dispatch(setAgents(Array.isArray(data) ? data : []))
      dispatch(setAgentsLoading(false))
      
      console.log(data)
    } catch (error) {
      dispatch(setAgentsLoading(false))
      console.log(error)
    }
  }

  useEffect(()=>{
    fetchAgents()
  },[])

  const userData = useSelector(state => state.user.userData)
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/login" element={userData ? <Navigate to={"/"} /> : <Login />} />
        <Route path="/" element={userData ? <Home /> : <Navigate to={"/login"} />} />

        <Route path="/agents" element={userData ? <Agents /> : <Navigate to={"/login"} />} />

        <Route path="/integrations" element={userData ? <Integration /> : <Navigate to={"/login"} />} />

        <Route path="/agents/new" element={userData ? <CreateAgents /> : <Navigate to={"/login"} />} />


      </Routes>
    </BrowserRouter>
  )
}

export default App