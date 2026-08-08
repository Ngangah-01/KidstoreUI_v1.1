// import React from 'react'
import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

function Topbar({ onMenuClick, onCartClick, cartOpen = false }) {
    const { user, isAuthenticated, logout, loading } = useAuth()
    const { count } = useCart()
    const [menuOpen, setMenuOpen] = useState(false)
    const location = useLocation()
    const [searchQuery, setSearchQuery] = useState(() => {
        if (location.pathname !== '/search') return ''
        return new URLSearchParams(location.search).get('q') || ''
    })
    const menuRef = useRef(null)
    const navigate = useNavigate()

    const displayName = user
        ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email
        : ''

    const initials = user
        ? `${(user.firstName || '')[0] || ''}${(user.lastName || '')[0] || ''}`.toUpperCase() ||
          (user.email?.[0] || '?').toUpperCase()
        : ''

    useEffect(() => {
        const onPointerDown = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setMenuOpen(false)
            }
        }
        document.addEventListener('mousedown', onPointerDown)
        return () => document.removeEventListener('mousedown', onPointerDown)
    }, [])

    useEffect(() => {
        if (location.pathname === '/search') {
            setSearchQuery(new URLSearchParams(location.search).get('q') || '')
        }
    }, [location.pathname, location.search])

    const handleLogout = async () => {
        setMenuOpen(false)
        await logout()
        navigate('/auth')
    }

    const handleSearch = (event) => {
        event.preventDefault()
        const query = searchQuery.trim()
        if (!query) return
        navigate(`/search?q=${encodeURIComponent(query)}`)
    }

    return (
        <div className="flex w-full min-w-0 items-center gap-2 rounded-2xl bg-white/90 p-2 shadow-sm backdrop-blur-sm sm:gap-4 sm:bg-white/80 sm:p-0 sm:pr-4 xl:bg-white/30">
            <button
           
                type="button"
                className=" ml-1 sm:ml-2 xl:hidden shrink-0 p-2 rounded-lg bg-white shadow cursor-pointer "
                onClick={onMenuClick}
                aria-label="Open menu"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
            </button>

            <form
                className="flex min-w-0 flex-1 items-center rounded-2xl bg-white p-2 shadow sm:p-3"
                onSubmit={handleSearch}
                role="search"
            >
                <div className="w-full min-w-0">
                    <input
                        className="w-full min-w-0 outline-0 text-gray-700 placeholder:text-gray-400"
                        type="search"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Search products..."
                        aria-label="Search products"
                    />
                </div>
                <button
                    type="submit"
                    className="shrink-0 rounded-full p-1 text-gray-600 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40"
                    disabled={!searchQuery.trim()}
                    aria-label="Submit product search"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3.0} stroke="currentColor" className="size-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                    </svg>
                </button>
            </form>

            <div className="flex shrink-0 items-center gap-2 sm:gap-4">
                <button
                    type="button"
                    onClick={onCartClick}
                    className={`relative cursor-pointer transition-colors ${
                        cartOpen ? 'text-indigo-500' : 'text-gray-700 hover:text-indigo-500'
                    }`}
                    aria-expanded={cartOpen}
                    aria-label={
                        cartOpen
                            ? 'Close cart'
                            : count > 0
                              ? `Open cart, ${count} items`
                              : 'Open cart'
                    }
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.0} stroke="currentColor" className="size-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                    </svg>
                    {count > 0 && (
                        <span className="rounded-full px-1.5 py-0.5 bg-red-600 border-1 border-white text-white text-xs text-center absolute -top-3 -right-2">
                            {count}
                        </span>
                    )}
                </button>
                <button
                    type="button"
                    className="relative cursor-pointer text-gray-700 hover:text-indigo-500 transition-colors"
                    aria-label="Notifications"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.0} stroke="currentColor" className="size-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />
                    </svg>
                </button>

                {loading ? (
                    <div className="size-9 sm:size-10 rounded-full bg-gray-200 animate-pulse" />
                ) : isAuthenticated ? (
                    <div className="relative" ref={menuRef}>
                        <button
                            type="button"
                            onClick={() => setMenuOpen((open) => !open)}
                            className="flex items-center gap-2 cursor-pointer"
                            aria-haspopup="menu"
                            aria-expanded={menuOpen}
                        >
                            <div className="rounded-full size-9 sm:size-10 bg-[linear-gradient(135deg,#615fff,#917efa)] text-white text-xs font-bold flex items-center justify-center">
                                {initials}
                            </div>
                            <div className="hidden md:flex items-center gap-2">
                                <span className="text-sm font-bold max-w-28 truncate">{displayName}</span>
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.7} stroke="currentColor" className="size-3">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                                </svg>
                            </div>
                        </button>

                        {menuOpen && (
                            <div
                                role="menu"
                                className="absolute right-0 top-full mt-2 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50"
                            >
                                <Link
                                    to="/settings"
                                    role="menuitem"
                                    onClick={() => setMenuOpen(false)}
                                    className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
                                >
                                    Account Settings
                                </Link>
                                <Link
                                    to="/orders"
                                    role="menuitem"
                                    onClick={() => setMenuOpen(false)}
                                    className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
                                >
                                    My Orders
                                </Link>
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={handleLogout}
                                    className="w-full text-left px-4 py-2.5 text-sm text-rose-500 hover:bg-rose-50"
                                >
                                    Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex items-center gap-2">
                        <Link
                            to="/auth"
                            className="hidden sm:inline-flex text-sm font-semibold text-gray-600 hover:text-indigo-500 px-2 py-1.5"
                        >
                            Sign In
                        </Link>
                        <Link
                            to="/auth?mode=signup"
                            className="mr-1 sm:mr-2 text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-600 rounded-full px-3.5 py-2 transition-colors"
                        >
                            Sign Up
                        </Link>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Topbar
