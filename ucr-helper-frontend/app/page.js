// This special comment tells Next.js that this is a client-side component,
// which is necessary because we need to use state and handle user interactions.
'use client';

// Import the 'useState' hook from React. This is how we manage component state.
import { useState } from 'react';

// This is our main page component.
export default function Home() {
  // State variable to hold the text the user types into the textarea.
  const [courseDescription, setCourseDescription] = useState('');
  // State variable to hold the analysis text we get back from the AI.
  const [analysis, setAnalysis] = useState('');
  // State variable to track whether we are currently waiting for the AI's response.
  const [isLoading, setIsLoading] = useState(false);
  // State variable to hold any potential error messages.
  const [error, setError] = useState(null);

  // This function is called when the user clicks the "Analyze" button.
  const handleSubmit = async (event) => {
    // Prevent the default form submission behavior.
    event.preventDefault();
    // Set loading to true to show a loading message and disable the button.
    setIsLoading(true);
    // Clear any previous analysis or errors.
    setAnalysis('');
    setError(null);

    try {
      // Make a POST request to our backend server's '/api/analyze' endpoint.
      const response = await fetch('http://localhost:8000/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // Send the course description from our state in the request body.
        body: JSON.stringify({ courseDescription }),
      });

      // If the server responds with an error (e.g., status 500), handle it.
      if (!response.ok) {
        throw new Error('An error occurred while fetching the analysis.');
      }

      // Parse the JSON data from the successful response.
      const data = await response.json();
      // Update our state with the analysis text from the AI.
      setAnalysis(data.analysis);

    } catch (err) {
      // If anything in the 'try' block fails, catch the error.
      setError(err.message);
    } finally {
      // This block runs whether the request succeeded or failed.
      // Set loading back to false to re-enable the button.
      setIsLoading(false);
    }
  };

  // This is the JSX that defines the structure and look of our webpage.
  return (
    <main className="flex min-h-screen flex-col items-center p-8 sm:p-12 md:p-24 bg-gray-900 text-white font-sans">
      <div className="w-full max-w-2xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-400">UCR Course Prerequisite Helper</h1>
          <p className="text-gray-400 mt-2">Paste a course description below to get AI-powered insights.</p>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <textarea
            value={courseDescription}
            onChange={(e) => setCourseDescription(e.target.value)}
            placeholder="e.g., CS 180: Introduction to Software Engineering..."
            rows={8}
            className="p-4 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all resize-none"
          />
          <button
            type="submit"
            disabled={isLoading || !courseDescription}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Analyzing...' : 'Analyze Course'}
          </button>
        </form>

        {/* Conditionally render the analysis or error sections */}
        {error && (
          <div className="mt-8 p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-300">
            <p className="font-bold">Error:</p>
            <p>{error}</p>
          </div>
        )}

        {analysis && (
          <div className="mt-8 p-6 bg-gray-800 border border-gray-700 rounded-lg">
            <h2 className="text-2xl font-bold mb-4 text-blue-300">Analysis Results</h2>
            {/* The 'whitespace-pre-wrap' class preserves formatting like newlines and bullet points from the AI's response. */}
            <p className="text-gray-300 whitespace-pre-wrap">{analysis}</p>
          </div>
        )}
      </div>
    </main>
  );
}
