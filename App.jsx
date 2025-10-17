import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './Layout.jsx'
import Home from './Pages/Home.jsx'
import Explore from './Pages/Explore.jsx'
import Sessions from './Pages/Sessions.jsx'
import Messages from './Pages/Messages.jsx'
import Credits from './Pages/Credits.jsx'
import Profile from './Pages/Profile.jsx'
import UserProfile from './Pages/UserProfile.jsx'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/sessions" element={<Sessions />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/credits" element={<Credits />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/user-profile" element={<UserProfile />} />
      </Routes>
    </Layout>
  )
}

export default App
