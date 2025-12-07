import React from 'react';
import Link from 'next/link';

const Page: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white p-6">
      <h1 className="text-4xl md:text-6xl font-bold mb-6 text-center">
        Welcome to LearnLYNK Assignment
      </h1>

      <p className="text-lg md:text-2xl mb-8 text-center">
        Let's get started with your tasks and projects
      </p>

      <Link
        href="/login"
        className="bg-white text-indigo-600 font-semibold px-8 py-3 rounded-lg shadow-lg hover:bg-gray-100 transition transform hover:scale-105"
      >
        Go to Dashboard
      </Link>
    </div>
  );
};

export default Page;