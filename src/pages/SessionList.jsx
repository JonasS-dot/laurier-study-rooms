import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../utils/supabaseClient'
import UserMenu from '../components/UserMenu'

function SessionList() {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Filters
  const [courseFilter, setCourseFilter] = useState('')
  const [buildingFilter, setBuildingFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')

  // Unique lists for dropdowns
  const [buildings, setBuildings] = useState([])

  useEffect(() => {
    fetchSessions()

    // Real-time subscription for occupancy updates
    const subscription = supabase
      .channel('public:study_sessions')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'study_sessions' }, (payload) => {
        setSessions((currentSessions) =>
          currentSessions.map((session) =>
            session.id === payload.new.id ? { ...session, ...payload.new } : session
          )
        )
      })
      .subscribe()

    return () => {
      supabase.removeChannel(subscription)
    }
  }, [])

  const fetchSessions = async () => {
    try {
      setLoading(true)

      const { data, error } = await supabase
        .from('study_sessions')
        .select('*')
        .eq('is_open', true)
        .gte('end_time', new Date().toISOString()) // Only show future/ongoing sessions
        .order('start_time', { ascending: true })

      if (error) throw error

      setSessions(data || [])

      // Extract unique buildings for filter
      const uniqueBuildings = [...new Set(data.map(s => s.building))].sort()
      setBuildings(uniqueBuildings)

    } catch (err) {
      console.error('Error fetching sessions:', err)
      setError(err.message)
      // Mock data for development if table doesn't exist yet
      if (err.message.includes('relation "study_sessions" does not exist') || err.message.includes('Missing Supabase')) {
        const mockSessions = [
          {
            id: 1,
            course_code: 'BU111',
            building: 'LAZ Hall',
            room: '101',
            start_time: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
            end_time: new Date(Date.now() + 7200000).toISOString(),
            current_occupancy: 2,
            max_capacity: 6,
            description: 'Midterm review, focusing on chapter 4-5.',
            is_open: true
          },
          {
            id: 2,
            course_code: 'CS101',
            building: 'Science Building',
            room: '204',
            start_time: new Date(Date.now() + 7200000).toISOString(), // 2 hours from now
            end_time: new Date(Date.now() + 10800000).toISOString(),
            current_occupancy: 5,
            max_capacity: 5,
            description: 'Python problem solving session.',
            is_open: true
          },
          {
            id: 3,
            course_code: 'MA122',
            building: 'Library',
            room: 'Study Room 3B',
            start_time: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
            end_time: new Date(Date.now() + 86400000 + 7200000).toISOString(),
            current_occupancy: 1,
            max_capacity: 4,
            description: 'Linear Algebra group work.',
            is_open: true
          }
        ]
        setSessions(mockSessions)
        setBuildings(['LAZ Hall', 'Science Building', 'Library'])
        setError(null)
      }
    } finally {
      setLoading(false)
    }
  }

  const joinSession = async (session) => {
    try {
      if (session.current_occupancy >= session.max_capacity) {
        alert('Session is full!')
        return
      }

      // Check current user logic here ideally, but for now we proceed with increment
      // In a real app we'd insert into session_participants first

      const { error } = await supabase
        .from('study_sessions')
        .update({ current_occupancy: session.current_occupancy + 1 })
        .eq('id', session.id)

      if (error) throw error

      alert(`Successfully joined ${session.course_code} session!`)
      // Local update will happen via subscription, but we can optimistically update too
      setSessions(curr => curr.map(s => s.id === session.id ? { ...s, current_occupancy: s.current_occupancy + 1 } : s))

    } catch (err) {
      console.error('Error joining session:', err)
      alert('Failed to join session')
    }
  }

  // Formatting helpers
  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const formatDate = (isoString) => {
    return new Date(isoString).toLocaleDateString([], { month: 'short', day: 'numeric' })
  }

  // Filter logic
  const filteredSessions = sessions.filter(session => {
    const matchesCourse = session.course_code.toLowerCase().includes(courseFilter.toLowerCase())
    const matchesBuilding = buildingFilter ? session.building === buildingFilter : true
    const matchesDate = dateFilter ? new Date(session.start_time).toISOString().split('T')[0] === dateFilter : true
    return matchesCourse && matchesBuilding && matchesDate
  })

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-[#461D7C] to-[#5a2a94] flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FFC20E]"></div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header */}
      <header className="bg-white shadow border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <Link to="/" className="text-[#461D7C] hover:text-[#33155a] mr-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </Link>
            <h1 className="text-2xl font-bold text-[#461D7C]">Find a Study Session</h1>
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
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Course Code</label>
              <input
                type="text"
                placeholder="e.g. BU111"
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-[#461D7C] focus:ring-[#461D7C]"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Building</label>
              <select
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-[#461D7C] focus:ring-[#461D7C]"
                value={buildingFilter}
                onChange={(e) => setBuildingFilter(e.target.value)}
              >
                <option value="">All Buildings</option>
                {buildings.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-[#461D7C] focus:ring-[#461D7C]"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Session List */}
        {filteredSessions.length === 0 ? (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No sessions found</h3>
            <p className="mt-1 text-sm text-gray-500">Try adjusting your filters or check back later.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSessions.map((session) => {
              const isFull = session.current_occupancy >= session.max_capacity
              const occupancyPercentage = (session.current_occupancy / session.max_capacity) * 100

              return (
                <div key={session.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden border border-gray-100">
                  <div className="bg-[#461D7C] p-4 text-white">
                    <div className="flex justify-between items-start">
                      <h3 className="text-xl font-bold">{session.course_code}</h3>
                      <span className="bg-[#FFC20E] text-[#461D7C] text-xs font-bold px-2 py-1 rounded-full uppercase">
                        {isFull ? 'Full' : 'Open'}
                      </span>
                    </div>
                    <p className="text-white/80 text-sm mt-1">{session.building} • {session.room}</p>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center text-sm text-gray-500 mb-4">
                      <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="font-medium mr-2">{formatDate(session.start_time)}</span>
                      <span>{formatTime(session.start_time)} - {formatTime(session.end_time)}</span>
                    </div>

                    <p className="text-gray-600 mb-4 text-sm line-clamp-2">
                      {session.description || "No description provided."}
                    </p>

                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Occupancy</span>
                        <span>{session.current_occupancy} / {session.max_capacity}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${isFull ? 'bg-red-500' : 'bg-green-500'}`}
                          style={{ width: `${Math.min(occupancyPercentage, 100)}%` }}
                        ></div>
                      </div>
                    </div>

                    <button
                      onClick={() => joinSession(session)}
                      disabled={isFull}
                      className={`w-full py-2 px-4 rounded-md font-medium transition-colors ${isFull
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-[#461D7C] text-white hover:bg-[#33155a] shadow-sm hover:shadow'
                        }`}
                    >
                      {isFull ? 'Session Full' : 'Join Session'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

export default SessionList
