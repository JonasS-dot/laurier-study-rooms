import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './utils/authContext'
import HomePage from './pages/HomePage'
import BuildingRoomsPage from './pages/BuildingRoomsPage'
import SessionList from './pages/SessionList'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/sessions" element={<SessionList />} />
          <Route path="/building/:id" element={<BuildingRoomsPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App
