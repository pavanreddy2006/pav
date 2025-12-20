
import React, { useState, useEffect, useRef } from 'react';
import { AppState, FoodAnalysisResult } from './types';
import Layout from './components/Layout';
import AnalysisView from './components/AnalysisView';
import { analyzeFoodImage } from './services/geminiService';

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<AppState>(AppState.HOME);
  const [loading, setLoading] = useState(false);
  const [currentResult, setCurrentResult] = useState<FoodAnalysisResult | null>(null);
  const [history, setHistory] = useState<FoodAnalysisResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load history from local storage
  useEffect(() => {
    const savedHistory = localStorage.getItem('nutrivision_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history");
      }
    }
  }, []);

  // Save history to local storage
  useEffect(() => {
    localStorage.setItem('nutrivision_history', JSON.stringify(history));
  }, [history]);

  const processImage = async (file: File) => {
    setLoading(true);
    setError(null);
    setCurrentTab(AppState.ANALYZING);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      try {
        const result = await analyzeFoodImage(base64);
        setCurrentResult(result);
        setHistory(prev => [result, ...prev].slice(0, 20));
        setCurrentTab(AppState.RESULT);
      } catch (err: any) {
        setError(err.message || "An unexpected error occurred");
        setCurrentTab(AppState.HOME);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImage(file);
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleTabChange = (tab: string) => {
    if (tab === 'ANALYZING') {
      triggerUpload();
    } else {
      setCurrentTab(tab as AppState);
    }
  };

  return (
    <Layout activeTab={currentTab} onTabChange={handleTabChange}>
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange} 
      />

      {loading && (
        <div className="fixed inset-0 z-[150] bg-white/90 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center max-w-2xl mx-auto">
          <div className="w-20 h-20 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin mb-6"></div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-gray-900">Analyzing Photo...</h2>
            <p className="text-gray-500">Extracting nutritional data from your image.</p>
          </div>
        </div>
      )}

      {error && (
        <div className="m-4 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
          <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
          <span className="text-sm font-medium">{error}</span>
          <button onClick={() => setError(null)} className="ml-auto underline text-xs font-bold">Dismiss</button>
        </div>
      )}

      {currentTab === AppState.HOME && <HomeView onStartUpload={triggerUpload} historyCount={history.length} />}
      {currentTab === AppState.RESULT && currentResult && (
        <AnalysisView 
          result={currentResult} 
          onReset={() => {
            setCurrentResult(null);
            triggerUpload();
          }} 
        />
      )}
      {currentTab === AppState.HISTORY && <HistoryView items={history} onSelect={(item) => {
        setCurrentResult(item);
        setCurrentTab(AppState.RESULT);
      }} />}
    </Layout>
  );
};

const HomeView: React.FC<{ onStartUpload: () => void; historyCount: number }> = ({ onStartUpload, historyCount }) => (
  <div className="p-6 space-y-10 animate-in fade-in duration-700">
    <section className="relative h-[400px] rounded-[2rem] overflow-hidden flex flex-col justify-end p-8 text-white group">
      <img 
        src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=800" 
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
        alt="Healthy Salad" 
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
      <div className="relative z-10 space-y-4">
        <h2 className="text-4xl md:text-5xl font-black leading-tight">Identify Your <br/><span className="text-emerald-400">Food Instantly.</span></h2>
        <p className="text-lg text-gray-200">Upload a photo of your meal and get detailed nutritional insights powered by AI.</p>
        <button 
          onClick={onStartUpload}
          className="w-full bg-emerald-600 hover:bg-emerald-500 py-4 rounded-2xl font-bold text-lg transition-all shadow-xl hover:shadow-emerald-600/20 active:scale-[0.98] flex items-center justify-center gap-2"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          Upload Image
        </button>
      </div>
    </section>

    <section className="grid grid-cols-2 gap-4">
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col gap-2">
        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2-2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
        </div>
        <span className="text-3xl font-black text-gray-900">{historyCount}</span>
        <span className="text-gray-500 text-sm font-medium">Scans Logged</span>
      </div>
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col gap-2">
        <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        </div>
        <span className="text-3xl font-black text-gray-900">100%</span>
        <span className="text-gray-500 text-sm font-medium">AI Precision</span>
      </div>
    </section>

    <section>
      <h3 className="text-xl font-bold text-gray-900 mb-4">How it works</h3>
      <div className="space-y-4">
        <FeatureCard 
          icon="🖼️" 
          title="Select Image" 
          desc="Choose a clear photo of your dish from your library." 
          color="bg-purple-50"
        />
        <FeatureCard 
          icon="⚡" 
          title="Fast Analysis" 
          desc="Gemini Vision analyzes the food components instantly." 
          color="bg-emerald-50"
        />
        <FeatureCard 
          icon="📈" 
          title="Track Nutrition" 
          desc="Keep a history of your caloric intake and macros." 
          color="bg-blue-50"
        />
      </div>
    </section>
  </div>
);

const HistoryView: React.FC<{ items: FoodAnalysisResult[]; onSelect: (item: FoodAnalysisResult) => void }> = ({ items, onSelect }) => (
  <div className="p-6">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold text-gray-900">Recent Scans</h2>
      <span className="text-sm text-gray-500 font-medium">{items.length} items</span>
    </div>
    
    {items.length === 0 ? (
      <div className="py-20 text-center space-y-4">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto text-4xl">🥗</div>
        <h3 className="text-lg font-bold text-gray-800">No logs yet</h3>
        <p className="text-gray-500">Upload your first meal to see it here!</p>
      </div>
    ) : (
      <div className="space-y-4">
        {items.map((item) => (
          <button 
            key={item.id}
            onClick={() => onSelect(item)}
            className="w-full flex gap-4 p-3 bg-white border border-gray-100 rounded-2xl hover:border-emerald-200 hover:shadow-md transition-all group text-left"
          >
            <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
              <img src={item.imageUrl} className="w-full h-full object-cover" alt={item.foodName} />
            </div>
            <div className="flex-1 flex flex-col justify-center">
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">{item.foodName}</h4>
                <span className="text-xs text-gray-400">{new Date(item.timestamp).toLocaleDateString()}</span>
              </div>
              <p className="text-xs text-gray-500 mb-2 line-clamp-1">{item.description}</p>
              <div className="flex gap-2">
                <span className="text-[10px] font-bold bg-gray-100 px-2 py-0.5 rounded text-gray-600">{item.nutritionalInfo.calories} kcal</span>
                <span className="text-[10px] font-bold bg-emerald-50 px-2 py-0.5 rounded text-emerald-600">Score: {item.healthScore}/10</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    )}
  </div>
);

const FeatureCard: React.FC<{ icon: string; title: string; desc: string; color: string }> = ({ icon, title, desc, color }) => (
  <div className={`flex items-start gap-4 p-5 rounded-3xl ${color} border border-black/5`}>
    <div className="text-2xl shrink-0">{icon}</div>
    <div>
      <h4 className="font-bold text-gray-900">{title}</h4>
      <p className="text-gray-600 text-sm">{desc}</p>
    </div>
  </div>
);

export default App;
