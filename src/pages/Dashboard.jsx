import React from 'react'
import AppShell from '../components/AppShell'
import { useAuth } from '../contexts/AuthContext'
import { useData } from '../contexts/DataContext'
import { MessageSquare, FileText, ClipboardList, Calendar } from 'lucide-react'

const Dashboard = () => {
  const { user } = useAuth()
  const { messages, assignments, forms } = useData()

  const recentMessages = messages.slice(0, 3)
  const upcomingAssignments = assignments
    .filter(a => new Date(a.dueDate) > new Date())
    .slice(0, 3)
  const pendingForms = forms
    .filter(f => !f.submissions.some(s => s.submitterId === user.userId))
    .slice(0, 3)

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="card">
          <h1 className="text-2xl font-bold text-textPrimary mb-2">
            {getGreeting()}, {user?.firstName}!
          </h1>
          <p className="text-textSecondary">
            {user?.role === 'teacher' && "Here's what's happening in your classes today."}
            {user?.role === 'parent' && "Stay updated on your child's progress and school announcements."}
            {user?.role === 'student' && "Check your assignments and stay connected with your classes."}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {/* Recent Messages */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center">
                <MessageSquare className="w-5 h-5 mr-2 text-accent" />
                Recent Messages
              </h2>
            </div>
            <div className="space-y-3">
              {recentMessages.length > 0 ? (
                recentMessages.map((message) => (
                  <div key={message.messageId} className="p-3 bg-gray-50 rounded-md">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-medium text-sm">{message.senderName}</span>
                      <span className="text-xs text-textSecondary">
                        {message.timestamp.toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-textSecondary line-clamp-2">
                      {message.content}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-textSecondary text-sm">No recent messages</p>
              )}
            </div>
          </div>

          {/* Upcoming Assignments */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center">
                <FileText className="w-5 h-5 mr-2 text-accent" />
                {user?.role === 'teacher' ? 'Recent Assignments' : 'Upcoming Assignments'}
              </h2>
            </div>
            <div className="space-y-3">
              {upcomingAssignments.length > 0 ? (
                upcomingAssignments.map((assignment) => (
                  <div key={assignment.assignmentId} className="p-3 bg-gray-50 rounded-md">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-medium text-sm">{assignment.title}</span>
                      <span className="text-xs text-textSecondary">
                        Due: {new Date(assignment.dueDate).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-textSecondary line-clamp-2">
                      {assignment.description}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-textSecondary text-sm">No upcoming assignments</p>
              )}
            </div>
          </div>

          {/* Pending Forms */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center">
                <ClipboardList className="w-5 h-5 mr-2 text-accent" />
                Pending Forms
              </h2>
            </div>
            <div className="space-y-3">
              {pendingForms.length > 0 ? (
                pendingForms.map((form) => (
                  <div key={form.formId} className="p-3 bg-gray-50 rounded-md">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-medium text-sm">{form.title}</span>
                      <span className="text-xs text-textSecondary">
                        Due: {new Date(form.expiryDate).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-textSecondary line-clamp-2">
                      {form.description}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-textSecondary text-sm">No pending forms</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Stats for Teachers */}
        {user?.role === 'teacher' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card text-center">
              <div className="text-2xl font-bold text-accent">{assignments.length}</div>
              <div className="text-sm text-textSecondary">Total Assignments</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-bold text-primary">{messages.length}</div>
              <div className="text-sm text-textSecondary">Messages Sent</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-bold text-orange-500">{forms.length}</div>
              <div className="text-sm text-textSecondary">Active Forms</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-bold text-green-500">95%</div>
              <div className="text-sm text-textSecondary">Class Attendance</div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}

export default Dashboard