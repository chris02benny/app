import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../../contexts/ToastContext';

const SelectRolePage = () => {
  const [selectedRole, setSelectedRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const email = searchParams.get('email');
  const name = searchParams.get('name');

  useEffect(() => {
    if (!email || !name) {
      navigate('/login');
    }
  }, [email, name, navigate]);

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedRole) {
      showToast('Please select a role', 'error');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/google/complete-registration`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Important for session cookies
        body: JSON.stringify({ role: selectedRole })
      });

      const data = await response.json();

      if (data.success) {
        showToast('Registration completed! Please check your email to verify your account.', 'success');
        navigate('/login?registered=true');
      } else {
        showToast(data.message || 'Registration failed. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Registration error:', error);
      showToast('Registration failed. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    {
      id: 'business',
      title: 'Business',
      description: 'Manage your fleet, hire drivers, and grow your transportation business',
      icon: '🏢',
      features: ['Hire drivers', 'Manage vehicles', 'Track operations', 'Business analytics']
    },
    {
      id: 'driver',
      title: 'Driver',
      description: 'Find driving opportunities and manage your professional profile',
      icon: '🚗',
      features: ['Find jobs', 'Manage profile', 'Track earnings', 'Get reviews']
    },
    {
      id: 'customer',
      title: 'Customer',
      description: 'Book rides and transportation services easily',
      icon: '👤',
      features: ['Book rides', 'Track trips', 'Rate drivers', 'Manage bookings']
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            Welcome to MobiTrak, {name}!
          </h1>
          <p className="text-gray-300 text-lg">
            Please select your role to complete your registration
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            {roles.map((role) => (
              <div
                key={role.id}
                className={`relative cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                  selectedRole === role.id
                    ? 'ring-2 ring-[#fabb24] bg-[#fabb24]/10'
                    : 'hover:bg-gray-700/50'
                } bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700`}
                onClick={() => handleRoleSelect(role.id)}
              >
                <div className="text-center">
                  <div className="text-4xl mb-4">{role.icon}</div>
                  <h3 className="text-xl font-semibold text-white mb-2">{role.title}</h3>
                  <p className="text-gray-300 text-sm mb-4">{role.description}</p>
                  
                  <div className="space-y-2">
                    {role.features.map((feature, index) => (
                      <div key={index} className="flex items-center text-sm text-gray-400">
                        <span className="w-2 h-2 bg-[#fabb24] rounded-full mr-2"></span>
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
                
                {selectedRole === role.id && (
                  <div className="absolute top-4 right-4">
                    <div className="w-6 h-6 bg-[#fabb24] rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-black" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              type="submit"
              disabled={!selectedRole || loading}
              className={`px-8 py-3 rounded-lg font-semibold text-lg transition-all duration-300 ${
                selectedRole && !loading
                  ? 'bg-[#fabb24] text-black hover:bg-[#facc4d] transform hover:scale-105'
                  : 'bg-gray-600 text-gray-400 cursor-not-allowed'
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black mr-2"></div>
                  Completing Registration...
                </div>
              ) : (
                'Complete Registration'
              )}
            </button>
          </div>
        </form>

        <div className="text-center mt-6">
          <p className="text-gray-400 text-sm">
            You'll receive a verification email at <span className="text-[#fabb24]">{email}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SelectRolePage;

