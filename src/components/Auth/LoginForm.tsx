import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';

export function LoginForm() {
  const { dispatch } = useApp();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'teacher' | 'student' | 'parent'>('teacher');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Demo user data
    const user = {
      userId: `${role}1`,
      email,
      role,
      firstName: role === 'teacher' ? 'Sarah' : role === 'student' ? 'Alex' : 'Maria',
      lastName: role === 'teacher' ? 'Johnson' : role === 'student' ? 'Smith' : 'Garcia',
      schoolId: 'school1',
      ...(role === 'parent' && { studentIds: ['student1'] })
    };

    dispatch({ type: 'SET_USER', payload: user });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg px-4">
      <Card variant="elevated" className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-accent rounded-lg flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl">EC</span>
          </div>
          <h1 className="text-2xl font-bold text-textPrimary">Welcome to EduConnect</h1>
          <p className="text-textSecondary mt-2">Sign in to your account</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />

          <div>
            <label className="block text-sm font-medium text-textPrimary mb-2">
              I am a:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['teacher', 'student', 'parent'].map((userRole) => (
                <button
                  key={userRole}
                  type="button"
                  onClick={() => setRole(userRole as any)}
                  className={`
                    px-3 py-2 rounded-md text-sm font-medium transition-colors capitalize
                    ${role === userRole 
                      ? 'bg-primary text-white' 
                      : 'bg-gray-100 text-textPrimary hover:bg-gray-200'
                    }
                  `}
                >
                  {userRole}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full">
            Sign In
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-textSecondary">
            Demo accounts available for all roles
          </p>
        </div>
      </Card>
    </div>
  );
}