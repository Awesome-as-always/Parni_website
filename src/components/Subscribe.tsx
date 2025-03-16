// src/components/Subscribe.tsx
'use client';

import React, { useState } from 'react';
import { clientLogger } from '@/utils/clientLogger';

const Subscribe: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle subscription logic here
    clientLogger.info('Subscribing email:', email);
    
    // In a real implementation, you would call an API here
    // For now, just simulate success
    setSubscribed(true);
    
    // Reset form
    setEmail('');
    
    // Reset subscribed state after 3 seconds
    setTimeout(() => {
      setSubscribed(false);
    }, 3000);
  };

  return (
    <div className="mt-12 bg-indigo-100 p-8 rounded-lg">
      <h2 className="text-2xl font-bold mb-4">Subscribe to Our Newsletter</h2>
      <p className="mb-4">Stay up to date with our latest posts and updates!</p>
      
      {subscribed ? (
        <div className="text-green-600 font-semibold py-2">
          Thank you for subscribing! Check your email for confirmation.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="flex-grow px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Subscribe
          </button>
        </form>
      )}
    </div>
  );
};

export default Subscribe;