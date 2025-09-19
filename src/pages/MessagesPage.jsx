import React, { useState } from 'react'
import AppShell from '../components/AppShell'
import { useAuth } from '../contexts/AuthContext'
import { useData } from '../contexts/DataContext'
import { Send, Globe, Users, User } from 'lucide-react'

const MessagesPage = () => {
  const { user } = useAuth()
  const { messages, addMessage } = useData()
  const [newMessage, setNewMessage] = useState('')
  const [messageType, setMessageType] = useState('announcement')
  const [recipient, setRecipient] = useState('all')
  const [showComposer, setShowComposer] = useState(false)

  const handleSendMessage = () => {
    if (!newMessage.trim()) return

    addMessage({
      senderId: user.userId,
      senderName: `${user.firstName} ${user.lastName}`,
      receiverId: recipient,
      content: newMessage,
      type: messageType,
      classId: messageType === 'announcement' ? 'class-1' : null
    })

    setNewMessage('')
    setShowComposer(false)
  }

  const translateMessage = async (message) => {
    // Mock translation - in real app would call translation API
    const translations = {
      'Welcome to the new school year!': 'Bienvenidos al nuevo año escolar!',
      'Your child did excellent work': 'Su hijo hizo un trabajo excelente'
    }
    
    const translated = translations[message.content.substring(0, 30)] || `[Translated] ${message.content}`
    alert(`Translation: ${translated}`)
  }

  const filteredMessages = messages.filter(message => {
    if (user.role === 'teacher') return true
    if (message.type === 'announcement') return true
    return message.receiverId === user.userId || message.senderId === user.userId
  })

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Header with compose button */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-2xl font-bold text-textPrimary">Messages</h1>
            <p className="text-textSecondary">
              {user.role === 'teacher' ? 'Communicate with students and parents' : 'Stay connected with teachers and school updates'}
            </p>
          </div>
          
          {(user.role === 'teacher' || user.role === 'parent') && (
            <button
              onClick={() => setShowComposer(!showComposer)}
              className="btn-primary flex items-center"
            >
              <Send className="w-4 h-4 mr-2" />
              New Message
            </button>
          )}
        </div>

        {/* Message Composer */}
        {showComposer && (
          <div className="card animate-slide-up">
            <h3 className="text-lg font-semibold mb-4">Compose Message</h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Message Type</label>
                  <select
                    value={messageType}
                    onChange={(e) => setMessageType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="announcement">Class Announcement</option>
                    <option value="direct">Direct Message</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Recipient</label>
                  <select
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="all">All Class Members</option>
                    <option value="parents">Parents Only</option>
                    <option value="students">Students Only</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Message</label>
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message here..."
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent resize-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3">
                <button
                  onClick={() => setShowComposer(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim()}
                  className="btn-primary disabled:opacity-50"
                >
                  Send Message
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Messages List */}
        <div className="space-y-4">
          {filteredMessages.map((message) => (
            <div key={message.messageId} className="card animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start mb-3">
                <div className="flex items-center space-x-2 mb-2 sm:mb-0">
                  <div className="flex items-center">
                    {message.type === 'announcement' ? (
                      <Users className="w-4 h-4 text-accent mr-2" />
                    ) : (
                      <User className="w-4 h-4 text-primary mr-2" />
                    )}
                    <span className="font-semibold">{message.senderName}</span>
                  </div>
                  <span className="px-2 py-1 text-xs bg-gray-100 rounded-full">
                    {message.type === 'announcement' ? 'Class Announcement' : 'Direct Message'}
                  </span>
                </div>
                
                <div className="flex items-center space-x-2 text-sm text-textSecondary">
                  <span>{message.timestamp.toLocaleDateString()} at {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  <button
                    onClick={() => translateMessage(message)}
                    className="p-1 hover:bg-gray-100 rounded"
                    title="Translate message"
                  >
                    <Globe className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <p className="text-textPrimary leading-relaxed">{message.content}</p>
            </div>
          ))}

          {filteredMessages.length === 0 && (
            <div className="card text-center py-12">
              <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-textSecondary mb-2">No messages yet</h3>
              <p className="text-textSecondary">
                {user.role === 'teacher' 
                  ? "Start communicating with your class by sending an announcement." 
                  : "Messages from teachers will appear here."
                }
              </p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  )
}

export default MessagesPage