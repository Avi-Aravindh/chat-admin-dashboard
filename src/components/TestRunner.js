import React, { useState } from 'react';
import { api } from '../services/api';
import { Play, Clock, CheckCircle, XCircle } from 'lucide-react';
import './TestRunner.css';

function TestRunner() {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState([]);

  const scenarios = [
    {
      id: 'reconnect-latency',
      name: 'Reconnection Latency Test',
      description: 'Measure time to replay messages after reconnection',
    },
    {
      id: 'cache-hit-ratio',
      name: 'Cache Hit Ratio Test',
      description: 'Test Redis cache effectiveness',
    },
    {
      id: 'llm-summary',
      name: 'LLM Summary Performance',
      description: 'Measure summary generation time and quality',
    },
    {
      id: 'high-traffic',
      name: 'High Traffic Simulation',
      description: 'Simulate 1000 messages/second load',
    },
  ];

  const runScenario = async (scenarioId) => {
    setRunning(true);
    const startTime = Date.now();

    try {
      let result = { scenario: scenarioId, status: 'running', latency: 0 };
      setResults(prev => [...prev, result]);

      if (scenarioId === 'reconnect-latency') {
        result = await testReconnectLatency();
      } else if (scenarioId === 'cache-hit-ratio') {
        result = await testCacheHitRatio();
      } else if (scenarioId === 'llm-summary') {
        result = await testLLMSummary();
      } else if (scenarioId === 'high-traffic') {
        result = await testHighTraffic();
      }

      const latency = Date.now() - startTime;
      result.latency = latency;
      result.status = 'success';

      setResults(prev => 
        prev.map(r => r.scenario === scenarioId ? result : r)
      );
    } catch (error) {
      setResults(prev =>
        prev.map(r =>
          r.scenario === scenarioId
            ? { ...r, status: 'failed', error: error.message }
            : r
        )
      );
    }

    setRunning(false);
  };

  const testReconnectLatency = async () => {
    // Generate messages first
    await api.generateMessages({
      messageCount: 500,
      channelCount: 5,
      userCount: 10,
      pattern: 'steady',
    });

    // Simulate replay request
    const startTime = Date.now();
    const response = await api.getAllMessages();
    const latency = Date.now() - startTime;

    return {
      scenario: 'reconnect-latency',
      messageCount: response.data.count,
      latency,
      metric: `${latency}ms for ${response.data.count} messages`,
    };
  };

  const testCacheHitRatio = async () => {
    const metrics = await api.getMetrics();
    const cacheRatio = metrics.data.cacheHitRatio;

    return {
      scenario: 'cache-hit-ratio',
      cacheRatio: cacheRatio.toFixed(2),
      cachedMessages: metrics.data.cachedMessages,
      totalMessages: metrics.data.totalMessages,
      metric: `${cacheRatio.toFixed(1)}% cache coverage`,
    };
  };

  const testLLMSummary = async () => {
    const startTime = Date.now();
    const response = await api.getSummary('channel-1', 0);
    const latency = Date.now() - startTime;

    return {
      scenario: 'llm-summary',
      latency,
      summaryLength: response.data.summary?.length || 0,
      messageCount: response.data.messageCount,
      metric: `${latency}ms for ${response.data.messageCount} messages`,
    };
  };

  const testHighTraffic = async () => {
    const startTime = Date.now();
    await api.generateMessages({
      messageCount: 5000,
      channelCount: 10,
      userCount: 50,
      pattern: 'high-traffic',
    });
    const latency = Date.now() - startTime;

    return {
      scenario: 'high-traffic',
      latency,
      messagesPerSecond: (5000 / (latency / 1000)).toFixed(0),
      metric: `Generated 5000 messages in ${latency}ms`,
    };
  };

  const clearResults = () => {
    setResults([]);
  };

  return (
    <div className="test-runner">
      <div className="test-runner-header">
        <h2>🧪 Test Scenarios</h2>
        <button onClick={clearResults} className="btn-clear">
          Clear Results
        </button>
      </div>

      <div className="scenarios-grid">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="scenario-card">
            <h3>{scenario.name}</h3>
            <p>{scenario.description}</p>
            <button
              onClick={() => runScenario(scenario.id)}
              disabled={running}
              className="btn-run"
            >
              <Play size={16} /> Run Test
            </button>
          </div>
        ))}
      </div>

      {results.length > 0 && (
        <div className="results-section">
          <h2>📊 Test Results</h2>
          <div className="results-table">
            <table>
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Scenario</th>
                  <th>Latency</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, index) => (
                  <tr key={index}>
                    <td>
                      {result.status === 'success' && (
                        <CheckCircle size={20} color="green" />
                      )}
                      {result.status === 'failed' && (
                        <XCircle size={20} color="red" />
                      )}
                      {result.status === 'running' && (
                        <Clock size={20} color="orange" />
                      )}
                    </td>
                    <td>{result.scenario}</td>
                    <td>{result.latency}ms</td>
                    <td>{result.metric || result.error || 'Running...'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default TestRunner;