import React from 'react';
import { useApp } from '../../contexts/AppContext';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { MessageSquare, Calendar, ClipboardList, FileText } from 'lucide-react';

export function Dashboard() {
  const { state, dispatch } = useApp();
  const { messages, assignments, forms, currentUser } = state;

  const recentMessages = messages.slice(0, 3);
  const upcomingAssignments = assignments
    .filter(a => new Date(a.dueDate) > new Date())
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3);

  const stats = [
    {
      label: 'Unread Messages',
      value: messages.length,
      icon: MessageSquare,
      color: 'text-blue-600'
    },
    {
      label: 'Pending Assignments',
      value: assignments.filter(a => a.status === 'pending').length,
      icon: ClipboardList,
      color: 'text-orange-600'
    },
    {
      label: 'Active Forms',
      value: forms.length,
      icon: FileText,
      color: 'text-green-600'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="heading text-textPrimary">
          Welcome back, {currentUser?.firstName}!
        </h1>
        <p className="caption mt-1">
          Here's what's happening in your classes today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} variant="elevated">
              <div className="flex items-center">
                <Icon className={`w-8 h-8 ${stat.color}`} />
                <div className="ml-4">
                  <p className="text-2xl font-bold text-textPrimary">{stat.value}</p>
                  <p className="caption">{stat.label}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Announcements */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-textPrimary">Recent Announcements</h2>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => dispatch({ type: 'SET_VIEW', payload: 'messages' })}
            >
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {recentMessages.length > 0 ? (
              recentMessages.map((message) => (
                <div key={message.messageId} className="p-3 bg-gray-50 rounded-md">
                  <p className="body text-textPrimary">{message.content}</p>
                  <div className="flex items-center justify-between mt-2">
                    <Badge variant="info">{message.type}</Badge>
                    <span className="caption">
                      {new Date(message.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="caption text-center py-4">No recent announcements</p>
            )}
          </div>
        </Card>

        {/* Upcoming Assignments */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-textPrimary">Upcoming Assignments</h2>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => dispatch({ type: 'SET_VIEW', payload: 'assignments' })}
            >
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {upcomingAssignments.length > 0 ? (
              upcomingAssignments.map((assignment) => (
                <div key={assignment.assignmentId} className="p-3 bg-gray-50 rounded-md">
                  <h3 className="font-medium text-textPrimary">{assignment.title}</h3>
                  <p className="caption mt-1">{assignment.description}</p>
                  <div className="flex items-center justify-between mt-2">
                    <Badge 
                      variant={
                        new Date(assignment.dueDate) < new Date(Date.now() + 86400000) 
                          ? 'warning' 
                          : 'info'
                      }
                    >
                      {assignment.points} pts
                    </Badge>
                    <span className="caption">
                      Due: {new Date(assignment.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="caption text-center py-4">No upcoming assignments</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}