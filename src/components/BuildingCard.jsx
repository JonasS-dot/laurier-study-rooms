import { Link } from 'react-router-dom'

function BuildingCard({ building }) {
  const { id, name, available_rooms = 0, total_rooms = 0 } = building

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden border-2 border-transparent hover:border-[#461D7C]">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-xl font-bold text-[#461D7C]">{name}</h3>
          <div className="flex items-center space-x-1">
            <svg
              className="w-5 h-5 text-[#FFC20E]"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 01.787 1.838l-7 3a1 1 0 01-.394 0l-7-3a1 1 0 110-1.838l1.94-.831-1.94-.831a1 1 0 010-1.838l7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
            </svg>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-600">Available Rooms</span>
            <span className="font-semibold text-[#461D7C]">
              {available_rooms} / {total_rooms}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-[#461D7C] h-2 rounded-full transition-all duration-300"
              style={{
                width: `${total_rooms > 0 ? (available_rooms / total_rooms) * 100 : 0}%`,
              }}
            ></div>
          </div>
        </div>

        <Link
          to={`/building/${id}`}
          className="block w-full bg-[#461D7C] hover:bg-[#5a2a94] text-white font-semibold py-2 px-4 rounded-lg text-center transition-colors duration-200"
        >
          View Rooms
        </Link>
      </div>
    </div>
  )
}

export default BuildingCard
