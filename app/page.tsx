"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Mic, MicOff, TrendingUp, Calendar, Heart, Zap, 
  Brain, Smile, Download, Upload, Trash2, Eye 
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { EmotionAnalyzer } from "@/lib/emotionAnalyzer";
import { JournalStorage, JournalEntry } from "@/lib/storage";
import { VoiceRecorder } from "@/lib/voiceRecorder";
import { format } from 'date-fns';

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [trendData, setTrendData] = useState<any[]>([]);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [view, setView] = useState<'record' | 'timeline' | 'insights'>('record');
  const [voiceRecorder] = useState(() => new VoiceRecorder());
  const [recordingError, setRecordingError] = useState("");
  const [isSupported, setIsSupported] = useState(true);

  const storage = new JournalStorage();
  const analyzer = new EmotionAnalyzer();

  useEffect(() => {
    loadData();
    // Check if speech recognition is supported
    setIsSupported(VoiceRecorder.isSupported());
  }, []);

  const loadData = () => {
    const allEntries = storage.getAllEntries();
    setEntries(allEntries);
    setStats(storage.getStatistics());
    setTrendData(storage.getTrendData(30));
  };

  const handleStartRecording = async () => {
    if (!isSupported) {
      setRecordingError("Speech recognition not supported. Please use Chrome, Edge, or Safari.");
      return;
    }

    setRecordingError("");
    setTranscript("");
    voiceRecorder.clearTranscript();

    const success = await voiceRecorder.startRecording(
      // On transcript update (real-time)
      (text) => {
        setTranscript(text);
      },
      // On final transcript
      (finalText) => {
        if (finalText.trim()) {
          // Analyze and save
          const analysis = analyzer.analyze(finalText);
          const entry = storage.saveEntry({
            date: new Date().toISOString().split('T')[0],
            transcript: finalText,
            analysis,
          });
          
          loadData();
          setSelectedEntry(entry);
        }
      },
      // On error
      (error) => {
        setRecordingError(error);
        setIsRecording(false);
      }
    );

    if (success) {
      setIsRecording(true);
    }
  };

  const handleStopRecording = () => {
    voiceRecorder.stopRecording();
    setIsRecording(false);
  };

  const handleDeleteEntry = (id: string) => {
    if (confirm("Delete this entry?")) {
      storage.deleteEntry(id);
      loadData();
      if (selectedEntry?.id === id) {
        setSelectedEntry(null);
      }
    }
  };

  const handleExport = () => {
    const data = storage.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `emotional-timeline-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-5xl font-bold text-white mb-2 flex items-center gap-3">
            <Heart className="w-12 h-12 text-pink-300" />
            Emotional Timeline
          </h1>
          <p className="text-purple-200 text-lg">Track your emotional evolution through voice</p>
        </motion.div>

        {/* Stats Cards */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8"
          >
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
              <div className="text-3xl font-bold text-white">{stats.totalEntries}</div>
              <div className="text-sm text-purple-200">Total Entries</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
              <div className="text-3xl font-bold text-yellow-300">{stats.streakDays}</div>
              <div className="text-sm text-purple-200">Day Streak 🔥</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
              <div className="text-3xl font-bold text-green-300">{stats.averageConfidence}%</div>
              <div className="text-sm text-purple-200">Avg Confidence</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
              <div className="text-3xl font-bold text-orange-300">{stats.averageEnergy}%</div>
              <div className="text-sm text-purple-200">Avg Energy</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
              <div className="text-3xl font-bold text-blue-300">{stats.averageSentiment > 0 ? '+' : ''}{stats.averageSentiment}</div>
              <div className="text-sm text-purple-200">Avg Sentiment</div>
            </div>
          </motion.div>
        )}

        {/* View Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setView('record')}
            className={`px-6 py-3 rounded-lg font-semibold transition flex items-center gap-2 ${
              view === 'record' 
                ? 'bg-white text-purple-600' 
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Mic className="w-5 h-5" />
            Record
          </button>
          <button
            onClick={() => setView('timeline')}
            className={`px-6 py-3 rounded-lg font-semibold transition flex items-center gap-2 ${
              view === 'timeline' 
                ? 'bg-white text-purple-600' 
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            Timeline
          </button>
          <button
            onClick={() => setView('insights')}
            className={`px-6 py-3 rounded-lg font-semibold transition flex items-center gap-2 ${
              view === 'insights' 
                ? 'bg-white text-purple-600' 
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Brain className="w-5 h-5" />
            Insights
          </button>
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {view === 'record' && (
            <motion.div
              key="record"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="grid lg:grid-cols-2 gap-6"
            >
              {/* Recording Panel */}
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                <h2 className="text-2xl font-bold text-white mb-6">Daily Voice Note</h2>
                
                {/* Browser Support Warning */}
                {!isSupported && (
                  <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 mb-6">
                    <p className="text-white text-sm">
                      ⚠️ Speech recognition not supported in this browser. 
                      Please use <strong>Chrome</strong>, <strong>Edge</strong>, or <strong>Safari</strong>.
                    </p>
                  </div>
                )}

                {/* Error Display */}
                {recordingError && (
                  <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 mb-6">
                    <p className="text-white text-sm">{recordingError}</p>
                  </div>
                )}
                
                <div className="flex flex-col items-center justify-center py-12">
                  <motion.button
                    onClick={isRecording ? handleStopRecording : handleStartRecording}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`w-32 h-32 rounded-full flex items-center justify-center transition-all ${
                      isRecording 
                        ? 'bg-red-500 animate-pulse' 
                        : 'bg-gradient-to-br from-pink-500 to-purple-600'
                    }`}
                  >
                    {isRecording ? (
                      <MicOff className="w-16 h-16 text-white" />
                    ) : (
                      <Mic className="w-16 h-16 text-white" />
                    )}
                  </motion.button>
                  
                  <p className="text-white text-lg mt-6">
                    {isRecording ? '🎙️ Listening... Speak now! Tap to stop' : 'Tap to start recording'}
                  </p>
                  
                  {isRecording && (
                    <p className="text-purple-200 text-sm mt-2 animate-pulse">
                      Real-time transcription active...
                    </p>
                  )}
                  
                  {transcript && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6 w-full"
                    >
                      <div className="bg-white/20 rounded-lg p-4">
                        <p className="text-white text-sm italic">"{transcript}"</p>
                      </div>
                    </motion.div>
                  )}
                </div>

                <div className="mt-6 text-center text-purple-200 text-sm space-y-2">
                  <p>💡 <strong>Real Voice Recording:</strong> Your microphone will be used</p>
                  <p>🎤 Speak naturally about your day, feelings, and thoughts</p>
                  <p>✨ AI analyzes your words in real-time</p>
                </div>
              </div>

              {/* Analysis Result */}
              {selectedEntry && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20"
                >
                  <h2 className="text-2xl font-bold text-white mb-6">Today's Analysis</h2>
                  
                  <div className="space-y-4">
                    {/* Emotional State */}
                    <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-lg p-4">
                      <div className="text-sm text-purple-200 mb-1">Emotional State</div>
                      <div className="text-2xl font-bold text-white">
                        {selectedEntry.analysis.emotionalState}
                      </div>
                    </div>

                    {/* Key Metrics */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/10 rounded-lg p-3">
                        <div className="text-xs text-purple-200">Confidence</div>
                        <div className="text-xl font-bold text-green-300">
                          {selectedEntry.analysis.confidence}%
                        </div>
                      </div>
                      <div className="bg-white/10 rounded-lg p-3">
                        <div className="text-xs text-purple-200">Energy</div>
                        <div className="text-xl font-bold text-orange-300">
                          {selectedEntry.analysis.energy}%
                        </div>
                      </div>
                      <div className="bg-white/10 rounded-lg p-3">
                        <div className="text-xs text-purple-200">Optimism</div>
                        <div className="text-xl font-bold text-yellow-300">
                          {selectedEntry.analysis.optimism}%
                        </div>
                      </div>
                      <div className="bg-white/10 rounded-lg p-3">
                        <div className="text-xs text-purple-200">Sentiment</div>
                        <div className="text-xl font-bold text-blue-300">
                          {selectedEntry.analysis.sentimentScore > 0 ? '+' : ''}
                          {selectedEntry.analysis.sentimentScore}
                        </div>
                      </div>
                    </div>

                    {/* Insights */}
                    <div>
                      <div className="text-sm text-purple-200 mb-2">Insights</div>
                      <div className="space-y-2">
                        {selectedEntry.analysis.insights.map((insight, idx) => (
                          <div key={idx} className="bg-white/10 rounded-lg p-3 text-white text-sm">
                            {insight}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {view === 'timeline' && trendData.length > 0 && (
            <motion.div
              key="timeline"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              {/* Trend Chart */}
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                <h2 className="text-2xl font-bold text-white mb-6">30-Day Evolution</h2>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="date" stroke="#fff" />
                    <YAxis stroke="#fff" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(0,0,0,0.8)', 
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="confidence" stroke="#10b981" strokeWidth={2} />
                    <Line type="monotone" dataKey="energy" stroke="#f59e0b" strokeWidth={2} />
                    <Line type="monotone" dataKey="sentiment" stroke="#3b82f6" strokeWidth={2} />
                    <Line type="monotone" dataKey="optimism" stroke="#fbbf24" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Recent Entries */}
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">Recent Entries</h2>
                  <button
                    onClick={handleExport}
                    className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white flex items-center gap-2 transition"
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                </div>
                
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {entries.slice().reverse().map((entry) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white/10 rounded-lg p-4 hover:bg-white/20 transition cursor-pointer"
                      onClick={() => setSelectedEntry(entry)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="text-white font-semibold">
                              {format(new Date(entry.date), 'MMM dd, yyyy')}
                            </div>
                            <div className="text-sm text-purple-300">
                              {entry.analysis.emotionalState}
                            </div>
                          </div>
                          <div className="text-sm text-purple-200 line-clamp-2">
                            {entry.transcript}
                          </div>
                          <div className="flex gap-3 mt-2">
                            <span className="text-xs text-green-300">
                              Confidence: {entry.analysis.confidence}%
                            </span>
                            <span className="text-xs text-orange-300">
                              Energy: {entry.analysis.energy}%
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteEntry(entry.id);
                          }}
                          className="text-red-400 hover:text-red-300 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {view === 'insights' && selectedEntry && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20"
            >
              <h2 className="text-2xl font-bold text-white mb-6">Emotional Breakdown</h2>
              
              <ResponsiveContainer width="100%" height={400}>
                <RadarChart data={[
                  { emotion: 'Happiness', value: selectedEntry.analysis.happiness },
                  { emotion: 'Excitement', value: selectedEntry.analysis.excitement },
                  { emotion: 'Calmness', value: selectedEntry.analysis.calmness },
                  { emotion: 'Anxiety', value: selectedEntry.analysis.anxiety },
                  { emotion: 'Sadness', value: selectedEntry.analysis.sadness },
                  { emotion: 'Anger', value: selectedEntry.analysis.anger },
                ]}>
                  <PolarGrid stroke="rgba(255,255,255,0.2)" />
                  <PolarAngleAxis dataKey="emotion" stroke="#fff" />
                  <PolarRadiusAxis stroke="#fff" />
                  <Radar name="Emotions" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                </RadarChart>
              </ResponsiveContainer>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
