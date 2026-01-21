import { useParams, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { supabase } from '../utils/supabaseClient'
import RoomList from '../components/RoomList'
import UserMenu from '../components/UserMenu'

function BuildingRoomsPage() {
  const { id } = useParams()
  const [building, setBuilding] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      fetchBuilding()
    }
  }, [id])

  const fetchBuilding = async () => {
    try {
      setLoading(true)

      // Check if Supabase is configured
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
      if (!supabaseUrl) {
        // Use mock building data
        setBuilding({
          id: parseInt(id),
          name: `Building ${id}`,
        })
        setLoading(false)
        return
      }

      // Fetch building from Supabase
      const { data, error } = await supabase
        .from('buildings')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error

      setBuilding(data || { id: parseInt(id), name: `Building ${id}` })
    } catch (err) {
      console.error('Error fetching building:', err)
      // Use mock building data
      setBuilding({
        id: parseInt(id),
        name: `Building ${id}`,
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#461D7C] to-[#5a2a94] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FFC20E] mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading building...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#461D7C] to-[#5a2a94]">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                to="/"
                className="text-[#461D7C] hover:text-[#5a2a94] transition-colors duration-200"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-[#461D7C]">
                  {building?.name || `Building ${id}`}
                </h1>
                <p className="text-gray-600 mt-1">Available Study Rooms</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/sessions"
                className="text-[#461D7C] font-semibold hover:text-[#33155a] border border-[#461D7C] px-4 py-2 rounded-lg hover:bg-purple-50 transition-colors"
              >
                Find Study Sessions
              </Link>
              <UserMenu />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <RoomList buildingId={id} />
      </main>

      {/* Footer */}
      <footer className="mt-12 bg-white/10 backdrop-blur-sm py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-white/80">
            © {new Date().getFullYear()} Wilfrid Laurier University
          </p>
        </div>
      </footer>
    </div>
  )
}

export default BuildingRoomsPage
