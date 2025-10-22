import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCode, FiGithub, FiZap, FiPlay, FiStar, FiUsers, FiTrendingUp, FiArrowRight } from 'react-icons/fi';

export default function HomePage() {
  const [projectId, setProjectId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleNewProject = async () => {
    setIsLoading(true);
    // Simulate loading delay for better UX
    await new Promise(resolve => setTimeout(resolve, 800));
    const newProjectId = Math.random().toString(36).substring(2, 9);
    navigate(`/project/${newProjectId}`);
  };

  const handleLoadProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (projectId.trim()) {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      navigate(`/project/${projectId.trim()}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
        <div className="absolute top-40 left-1/2 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4">
        <div className="text-center max-w-4xl w-full">
          {/* Hero Section */}
          <div className="mb-16 animate-fade-in">
        <div className="flex items-center justify-center mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full blur-lg opacity-75 animate-pulse"></div>
                <FiCode className="relative text-6xl text-white animate-bounce" />
              </div>
              <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent ml-4">
                CipherStudio
              </h1>
        </div>
        
            <p className="text-xl md:text-2xl text-gray-300 mb-6 max-w-3xl mx-auto leading-relaxed">
              The ultimate browser-based React IDE. Create, edit, and preview React projects with 
              <span className="text-purple-400 font-semibold"> lightning-fast </span>
              performance right in your browser.
            </p>

            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-8 mb-12 text-gray-400">
              <div className="flex items-center gap-2">
                <FiUsers className="text-purple-400" />
                <span>10K+ Developers</span>
              </div>
              <div className="flex items-center gap-2">
                <FiStar className="text-yellow-400" />
                <span>4.9/5 Rating</span>
              </div>
              <div className="flex items-center gap-2">
                <FiTrendingUp className="text-green-400" />
                <span>99.9% Uptime</span>
              </div>
            </div>
          </div>

          {/* Main Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto mb-16">
            {/* New Project Card */}
            <div className="group relative animate-fade-in">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative bg-gray-900/80 backdrop-blur-sm p-8 rounded-2xl border border-gray-700 hover:border-purple-500/50 transition-all duration-300 hover:scale-105 hover-lift">
                <div className="flex items-center mb-6">
                  <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl mr-4">
                    <FiZap className="text-2xl text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">Start New Project</h2>
                </div>
                <p className="text-gray-300 mb-6 text-lg">
                  Begin your coding journey with a fresh React project. 
                  Pre-configured with modern tools and best practices.
                </p>
            <button
              onClick={handleNewProject}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <FiPlay className="text-xl" />
              Create New Project
                      <FiArrowRight className="text-xl" />
                    </>
                  )}
            </button>
          </div>
            </div>

            {/* Open Project Card */}
            <div className="group relative animate-fade-in" style={{animationDelay: '0.2s'}}>
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative bg-gray-900/80 backdrop-blur-sm p-8 rounded-2xl border border-gray-700 hover:border-blue-500/50 transition-all duration-300 hover:scale-105 hover-lift">
                <div className="flex items-center mb-6">
                  <div className="p-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl mr-4">
                    <FiGithub className="text-2xl text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">Open Project</h2>
                </div>
                <p className="text-gray-300 mb-6 text-lg">
                  Continue working on your existing projects. 
                  Just enter your project ID to get started.
                </p>
                <form onSubmit={handleLoadProject} className="space-y-4">
                  <div className="relative">
              <input
                type="text"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                placeholder="Enter project ID"
                      className="w-full bg-gray-800/50 border border-gray-600 rounded-xl px-4 py-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
              />
                    <FiCode className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  </div>
              <button
                type="submit"
                    disabled={!projectId.trim() || isLoading}
                    className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Loading...
                      </>
                    ) : (
                      <>
                        <FiArrowRight className="text-xl" />
                        Open Project
                      </>
                    )}
              </button>
            </form>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 max-w-4xl mx-auto">
            <div className="text-center p-6 bg-gray-900/40 backdrop-blur-sm rounded-xl border border-gray-700 hover:border-purple-500/50 transition-all duration-300 hover-lift animate-fade-in" style={{animationDelay: '0.4s'}}>
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <FiCode className="text-xl text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Live Preview</h3>
              <p className="text-gray-400 text-sm">See your changes instantly as you code</p>
            </div>
            <div className="text-center p-6 bg-gray-900/40 backdrop-blur-sm rounded-xl border border-gray-700 hover:border-blue-500/50 transition-all duration-300 hover-lift animate-fade-in" style={{animationDelay: '0.6s'}}>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <FiZap className="text-xl text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Fast Performance</h3>
              <p className="text-gray-400 text-sm">Optimized for speed and efficiency</p>
            </div>
            <div className="text-center p-6 bg-gray-900/40 backdrop-blur-sm rounded-xl border border-gray-700 hover:border-green-500/50 transition-all duration-300 hover-lift animate-fade-in" style={{animationDelay: '0.8s'}}>
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                <FiGithub className="text-xl text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Easy Sharing</h3>
              <p className="text-gray-400 text-sm">Share your projects with a simple link</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
