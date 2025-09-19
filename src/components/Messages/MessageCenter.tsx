import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { TextArea } from '../ui/TextArea';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { Send, MessageSquare, Globe } from 'lucide-react';

export function MessageCenter() {
  const { state, dispatch } = useApp();
  const { messages, classes, currentUser } = state;
  const [showComposeForm, setShowComposeForm] = useState(false);
  const [newMessage, setNewMessage] = useState({
    content: '',
    type: 'announcement' as 'direct' | 'announcement' | 'class',
    classId: '',
    receiverId: ''
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    
    const message = {
      messageId: Date.now().toString(),
      senderId: currentUser?.userId || '',
      ...newMessage,
      timestamp: new Date().toISOString()
    };

    dispatch({ type: 'ADD_MESSAGE', payload: message });
    setShowComposeForm(false);
    setNewMessage({
      content: '',
      type: 'announcement',
      classId: '',
      receiverId: ''
    });
  };

  const translateMessage = async (messageId: string) => {
    // Simulate translation - in real app, this would call translation API
    const message = messages.find(m => m.messageId === messageId);
    if (message && !message.isTranslated) {
      const translatedMessage = {
        ...message,
        content: `[TRANSLATED] ${message.content}`,
        isTranslated: true,
        originalLanguage: 'en'
      };
      
      dispatch({ type: 'ADD_MESSAGE', payload: translatedMessage });
    }
  };

  const userClasses = currentUser?.role === 'teacher' 
    ? classes.filter(c => c.teacherId === currentUser.userId)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="heading text-textPrimary">Messages</h1>
        {currentUser?.role === 'teacher' && (
          <Button onClick={() => setShowComposeForm(true)}>
            <Send className="w-4 h-4 mr-2" />
            New Message
          </Button>
        )}
      </div>

      {/* Compose Message Form */}
      {showComposeForm && (
        <Card variant="elevated">
          <form onSubmit={handleSendMessage} className="space-y-4">
            <h3 className="text-lg font-semibold text-textPrimary">Compose Message</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-textPrimary mb-1">
                  Message Type
                </label>
                <select
                  value={newMessage.type}
                  onChange={(e) => setNewMessage({ ...newMessage, type: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                >
                  <option value="announcement">School Announcement</option>
                  <option value="class">Class Message</option>
                </select>
              </div>
              
              {newMessage.type === 'class' && (
                <div>
                  <label className="block text-sm font-medium text-textPrimary mb-1">
                    Class
                  </label>
                  <select
                    value={newMessage.classId}
                    onChange={(e) => setNewMessage({ ...newMessage, classId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  >
                    <option value="">Select a class</option>
                    {userClasses.map(c => (
                      <option key={c.classId} value={c.classId}>{c.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <TextArea
              label="Message"
              value={newMessage.content}
              onChange={(e) => setNewMessage({ ...newMessage, content: e.target.value })}
              rows={4}
              placeholder="Type your message here..."
              required
            />

            <div className="flex justify-end space-x-3">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setShowComposeForm(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Send Message</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Messages List */}
      <div className="space-y-4">
        {messages.map((message) => {
          const messageClass = message.classId ? classes.find(c => c.classId === message.classId) : null;
          const sender = message.senderId === currentUser?.userId ? currentUser : null;
          
          return (
            <Card key={message.messageId}>
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar
                      initials={sender ? `${sender.firstName[0]}${sender.lastName[0]}` : 'T'}
                      alt={sender ? `${sender.firstName} ${sender.lastName}` : 'Teacher'}
                    />
                    <div>
                      <p className="font-medium text-textPrimary">
                        {sender ? `${sender.firstName} ${sender.lastName}` : 'Sarah Johnson'}
                      </p>
                      <p className="caption">
                        {new Date(message.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Badge 
                      variant={
                        message.type === 'announcement' ? 'info' :
                        message.type === 'class' ? 'success' : 'warning'
                      }
                    >
                      {message.type}
                    </Badge>
                    {message.isTranslated && (
                      <Badge variant="warning">
                        <Globe className="w-3 h-3 mr-1" />
                        Translated
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="ml-12">
                  {messageClass && (
                    <p className="caption mb-2">Class: {messageClass.name}</p>
                  )}
                  <p className="body text-textPrimary">{message.content}</p>
                  
                  {!message.isTranslated && currentUser?.role === 'parent' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => translateMessage(message.messageId)}
                      className="mt-3"
                    >
                      <Globe className="w-4 h-4 mr-1" />
                      Translate
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {messages.length === 0 && (
        <Card>
          <div className="text-center py-8">
            <MessageSquare className="w-12 h-12 text-textSecondary mx-auto mb-4" />
            <h3 className="text-lg font-medium text-textPrimary mb-2">No Messages</h3>
            <p className="caption">
              {currentUser?.role === 'teacher' 
                ? "Send your first message to get started."
                : "No messages have been posted yet."
              }
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}