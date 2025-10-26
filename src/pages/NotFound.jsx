import React, { useState, useEffect } from 'react';


const NotFound = () => (
  <div className="flex flex-col items-center justify-center min-h-[60vh]">
    <h1 className="text-6xl font-bold text-gray-800 mb-4">404</h1>
    <p className="text-xl text-gray-600 mb-8">Page not found</p>
    <a href="/" className="btn-primary">
      Go Home
    </a>
  </div>
);

export default NotFound;
