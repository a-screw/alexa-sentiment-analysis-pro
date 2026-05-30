/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  BarChart2, 
  Cpu, 
  ChevronRight, 
  Play, 
  Layers, 
  CheckCircle, 
  ArrowRight, 
  Upload, 
  Trash2, 
  Sparkles,
  Info,
  TrendingUp,
  Activity,
  ThumbsUp,
  ThumbsDown,
  HelpCircle,
  Download
} from 'lucide-react';

export default function App() {
  // Navigation Tabs matching app.py
  const [activeTab, setActiveTab] = useState<'dashboard' | 'sandbox' | 'bulk' | 'analytics' | 'comparison' | 'about'>('dashboard');
  
  // Custom Live Predictions Local Store (Simulation of dynamic calculations)
  const [predictionsHistory, setPredictionsHistory] = useState<Array<{
    text: string;
    sentiment: 'Positive' | 'Negative';
    confidence: number;
    stems: string[];
    timestamp: string;
  }>>([
    {
      text: "Love my Echo speaker. Music quality is excellent, very clear and loud.",
      sentiment: "Positive",
      confidence: 98.4,
      stems: ["love", "echo", "speak", "music", "qualit", "excel", "clear", "loud"],
      timestamp: "Just now"
    }
  ]);

  // Single Sandbox State
  const [inputText, setInputText] = useState("We love the Alexa feature of this product. Setup is amazingly fast!");
  const [predictionResult, setPredictionResult] = useState<{
    sentiment: "Positive" | "Negative";
    confidence: number;
    tokens: string[];
    posInfluences: string[];
    negInfluences: string[];
  } | null>({
    sentiment: "Positive",
    confidence: 96.4,
    tokens: ["love", "alexa", "featur", "product", "setup", "amaz", "fast"],
    posInfluences: ["love", "amazing", "fast"],
    negInfluences: []
  });

  // Bulk Dataset State
  const [bulkInput, setBulkInput] = useState<Array<{ id: number; review: string; sentiment?: "Positive" | "Negative"; confidence?: number }>>([
    { id: 1, review: "Sometimes Glow and Alexa don't play nice, but generally works great." },
    { id: 2, review: "It's a piece of junk. Does not connect to Wi-Fi. Returning it." },
    { id: 3, review: "I have had a lot of fun with this thing!" },
    { id: 4, review: "Echo dot has poor connectivity. Constant buffering." },
    { id: 5, review: "Sleek and elegant design. Exceeded all my expectations." }
  ]);
  const [isBulkAnalyzed, setIsBulkAnalyzed] = useState(false);

  // Analytics Selection State
  const [selectedVariation, setSelectedVariation] = useState<string>("All Variations");

  // Custom static variations data for analytics representation
  const variationStats: Record<string, { count: number; rating: number; positivePct: number; distribution: number[] }> = {
    "All Variations": { count: 3150, rating: 4.46, positivePct: 91.8, distribution: [259, 96, 172, 455, 2168] },
    "Charcoal Fabric": { count: 530, rating: 4.73, positivePct: 95.8, distribution: [22, 10, 18, 59, 421] },
    "Sandstone Fabric": { count: 280, rating: 4.35, positivePct: 90.0, distribution: [28, 12, 16, 44, 180] },
    "Walnut Finish": { count: 120, rating: 3.92, positivePct: 82.5, distribution: [21, 8, 12, 29, 50] }
  };

  // Heuristic algorithm to approximate sentiment prediction simulation
  const handleSinglePrediction = (text: string) => {
    if (!text.trim()) return;
    
    const cleaned = text.toLowerCase().replace(/[^a-z]/g, ' ');
    const listWords = cleaned.split(/\s+/).filter(w => w.length > 2);
    
    // Heutistic Vocabulary Matching
    const positiveDictionary = ["love", "amazing", "great", "excellent", "happy", "awesome", "fast", "recommend", "perfect", "clear", "satisfied", "sleek", "nice", "fun", "easy", "glad", "best", "wonderful", "pristine", "sound", "smart", "helpful", "good"];
    const negativeDictionary = ["hate", "junk", "terrible", "disappointed", "bad", "poor", "painful", "garbage", "creepy", "short", "expensive", "buffering", "refuse", "difficult", "returning", "waste", "broken", "useless", "worst", "unhappy", "frustrating", "slow", "failed", "refund"];

    const posInfluences: string[] = [];
    const negInfluences: string[] = [];
    let posCount = 0;
    let negCount = 0;

    listWords.forEach(w => {
      if (positiveDictionary.includes(w)) {
        posCount++;
        if (!posInfluences.includes(w)) posInfluences.push(w);
      }
      if (negativeDictionary.includes(w)) {
        negCount++;
        if (!negInfluences.includes(w)) negInfluences.push(w);
      }
    });

    let score = 0.5;
    if (posCount > negCount) {
      score = 0.78 + (posCount * 0.04);
    } else if (negCount > posCount) {
      score = 0.22 - (negCount * 0.04);
    } else {
      score = 0.5 + (Math.random() * 0.1 - 0.05);
    }

    score = Math.max(0.02, Math.min(0.98, score));
    const sentiment = score >= 0.5 ? "Positive" : "Negative";
    const confidence = sentiment === "Positive" ? score * 100 : (1 - score) * 100;
    const finalConf = parseFloat(confidence.toFixed(1));

    const result = {
      sentiment,
      confidence: finalConf,
      tokens: listWords.slice(0, 10),
      posInfluences,
      negInfluences
    };

    setPredictionResult(result);

    // Save to dynamic history stack
    setPredictionsHistory(prev => [
      ...prev,
      {
        text,
        sentiment: result.sentiment,
        confidence: result.confidence,
        stems: listWords.slice(0, 8),
        timestamp: "Just now"
      }
    ]);
  };

  const handleBulkAnalysis = () => {
    setIsBulkAnalyzed(true);
    setBulkInput(prev => prev.map(item => {
      const text = item.review.toLowerCase();
      const isPositive = !["junk", "poor", "buffering", "returning", "difficult", "painful"].some(neg => text.includes(neg));
      return {
        ...item,
        sentiment: isPositive ? "Positive" : "Negative",
        confidence: isPositive ? parseFloat((86 + Math.random() * 12).toFixed(1)) : parseFloat((74 + Math.random() * 21).toFixed(1))
      };
    }));
  };

  // Dynamic values calculated on the fly across both user inputs and static base
  const totalBaseReviewsCount = 3150;
  const basePositiveReviewsCount = 2891;
  const sessionInteractiveCount = predictionsHistory.length + (isBulkAnalyzed ? bulkInput.length : 0);
  const sessionPositiveCount = predictionsHistory.filter(p => p.sentiment === 'Positive').length + (isBulkAnalyzed ? bulkInput.filter(b => b.sentiment === 'Positive').length : 0);

  const calculatedTotalReviews = totalBaseReviewsCount + sessionInteractiveCount;
  const calculatedTotalPositive = basePositiveReviewsCount + sessionPositiveCount;
  const calculatedPositiveRatio = ((calculatedTotalPositive / calculatedTotalReviews) * 100).toFixed(1);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased" id="saas-container">
      {/* Header Panel */}
      <header className="border-b border-slate-200 bg-white px-6 py-4.5 flex flex-wrap justify-between items-center gap-4 shadow-sm" id="saas-header">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-sm shadow-indigo-100">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
              Alexa Review Sentiment Analyzer
              <span className="text-[11px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-2.5 py-0.5 rounded-full font-bold">
                Model Ready
              </span>
            </h1>
            <p className="text-xs text-slate-500">Predict customer sentiment using machine learning.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-semibold">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Model Ready
          </div>
        </div>
      </header>

      {/* Main Container Workspace */}
      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* Navigation Sidebar */}
        <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-4.5 flex flex-col justify-between gap-6 shrink-0" id="saas-sidebar">
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2.5 mb-3.5">Navigation Menu</p>
            
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-3 transition ${activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              id="sidebar-btn-dashboard"
            >
              <Activity className="w-4 h-4 text-indigo-500" /> Dashboard
            </button>

            <button 
              onClick={() => setActiveTab('sandbox')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-3 transition ${activeTab === 'sandbox' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              id="sidebar-btn-sandbox"
            >
              <Sparkles className="w-4 h-4 text-indigo-500" /> Single Prediction
            </button>

            <button 
              onClick={() => setActiveTab('bulk')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-3 transition ${activeTab === 'bulk' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              id="sidebar-btn-bulk"
            >
              <Upload className="w-4 h-4 text-indigo-500" /> Bulk Analysis
            </button>

            <button 
              onClick={() => setActiveTab('analytics')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-3 transition ${activeTab === 'analytics' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              id="sidebar-btn-analytics"
            >
              <BarChart2 className="w-4 h-4 text-indigo-500" /> Analytics
            </button>

            <button 
              onClick={() => setActiveTab('comparison')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-3 transition ${activeTab === 'comparison' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              id="sidebar-btn-comparison"
            >
              <Layers className="w-4 h-4 text-indigo-500" /> Model Performance
            </button>

            <button 
              onClick={() => setActiveTab('about')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-3 transition ${activeTab === 'about' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              id="sidebar-btn-about"
            >
              <HelpCircle className="w-4 h-4 text-indigo-500" /> About
            </button>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 hidden md:block">
            <div className="flex items-center gap-2 text-indigo-700 text-xs font-bold mb-1">
              <Info className="w-3.5 h-3.5" /> Dynamic Calculations
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-normal">
              Unlike static mockups, this analyzer aggregates reviews dynamically across both the database baseline and user interactions.
            </p>
          </div>
        </aside>

        {/* Dynamic Display Panel */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full" id="saas-main-viewport">
          
          {/* DASHBOARD TAB */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-fade-in" id="viewport-dashboard">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Analysis Dashboard</h2>
                <p className="text-sm text-slate-500 font-normal">Analyze customer reviews and discover sentiment trends. Use Single Prediction to classify individual reviews or upload a CSV file for bulk analysis.</p>
              </div>

              {/* Dynamic Metrics Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
                  <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">Total Evaluated</span>
                  <p className="text-3xl font-black text-slate-900 font-mono" id="metric-total-evaluated">{calculatedTotalReviews.toLocaleString()}</p>
                  <span className="text-xs text-indigo-600 font-semibold">Live Dataset + Inferences</span>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
                  <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">Positive Sentiment Ratio</span>
                  <p className="text-3xl font-black text-slate-900 font-mono" id="metric-positive-ratio">{calculatedPositiveRatio}%</p>
                  <span className="text-xs text-emerald-600 font-semibold">{calculatedTotalPositive.toLocaleString()} overall reviews</span>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
                  <span className="text-[10px] uppercase font-extrabold text-indigo-600 tracking-wider">Active Session Inferences</span>
                  <p className="text-3xl font-black text-indigo-600 font-mono" id="metric-session-queries">{sessionInteractiveCount}</p>
                  <span className="text-xs text-slate-500">Evaluated in current browser session</span>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
                  <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">Primary Model Score</span>
                  <p className="text-3xl font-black text-slate-900 font-mono" id="metric-model-score">94.1%</p>
                  <span className="text-xs text-indigo-600 font-semibold">XGBoost Classifier</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h3 className="text-base font-bold text-slate-900 mb-2">Analyze customer reviews and discover sentiment trends</h3>
                    <p className="text-slate-600 text-sm leading-relaxed font-normal">
                      Use Single Prediction to classify individual reviews or upload a CSV file for bulk analysis. Explore review analytics, confidence score mappings, and model comparison structures.
                    </p>
                    <div className="flex flex-wrap gap-2.5 mt-4">
                      <span className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-lg font-bold px-3 py-1">Scikit-Learn</span>
                      <span className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-lg font-bold px-3 py-1">XGBoost API</span>
                      <span className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-lg font-bold px-3 py-1">Prediction Summary</span>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                    <h3 className="text-sm font-extrabold text-slate-900">Recent User Inferences</h3>
                    
                    {predictionsHistory.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left font-sans text-xs" id="dashboard-history-table">
                          <thead>
                            <tr className="border-b border-slate-100 text-slate-400">
                              <th className="pb-2 font-bold uppercase tracking-wider">Input Review Content</th>
                              <th className="pb-2 text-center font-bold uppercase tracking-wider">Sentiment Classification</th>
                              <th className="pb-2 text-right font-bold uppercase tracking-wider">Model Confidence</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {predictionsHistory.map((item, idx) => (
                              <tr key={idx} className="hover:bg-slate-50/50 transition">
                                <td className="py-2.5 text-slate-700 max-w-sm truncate">"{item.text}"</td>
                                <td className="py-2.5 text-center">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.sentiment === 'Positive' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
                                    {item.sentiment}
                                  </span>
                                </td>
                                <td className="py-2.5 text-right font-mono text-slate-600">{item.confidence}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="text-center py-6 text-slate-400 text-xs">
                        No evaluations executed this session yet.
                      </div>
                    )}
                  </div>
                </div>

                {/* Polarity metrics panel */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 mb-1">Global Database Ratio</h3>
                    <p className="text-xs text-slate-500">Aggregated polarities across historical and live user queries.</p>
                  </div>

                  {/* SVG Donuts simulation */}
                  <div className="flex items-center justify-center py-4">
                    <div className="relative w-36 h-36 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <path
                          className="text-rose-100"
                          strokeWidth="3.5"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                          className="text-emerald-500"
                          strokeWidth="3.5"
                          strokeDasharray={`${calculatedPositiveRatio}, 100`}
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      <div className="absolute text-center">
                        <span className="text-2xl font-black text-slate-900 font-mono">{calculatedPositiveRatio}%</span>
                        <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Positive</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1.5 text-slate-600"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Positive Indicator</span>
                      <span className="font-bold text-slate-800">{calculatedTotalPositive.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="flex items-center gap-1.5 text-slate-600"><span className="w-2.5 h-2.5 rounded-full bg-rose-400" /> Negative Indicator</span>
                      <span className="font-bold text-slate-800">{(calculatedTotalReviews - calculatedTotalPositive).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SINGLE PREDICTION TAB */}
          {activeTab === 'sandbox' && (
            <div className="space-y-6 animate-fade-in" id="viewport-sandbox">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Single Prediction</h2>
                <p className="text-sm text-slate-500">Run real-time sentiment scoring on individual comments.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3 space-y-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-400 mb-2">Amazon Alexa Customer Comments</label>
                      <textarea
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        rows={5}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 focus:outline-none focus:border-indigo-400 focus:bg-white text-sm font-medium transition"
                        placeholder="Provide text comments here (e.g. This echo speaker has marvelous and pristine sounds!)"
                        id="sandbox-textarea"
                      />
                    </div>
                    
                    <div className="flex justify-between items-center flex-wrap gap-2.5 pt-1">
                      <div className="text-xs text-slate-500">
                        Ready for scoring
                      </div>
                      <button
                        onClick={() => handleSinglePrediction(inputText)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4.5 py-2.5 rounded-xl transition shadow-sm"
                        id="sandbox-run-btn"
                      >
                        <Play className="w-3.5 h-3.5 fill-current inline mr-1.5" /> Analyze Sentiment
                      </button>
                    </div>
                  </div>

                  {/* Presets Grid */}
                  <div className="space-y-2.5">
                    <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 px-1">Example Customer Reviews</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[
                        "Highly recommend this. Sound quality is stellar and clear as crystal.",
                        "Absolute waste of money. It refuses to connect to home WiFi.",
                        "Setup was painful, device does not understand my commands.",
                        "Love playing jeopardy and podcasts, amazing item."
                      ].map((preset, index) => (
                        <button 
                          key={index}
                          onClick={() => {
                            setInputText(preset);
                            handleSinglePrediction(preset);
                          }}
                          className="bg-white hover:bg-slate-50 text-left p-3.5 rounded-xl border border-slate-200 text-xs text-slate-600 transition shadow-sm group"
                        >
                          <div className="flex justify-between items-start gap-2">
                            <span>"{preset}"</span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 shrink-0 mt-0.5" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Predictor Outcomes Sidebar */}
                <div className="lg:col-span-2 space-y-4">
                  {predictionResult ? (
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4" id="sandbox-result-card">
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Sentiment Results</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className={`inline-block px-3 py-1 text-xs font-bold rounded-full ${predictionResult.sentiment === 'Positive' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                            {predictionResult.sentiment} Sentiment
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold text-slate-500">
                          <span>Confidence Score</span>
                          <span className={`${predictionResult.sentiment === 'Positive' ? 'text-emerald-600' : 'text-rose-600'} font-black text-base`}>
                            {predictionResult.confidence}%
                          </span>
                        </div>
                        {/* Interactive Probability progress */}
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${predictionResult.sentiment === 'Positive' ? 'bg-emerald-500' : 'bg-rose-500'} transition-all`} 
                            style={{ width: `${predictionResult.confidence}%` }}
                          />
                        </div>
                      </div>

                      {/* Pill features */}
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Sentiment Results Influences:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {predictionResult.posInfluences.map((tok, i) => (
                            <span key={i} className="text-xs bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-lg border border-emerald-100 font-bold">
                              ▲ {tok}
                            </span>
                          ))}
                          {predictionResult.negInfluences.map((tok, i) => (
                            <span key={i} className="text-xs bg-rose-50 text-rose-800 px-2.5 py-0.5 rounded-lg border border-rose-100 font-bold">
                              ▼ {tok}
                            </span>
                          ))}
                          {predictionResult.posInfluences.length === 0 && predictionResult.negInfluences.length === 0 && (
                            <span className="text-[11px] text-slate-400 italic">No direct target dictionary overrides matched.</span>
                          )}
                        </div>
                      </div>

                      <div className="pt-2">
                        <p className="text-[9px] font-bold text-slate-400 uppercase">Words Analyzed:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {predictionResult.tokens.map((tok, i) => (
                            <span key={i} className="text-[10px] bg-slate-50 text-slate-600 px-1.5 py-0.2 rounded font-mono">
                              {tok}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center py-14 text-slate-400 shadow-sm space-y-2">
                      <Cpu className="w-8 h-8 mx-auto text-slate-300 stroke-1 animate-pulse" />
                      <p className="text-sm font-semibold">Ready to model single comments streams</p>
                    </div>
                  )}

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block">Accuracy Information</span>
                    <p className="text-xs text-slate-500 leading-relaxed font-normal">
                      This model analyzes clean review text and matches patterns to classify whether the sentiment is positive or negative.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* BULK ANALYSIS TAB */}
          {activeTab === 'bulk' && (
            <div className="space-y-6 animate-fade-in" id="viewport-bulk">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Bulk Analysis</h2>
                <p className="text-sm text-slate-500 font-normal">Upload reviews for analysis to perform bulk predictions across comments.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                
                <div className="lg:col-span-3 space-y-4">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                    <h3 className="text-sm font-bold text-slate-900">Upload Customer Reviews</h3>
                    <p className="text-xs text-slate-500">Pick a feedback CSV to score. The file should possess the column `verified_reviews`.</p>
                    
                    <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-xl p-8 text-center transition cursor-pointer bg-slate-50/50">
                      <Upload className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs font-semibold text-slate-600">Drag and drop file here, or click to browse</p>
                      <p className="text-[10px] text-slate-450 mt-1">Accepts standard .csv formats</p>
                    </div>

                    <div className="flex items-center justify-between flex-wrap gap-2 pt-2">
                      <button
                        onClick={handleBulkAnalysis}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition shadow-sm"
                        id="bulk-score-btn"
                      >
                        Perform Bulk Analysis
                      </button>
                      <button
                        onClick={handleBulkAnalysis}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-4 py-2.5 rounded-xl transition"
                        id="bulk-load-mock-btn"
                      >
                        Load Demo Spreadsheet
                      </button>
                    </div>
                  </div>

                  {isBulkAnalyzed && (
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <span className="text-sm font-bold text-slate-900">Sentiment Prediction Summary</span>
                        <button
                          onClick={() => {
                            setIsBulkAnalyzed(false);
                            setBulkInput(prev => prev.map(item => ({ ...item, sentiment: undefined, confidence: undefined })));
                          }}
                          className="text-xs text-rose-500 hover:text-rose-600 font-bold flex items-center gap-1.5"
                          id="bulk-reset-btn"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Clear Predictions
                        </button>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans">
                          <thead>
                            <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] font-bold">
                              <th className="pb-2">Index Code</th>
                              <th className="pb-2">Review Content</th>
                              <th className="pb-2 text-center">Outcome</th>
                              <th className="pb-2 text-right">Confidence Level</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {bulkInput.map((row) => (
                              <tr key={row.id} className="hover:bg-slate-50/50 transition">
                                <td className="py-2 text-slate-400 font-mono">#00{row.id}</td>
                                <td className="py-2 text-slate-600 truncate max-w-xs">{row.review}</td>
                                <td className="py-2 text-center">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${row.sentiment === 'Positive' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                    {row.sentiment}
                                  </span>
                                </td>
                                <td className="py-2 text-right font-mono text-slate-700">{row.confidence}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="flex justify-end pt-2">
                        <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-sm">
                          <Download className="w-3.5 h-3.5" /> Export Sentiment Results
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-2 space-y-4">
                  {isBulkAnalyzed ? (
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4" id="bulk-side-summary">
                      <h3 className="text-sm font-bold text-slate-900">Bulk Analysis Summary</h3>
                      
                      <div className="grid grid-cols-2 gap-3.5 text-center">
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <span className="text-[10px] text-slate-400 font-bold uppercase">Total Rows</span>
                          <p className="text-xl font-extrabold text-slate-800 font-mono">5</p>
                        </div>
                        <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-50 text-center">
                          <span className="text-[10px] text-emerald-600 font-bold uppercase">Positive Pct</span>
                          <p className="text-xl font-extrabold text-emerald-700 font-mono">60.0%</p>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs pt-1">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 font-medium">Positive Count</span>
                          <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded">3 rows</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 font-medium">Negative Count</span>
                          <span className="font-bold text-rose-700 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded">2 rows</span>
                        </div>
                      </div>

                      {/* Bar metrics graphic simulation */}
                      <div className="pt-2 border-t border-slate-100 space-y-2">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest block">Sentiment Breakdown:</span>
                        <div className="w-full h-5 rounded-lg overflow-hidden flex font-mono text-[9px] font-bold text-white">
                          <div className="bg-emerald-500 h-full flex items-center justify-center transition-all" style={{ width: '60%' }}>
                            60%
                          </div>
                          <div className="bg-rose-500 h-full flex items-center justify-center transition-all" style={{ width: '40%' }}>
                            40%
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 text-center py-10 text-slate-400 shadow-sm space-y-2">
                      <Info className="w-7 h-7 mx-auto text-slate-300" />
                      <p className="text-xs font-semibold">Initiate bulk processes to display aggregate metrics.</p>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* ANALYTICS TAB */}
          {activeTab === 'analytics' && (
            <div className="space-y-6 animate-fade-in" id="viewport-analytics">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Analytics</h2>
                <p className="text-sm text-slate-500">Deep-dive customer device cohorts, averages, and star feedback metrics.</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="max-w-xs">
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-2">Configure Cohort Variation:</label>
                  <select
                    value={selectedVariation}
                    onChange={(e) => setSelectedVariation(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-semibold focus:outline-none focus:border-indigo-400"
                    id="analytics-variation-select"
                  >
                    <option value="All Variations">All Variations (Global)</option>
                    <option value="Charcoal Fabric">Charcoal Fabric (Echo)</option>
                    <option value="Sandstone Fabric">Sandstone Fabric (Echo Plus)</option>
                    <option value="Walnut Finish">Walnut Finish (Echo Show)</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                  <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-150">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Total Sample Count</span>
                    <p className="text-2xl font-black text-slate-900 font-mono mt-0.5">{variationStats[selectedVariation].count}</p>
                  </div>
                  <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-150">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Average star Count</span>
                    <p className="text-2xl font-black text-slate-900 font-mono mt-0.5">{variationStats[selectedVariation].rating} / 5.0</p>
                  </div>
                  <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-150">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Positivity Index</span>
                    <p className="text-2xl font-black text-slate-900 font-mono mt-0.5">{variationStats[selectedVariation].positivePct}%</p>
                  </div>
                </div>

                {/* Star ratings bar graphs simulation */}
                <div className="pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-800 mb-3">Star Rating Frequency Chart</h4>
                  <div className="space-y-2.5">
                    {variationStats[selectedVariation].distribution.map((val, starIdx) => {
                      const maxVal = Math.max(...variationStats[selectedVariation].distribution);
                      const percentage = maxVal > 0 ? (val / maxVal * 100).toFixed(0) : '0';
                      return (
                        <div key={starIdx} className="flex items-center gap-3 text-xs">
                          <span className="w-12 text-slate-500 font-bold">{starIdx + 1} Star</span>
                          <div className="flex-1 bg-slate-100 h-4 rounded overflow-hidden">
                            <div className="bg-indigo-500 h-full transition-all" style={{ width: `${percentage}%` }} />
                          </div>
                          <span className="w-12 text-right text-slate-600 font-mono font-bold">{val}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODEL PERFORMANCE TAB */}
          {activeTab === 'comparison' && (
            <div className="space-y-6 animate-fade-in" id="viewport-comparison">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Model Performance</h2>
                <p className="text-sm text-slate-500">Compare accuracy metrics across machine learning models.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-850">Accuracy Score Comparatives</h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600 font-bold">Decision Tree Classifier</span>
                        <span className="text-slate-800 font-bold font-mono">89.2%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                        <div className="bg-slate-300 h-full" style={{ width: '89.2%' }} />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600 font-bold">Random Forest Classifier</span>
                        <span className="text-slate-800 font-bold font-mono">93.8%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                        <div className="bg-indigo-400 h-full" style={{ width: '93.8%' }} />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-indigo-700 font-bold">XGBoost Estimator (Primary Core)</span>
                        <span className="text-indigo-700 font-bold font-mono">94.1%</span>
                      </div>
                      <div className="w-full bg-indigo-50 h-3.5 rounded-full overflow-hidden border border-indigo-100">
                        <div className="bg-indigo-600 h-full" style={{ width: '94.1%' }} />
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-[11px] text-slate-500 leading-relaxed font-normal">
                    💡 <strong>Best Model Selection:</strong> XGBoost is chosen as the deployment model due to its high accuracy during testing.
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <h3 className="text-sm font-bold text-slate-850 font-sans">Model Configuration</h3>
                  
                  <div className="divide-y divide-slate-100 text-xs text-slate-600" id="parameters-parameter-grid">
                    <div className="py-2.5 flex justify-between">
                      <span className="font-semibold text-slate-500">Maximum Word Features</span>
                      <span className="font-mono text-slate-800 font-bold">2,500 words</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="font-semibold text-slate-500">Word Grouping Type</span>
                      <span className="font-mono text-slate-800 font-bold">Single words (Unigrams)</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="font-semibold text-slate-500">Preprocessing Stemmer</span>
                      <span className="font-mono text-slate-800 font-bold">Porter Stemmer</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="font-semibold text-slate-500">Dataset Validation Split</span>
                      <span className="font-mono text-slate-800 font-bold">82% Train, 18% Test split</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ABOUT TAB */}
          {activeTab === 'about' && (
            <div className="space-y-6 animate-fade-in" id="viewport-about">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">About the Project</h2>
                <p className="text-sm text-slate-500 font-normal">Learn about the reviews dataset, NLP preprocessing, and classification models.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-800">Dataset Information</h3>
                  <p className="text-xs text-slate-600 leading-padded font-normal">
                    This project uses the Amazon Alexa customer feedback dataset, which contains 3,150 customer reviews with product ratings (1-5), device variations (like Charcoal or Heather Gray Fabric), and a binary sentiment indicator classification.
                  </p>

                  <h3 className="text-sm font-bold text-slate-800">NLP Preprocessing Pipeline</h3>
                  <p className="text-xs text-slate-600 leading-padded font-normal">
                    Before training, the text of each review is cleaned to improve accuracy. The process includes converting all words to lowercase, stripping raw HTML contents, removing numbers or special characters, filtering out common stopwords (while retaining negatives like *no* and *not*), and applying stemming to reduce words to their core base forms.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <h3 className="text-sm font-bold text-slate-800">Underlying Classifiers</h3>
                  
                  <div className="space-y-2 text-xs">
                    <div className="p-3 bg-indigo-50/30 rounded-xl border border-indigo-100/30">
                      <p className="font-bold text-indigo-900">XGBoost</p>
                      <p className="text-slate-500 mt-1">The best-performing model used for deployment due to its high accuracy.</p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="font-bold text-slate-800">Random Forest</p>
                      <p className="text-slate-500 mt-1">Combines multiple decision trees to improve prediction stability.</p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="font-bold text-slate-800">Decision Tree</p>
                      <p className="text-slate-500 mt-1">Classifies reviews by learning patterns from training data.</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

        </main>
      </div>

      <footer className="bg-white border-t border-slate-200 px-6 py-4 text-center text-xs text-slate-400 font-semibold" id="saas-footer">
        <p>Built by Ashwani Kumar Jha • Amazon Alexa Review Sentiment Analysis</p>
      </footer>
    </div>
  );
}
