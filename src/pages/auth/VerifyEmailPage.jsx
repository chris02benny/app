import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useToast } from '../../contexts/ToastContext';

const VerifyEmailPage = () => {
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const token = searchParams.get('token');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Invalid verification link');
      setLoading(false);
      return;
    }

    // The verification is handled by the backend redirect
    // This page is just for display purposes
    setStatus('success');
    setMessage('Email verified successfully! You can now log in.');
    setLoading(false);
  }, [token]);

  const handleResendVerification = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/resend-verification`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: searchParams.get('email') })
      });

      const data = await response.json();

      if (data.success) {
        showToast('Verification email sent successfully!', 'success');
      } else {
        showToast(data.message || 'Failed to resend verification email', 'error');
      }
    } catch (error) {
      console.error('Resend verification error:', error);
      showToast('Failed to resend verification email', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#fabb24] mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-white mb-2">Verifying Email...</h2>
          <p className="text-gray-300">Please wait while we verify your email address.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-gray-800/50 backdrop-blur-sm rounded-xl p-8 border border-gray-700 text-center">
        {status === 'success' ? (
          <>
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-white mb-4">Email Verified!</h1>
            <p className="text-gray-300 mb-6">{message}</p>
            <button
              onClick={() => navigate('/login')}
              className="w-full bg-[#fabb24] text-black font-semibold py-3 px-6 rounded-lg hover:bg-[#facc4d] transition-colors duration-300"
            >
              Go to Login
            </button>
          </>
        ) : (
          <>
            <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-white mb-4">Verification Failed</h1>
            <p className="text-gray-300 mb-6">{message}</p>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/login')}
                className="w-full bg-[#fabb24] text-black font-semibold py-3 px-6 rounded-lg hover:bg-[#facc4d] transition-colors duration-300"
              >
                Go to Login
              </button>
              <button
                onClick={handleResendVerification}
                disabled={loading}
                className="w-full bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-gray-500 transition-colors duration-300 disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Resend Verification Email'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmailPage;

