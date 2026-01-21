import { useState } from 'react'
import { useAuth } from '../utils/authContext'
import AuthModal from './AuthModal'

function UserMenu() {
  const { user, signOut } = useAuth()
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [showMenu, setShowMenu] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    setShowMenu(false)
  }

  if (!user) {
    return (
      <>
        <>
          <button
            onClick={() => setShowAuthModal(true)}
            className="bg-[#461D7C] hover:bg-[#5a2a94] text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
          >
            Sign In
          </button>
          <AuthModal
            isOpen={showAuthModal}
            onClose={() => setShowAuthModal(false)}
          />
        </>
      </>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center space-x-2 bg-white text-[#461D7C] font-semibold py-2 px-4 rounded-lg hover:bg-gray-100 transition-colors duration-200"
      >
        <div className="w-8 h-8 bg-[#461D7C] rounded-full flex items-center justify-center">
          <span className="text-white text-sm font-bold">
            {user.email.charAt(0).toUpperCase()}
          </span>
        </div>
        <span className="hidden md:block">{user.email}</span>
        <svg
          className={`w-4 h-4 transition-transform ${showMenu ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {showMenu && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowMenu(false)}
          />
          <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
            <div className="p-4 border-b border-gray-200">
              <p className="text-sm font-semibold text-gray-800">{user.email}</p>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200"
            >
              Sign Out
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default UserMenu
