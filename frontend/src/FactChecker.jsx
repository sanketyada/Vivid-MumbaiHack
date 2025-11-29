import React, { useState } from 'react';
import { Search, CheckCircle, XCircle, AlertCircle, Loader2, ExternalLink, Info, Database, Globe } from 'lucide-react';

export default function FactChecker() {
  const [claim, setClaim] = useState('Is Dharmendra dead?');
  const [loading, setLoading] = useState(false);
  const [activeTest, setActiveTest] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const API_BASE = 'http://localhost:3000';

  const runTest = async (provider) => {
    if (!claim.trim()) {
      setError('Please enter a query');
      return;
    }

    setLoading(true);
    setActiveTest(provider);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`${API_BASE}/api/${provider}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: claim.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `Failed to fetch from ${provider}`);
      }

      setResult({
        type: 'provider_test',
        provider: data.provider || provider,
        raw: data.raw || data
      });
    } catch (err) {
      setError(err.message || `Error testing ${provider}`);
    } finally {
      setLoading(false);
      setActiveTest(null);
    }
  };

  const runFactCheck = async () => {
    if (!claim.trim()) {
      setError('Please enter a claim to fact-check');
      return;
    }

    setLoading(true);
    setActiveTest('fact-check');
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`${API_BASE}/api/fact-check`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ claim: claim.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fact-check');
      }

      if (data.error === 'groq_model_decommissioned') {
        setError(`Model Error: ${data.message}. ${data.recommendation}`);
        setLoading(false);
        setActiveTest(null);
        return;
      }

      setResult({
        type: 'fact_check',
        data: data
      });
    } catch (err) {
      setError(err.message || 'An error occurred while fact-checking');
    } finally {
      setLoading(false);
      setActiveTest(null);
    }
  };

  const parseAssistantResponse = (assistantRaw) => {
    if (!assistantRaw) return null;
    
    try {
      const cleaned = assistantRaw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      return JSON.parse(cleaned);
    } catch (e) {
      return null;
    }
  };

  const getVerdictIcon = (verdict) => {
    switch (verdict?.toLowerCase()) {
      case 'true':
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'false':
        return <XCircle className="w-6 h-6 text-red-500" />;
      default:
        return <AlertCircle className="w-6 h-6 text-yellow-500" />;
    }
  };

  const getVerdictColor = (verdict) => {
    switch (verdict?.toLowerCase()) {
      case 'true':
        return 'bg-green-50 border-green-200';
      case 'false':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-yellow-50 border-yellow-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Fact-Check API Tester</h1>
          <p className="text-gray-600">Test Tavily, Serper & Full Fact-Check Pipeline</p>
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Claim / Query:
          </label>
          <textarea
            value={claim}
            onChange={(e) => setClaim(e.target.value)}
            placeholder="Enter a claim or query to test..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
            rows="3"
            disabled={loading}
          />
          
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 mt-4">
            <button
              onClick={() => runTest('tavily')}
              disabled={loading || !claim.trim()}
              className="flex-1 min-w-[150px] px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {loading && activeTest === 'tavily' ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <Database className="w-5 h-5" />
                  Test Tavily
                </>
              )}
            </button>

            <button
              onClick={() => runTest('serper')}
              disabled={loading || !claim.trim()}
              className="flex-1 min-w-[150px] px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {loading && activeTest === 'serper' ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <Globe className="w-5 h-5" />
                  Test Serper
                </>
              )}
            </button>

            <button
              onClick={runFactCheck}
              disabled={loading || !claim.trim()}
              className="flex-1 min-w-[150px] px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {loading && activeTest === 'fact-check' ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Run Fact-Check
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <XCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-red-800">Error</h3>
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Results Display */}
        {result && (
          <div className="space-y-6">
            {/* Provider Test Results */}
            {result.type === 'provider_test' && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Info className="w-5 h-5" />
                  Provider: {result.provider}
                </h3>
                <div className="bg-gray-50 rounded-lg p-4 overflow-x-auto">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Raw Response:</h4>
                  <pre className="text-xs text-gray-800 whitespace-pre-wrap break-words">
                    {JSON.stringify(result.raw, null, 2)}
                  </pre>
                </div>
              </div>
            )}

            {/* Fact-Check Results */}
            {result.type === 'fact_check' && (() => {
              const data = result.data;
              const assistantRaw = data.assistant_raw || "No assistant raw text returned";
              const parsedJson = parseAssistantResponse(assistantRaw) || data.assistant_json;

              return (
                <>
                  {/* Parsed Verdict Card */}
                  {parsedJson && parsedJson.verdict && (
                    <div className={`rounded-lg border-2 p-6 ${getVerdictColor(parsedJson.verdict)}`}>
                      <div className="flex items-center gap-3 mb-4">
                        {getVerdictIcon(parsedJson.verdict)}
                        <div>
                          <h2 className="text-2xl font-bold text-gray-800">
                            {parsedJson.verdict}
                          </h2>
                          {parsedJson.confidence !== undefined && (
                            <p className="text-sm font-medium text-gray-700">
                              Confidence: {parsedJson.confidence}%
                            </p>
                          )}
                        </div>
                      </div>
                      
                      {parsedJson.short_explanation && (
                        <p className="text-gray-700 leading-relaxed mb-4">
                          {parsedJson.short_explanation}
                        </p>
                      )}

                      {parsedJson.recommended_action && (
                        <div className="pt-4 border-t border-gray-300">
                          <span className="text-sm font-medium text-gray-600">
                            Recommended Action: 
                          </span>
                          <span className="ml-2 text-sm font-semibold text-gray-800 uppercase">
                            {parsedJson.recommended_action}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Assistant Raw Response */}
                  <div className="bg-white rounded-lg shadow-lg p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-3">
                      Fact-check Result (assistant_raw):
                    </h3>
                    <div className="bg-gray-50 rounded-lg p-4 overflow-x-auto">
                      <pre className="text-xs text-gray-800 whitespace-pre-wrap break-words">
                        {assistantRaw}
                      </pre>
                    </div>
                  </div>

                  {/* Assistant JSON (Parsed) */}
                  {parsedJson && (
                    <div className="bg-white rounded-lg shadow-lg p-6">
                      <h3 className="text-lg font-bold text-gray-800 mb-3">
                        assistant_json (parsed):
                      </h3>
                      <div className="bg-gray-50 rounded-lg p-4 overflow-x-auto">
                        <pre className="text-xs text-gray-800 whitespace-pre-wrap break-words">
                          {JSON.stringify(parsedJson, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}

                  {/* Evidence */}
                  {parsedJson?.evidence && parsedJson.evidence.length > 0 && (
                    <div className="bg-white rounded-lg shadow-lg p-6">
                      <h3 className="text-lg font-bold text-gray-800 mb-4">
                        Evidence ({parsedJson.evidence.length}):
                      </h3>
                      <div className="space-y-3">
                        {parsedJson.evidence.map((item, idx) => (
                          <div key={idx} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-start justify-between mb-2">
                              <span className="text-xs font-semibold text-gray-500 uppercase">
                                {item.provider} {item.source_index && `(Source ${item.source_index})`}
                              </span>
                              {item.supports_claim && (
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  item.supports_claim === 'yes' ? 'bg-green-100 text-green-700' :
                                  item.supports_claim === 'no' ? 'bg-red-100 text-red-700' :
                                  'bg-gray-100 text-gray-700'
                                }`}>
                                  {item.supports_claim}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-700 mb-2 italic">"{item.quote}"</p>
                            {item.notes && (
                              <p className="text-xs text-gray-600 mb-2">{item.notes}</p>
                            )}
                            {item.url && (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                              >
                                View Source <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Combined Sources */}
                  {data.combined_sources && data.combined_sources.length > 0 && (
                    <div className="bg-white rounded-lg shadow-lg p-6">
                      <h3 className="text-lg font-bold text-gray-800 mb-3">
                        Sources Used (combined):
                      </h3>
                      <div className="bg-gray-50 rounded-lg p-4 overflow-x-auto">
                        <pre className="text-xs text-gray-800 whitespace-pre-wrap break-words">
                          {JSON.stringify(data.combined_sources, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}

                  {/* Full LLM Response (Debug) */}
                  <div className="bg-white rounded-lg shadow-lg p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-3">
                      Full LLM Response (for debugging):
                    </h3>
                    <div className="bg-gray-50 rounded-lg p-4 overflow-x-auto">
                      <pre className="text-xs text-gray-800 whitespace-pre-wrap break-words">
                        {JSON.stringify(data.llm_full || data.openai_response || {}, null, 2)}
                      </pre>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* Info Footer */}
        <div className="mt-8 text-center text-sm text-gray-600">
          <p>Server should be running on {API_BASE}</p>
          <p className="mt-1">Make sure TAVILY_KEY, SERPER_KEY, and GROQ_KEY are set in your .env file</p>
        </div>
      </div>
    </div>
  );
}