import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  RefreshCw, Database, Zap, TrendingUp, Activity 
} from 'lucide-react';
import './Dashboard.css';
import TestRunner from '../components/TestRunner';

function Dashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      const response = await api.getMetrics();
      setMetrics(response.data);
    } catch (error) {
      console.error('Error loading metrics:', error);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Are you sure you want to reset the database?')) return;
    
    setLoading(true);
    setStatus('Resetting database...');
    try {
      await api.resetDatabase();
      setStatus('✅ Database reset successfully!');
      setTimeout(() => loadMetrics(), 1000);
    } catch (error) {
      setStatus('❌ Failed to reset database');
    }
    setLoading(false);
  };

  const handleGenerate = async (pattern) => {
    setLoading(true);
    setStatus(`Generating messages with ${pattern} pattern...`);
    try {
      await api.generateMessages({
        messageCount: 5000,
        channelCount: 10,
        userCount: 20,
        pattern
      });
      setStatus(`✅ Generated 5000 messages (${pattern} pattern)!`);
      setTimeout(() => loadMetrics(), 1000);
    } catch (error) {
      setStatus('❌ Failed to generate messages');
    }
    setLoading(false);
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>📊 Chat System Admin Dashboard</h1>
        <button onClick={loadMetrics} className="btn-refresh">
          <RefreshCw size={16} /> Refresh
        </button>
      </header>

      {/* Status Bar */}
      {status && (
        <div className="status-bar">
          {status}
        </div>
      )}

      {/* Control Panel */}
      <div className="control-panel">
        <h2>🎮 Control Panel</h2>
        <div className="button-grid">
          <button 
            onClick={handleReset} 
            disabled={loading}
            className="btn btn-danger"
          >
            <Database size={20} /> Reset Database
          </button>
          
          <button 
            onClick={() => handleGenerate('steady')} 
            disabled={loading}
            className="btn btn-primary"
          >
            <Zap size={20} /> Generate Steady Pattern
          </button>
          
          <button 
            onClick={() => handleGenerate('bursty')} 
            disabled={loading}
            className="btn btn-warning"
          >
            <Activity size={20} /> Generate Bursty Pattern
          </button>
          
          <button 
            onClick={() => handleGenerate('high-traffic')} 
            disabled={loading}
            className="btn btn-success"
          >
            <TrendingUp size={20} /> Generate High Traffic
          </button>
        </div>
      </div>

      {/* Metrics Overview */}
      {metrics && (
        <>
          <div className="metrics-grid">
            <div className="metric-card">
              <h3>Total Messages</h3>
              <div className="metric-value">{metrics.totalMessages.toLocaleString()}</div>
            </div>
            
            <div className="metric-card">
              <h3>Channels</h3>
              <div className="metric-value">{metrics.channelCount}</div>
            </div>
            
            <div className="metric-card">
              <h3>Cached Messages</h3>
              <div className="metric-value">{metrics.cachedMessages}</div>
            </div>
            
            <div className="metric-card">
              <h3>Cache Coverage</h3>
              <div className="metric-value">
                {metrics.cacheHitRatio.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Channel Distribution Chart */}
          <div className="chart-container">
            <h2>📈 Messages per Channel</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={metrics.channels}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="channelId" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" name="Messages" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
      <TestRunner />
    </div>
  );
}

export default Dashboard;