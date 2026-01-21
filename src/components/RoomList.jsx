import { useState, useEffect } from 'react'
import { supabase } from '../utils/supabaseClient'
import RoomCard from './RoomCard'
import BookingModal from './BookingModal'

function RoomList({ buildingId }) {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all') // all, available, booked
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [showBookingModal, setShowBookingModal] = useState(false)

  useEffect(() => {
    if (buildingId) {
      fetchRooms()
    }
  }, [buildingId])

  const fetchRooms = async () => {
    try {
      setLoading(true)
      setError(null)

      // Check if Supabase is configured
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
      if (!supabaseUrl) {
        throw new Error('Missing Supabase configuration')
      }

      // Fetch rooms
      const { data: roomsData, error: roomsError } = await supabase
        .from('rooms')
        .select('*')
        .eq('building_id', buildingId)
        .order('room_number', { ascending: true })

      if (roomsError) throw roomsError

      // Fetch active sessions for right now
      const now = new Date().toISOString()
      const { data: activeSessions, error: sessionsError } = await supabase
        .from('study_sessions')
        .select('room_id')
        .lte('start_time', now)
        .gte('end_time', now)
        .in('room_id', roomsData.map(r => r.id))

      if (sessionsError) throw sessionsError

      // Create a set of occupied room IDs
      const occupiedRoomIds = new Set(activeSessions?.map(s => s.room_id) || [])

      // Map rooms with dynamic availability
      const roomsWithAvailability = roomsData.map(room => ({
        ...room,
        is_available: !occupiedRoomIds.has(room.id)
      }))

      setRooms(roomsWithAvailability)
    } catch (err) {
      console.error('Error fetching rooms:', err)
      setError(err.message)
      // Mock data handling
      if (
        err.message.includes('Missing Supabase') ||
        err.message.includes('Missing Supabase environment variables')
      ) {
        setError(null)
        setRooms([
          {
            id: 1,
            room_number: '101',
            capacity: 4,
            equipment: ['whiteboard', 'TV', 'projector'],
            is_available: true,
          },
          {
            id: 2,
            room_number: '102',
            capacity: 6,
            equipment: ['whiteboard', 'computer'],
            is_available: true,
          },
          {
            id: 3,
            room_number: '103',
            capacity: 8,
            equipment: ['whiteboard', 'TV', 'projector', 'printer'],
            is_available: false,
          },
          {
            id: 4,
            room_number: '104',
            capacity: 2,
            equipment: ['whiteboard'],
            is_available: true,
          },
          {
            id: 5,
            room_number: '201',
            capacity: 10,
            equipment: ['TV', 'projector', 'computer'],
            is_available: true,
          },
        ])
      }
    } finally {
      setLoading(false)
    }
  }

  const handleBook = (room) => {
    console.log('handleBook called with room:', room)
    setSelectedRoom(room)
    setShowBookingModal(true)
    console.log('State updated - selectedRoom and showBookingModal should be set')
  }

  const handleCloseBookingModal = () => {
    setShowBookingModal(false)
    setSelectedRoom(null)
    // Refresh rooms after booking
    fetchRooms()
  }

  const filteredRooms = rooms.filter((room) => {
    if (filter === 'available') return room.is_available
    if (filter === 'booked') return !room.is_available
    return true
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FFC20E] mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading rooms...</p>
        </div>
      </div>
    )
  }

  if (error && rooms.length === 0) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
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
        <h2 className="text-xl font-bold text-red-800 mb-2">Error Loading Rooms</h2>
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={fetchRooms}
          className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div>
      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg font-semibold transition-colors duration-200 ${filter === 'all'
            ? 'bg-[#461D7C] text-white'
            : 'bg-white text-[#461D7C] hover:bg-gray-100'
            }`}
        >
          All Rooms ({rooms.length})
        </button>
        <button
          onClick={() => setFilter('available')}
          className={`px-4 py-2 rounded-lg font-semibold transition-colors duration-200 ${filter === 'available'
            ? 'bg-[#461D7C] text-white'
            : 'bg-white text-[#461D7C] hover:bg-gray-100'
            }`}
        >
          Available ({rooms.filter((r) => r.is_available).length})
        </button>
        <button
          onClick={() => setFilter('booked')}
          className={`px-4 py-2 rounded-lg font-semibold transition-colors duration-200 ${filter === 'booked'
            ? 'bg-[#461D7C] text-white'
            : 'bg-white text-[#461D7C] hover:bg-gray-100'
            }`}
        >
          Booked ({rooms.filter((r) => !r.is_available).length})
        </button>
      </div>

      {/* Rooms Grid */}
      {filteredRooms.length === 0 ? (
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
            No Rooms Found
          </h2>
          <p className="text-gray-500">
            {filter === 'available'
              ? 'There are no available rooms in this building.'
              : filter === 'booked'
                ? 'There are no booked rooms in this building.'
                : 'There are no rooms in this building.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room) => (
            <RoomCard key={room.id} room={room} onBook={handleBook} />
          ))}
        </div>
      )}

      {/* Booking Modal */}
      <BookingModal
        isOpen={showBookingModal && selectedRoom !== null}
        onClose={handleCloseBookingModal}
        room={selectedRoom}
      />
    </div>
  )
}

export default RoomList
