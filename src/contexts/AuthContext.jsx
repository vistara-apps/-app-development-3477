import React, { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('educonnect_user')
    if (stored) {
      setUser(JSON.parse(stored))
    }
    setLoading(false)
  }, [])

  const login = (email, password, role) => {
    // Mock authentication - in real app would validate against backend
    const mockUser = {
      userId: '1',
      email,
      role,
      firstName: role === 'teacher' ? 'Sarah' : role === 'parent' ? 'Maria' : 'Alex',
      lastName: role === 'teacher' ? 'Johnson' : role === 'parent' ? 'Garcia' : 'Chen',
      schoolId: 'school-1',
      studentIds: role === 'parent' ? ['student-1'] : role === 'student' ? ['student-1'] : []
    }
    
    setUser(mockUser)
    localStorage.setItem('educonnect_user', JSON.stringify(mockUser))
    return mockUser
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('educonnect_user')
  }

  const value = {
    user,
    login,
    logout,
    loading
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}