import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import BuildingCard from '../components/BuildingCard'
import UserMenu from '../components/UserMenu'
import { supabase } from '../utils/supabaseClient'

function HomePage() {
  const [buildings, setBuildings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchBuildings()
  }, [])

  const fetchBuildings = async () => {
    try {
      setLoading(true)
      setError(null)

      // Check if Supabase is configured
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
      if (!supabaseUrl) {
        throw new Error('Missing Supabase configuration')
      }

      // Fetch buildings from Supabase
      const { data, error: supabaseError } = await supabase
        .from('buildings')
        .select('*')
        .order('name', { ascending: true })

      if (supabaseError) throw supabaseError

      // For each building, count available rooms
      const buildingsWithCounts = await Promise.all(
        (data || []).map(async (building) => {
          // Count total rooms
          const { count: totalRooms } = await supabase
            .from('rooms')
            .select('*', { count: 'exact', head: true })
            .eq('building_id', building.id)

          // Count available rooms (rooms without active bookings)
          const { count: availableRooms } = await supabase
            .from('rooms')
            .select('*', { count: 'exact', head: true })
            .eq('building_id', building.id)
            .eq('is_available', true)

          return {
            ...building,
            total_rooms: totalRooms || 0,
            available_rooms: availableRooms || 0,
          }
        })
      )

      setBuildings(buildingsWithCounts)
    } catch (err) {
      console.error('Error fetching buildings:', err)
      setError(err.message)
      // For development, show mock data if Supabase isn't configured
      if (err.message.includes('Missing Supabase') || err.message.includes('Missing Supabase environment variables')) {
        setError(null) // Clear error for mock data
        setBuildings([
          {
            id: 1,
            name: 'Library Building',
            total_rooms: 12,
            available_rooms: 8,
          },
          {
            id: 2,
            name: 'Science Building',
            total_rooms: 15,
            available_rooms: 10,
          },
          {
            id: 3,
            name: 'Arts Building',
            total_rooms: 9,
            available_rooms: 5,
          },
          {
            id: 4,
            name: 'Business Building',
            total_rooms: 11,
            available_rooms: 7,
          },
        ])
      }
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#461D7C] to-[#5a2a94] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FFC20E] mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading buildings...</p>
        </div>
      </div>
    )
  }

  if (error && buildings.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#461D7C] to-[#5a2a94] flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full">
          <div className="text-red-600 mb-4">
            <svg
              className="w-12 h-12 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-[#461D7C] mb-2">
            Error Loading Buildings
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchBuildings}
            className="w-full bg-[#461D7C] hover:bg-[#5a2a94] text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
          >
            Try Again
          </button>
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
            <div>
              <h1 className="text-3xl font-bold text-[#461D7C]">
                Laurier Study Rooms
              </h1>
              <p className="text-gray-600 mt-1">
                Find and book study rooms across campus
              </p>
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
        {buildings.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <svg
              className="w-16 h-16 text-gray-400 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
            <h2 className="text-xl font-semibold text-gray-700 mb-2">
              No Buildings Found
            </h2>
            <p className="text-gray-500">
              There are no buildings available at this time.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-white mb-2">
                Select a Building
              </h2>
              <p className="text-white/80">
                {buildings.length} building{buildings.length !== 1 ? 's' : ''}{' '}
                available
              </p>
            </div>

            {/* Buildings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {buildings.map((building) => (
                <BuildingCard key={building.id} building={building} />
              ))}
            </div>
          </>
        )}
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

export default HomePage
