/**
 * Local Storage Manager for Journal Entries
 */

import { EmotionAnalysis } from './emotionAnalyzer';

export interface JournalEntry {
  id: string;
  date: string; // ISO date string
  timestamp: number;
  transcript: string;
  audioUrl?: string; // Optional: store audio blob URL
  analysis: EmotionAnalysis;
  tags?: string[];
  notes?: string;
}

export class JournalStorage {
  private storageKey = 'emotional_timeline_entries';

  // Save a new entry
  saveEntry(entry: Omit<JournalEntry, 'id' | 'timestamp'>): JournalEntry {
    const entries = this.getAllEntries();
    
    const newEntry: JournalEntry = {
      ...entry,
      id: this.generateId(),
      timestamp: Date.now(),
    };

    entries.push(newEntry);
    this.saveToStorage(entries);
    
    return newEntry;
  }

  // Get all entries
  getAllEntries(): JournalEntry[] {
    if (typeof window === 'undefined') return [];
    
    const data = localStorage.getItem(this.storageKey);
    if (!data) return [];
    
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  // Get entries for a specific date range
  getEntriesByDateRange(startDate: Date, endDate: Date): JournalEntry[] {
    const entries = this.getAllEntries();
    return entries.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate >= startDate && entryDate <= endDate;
    });
  }

  // Get entry by ID
  getEntryById(id: string): JournalEntry | null {
    const entries = this.getAllEntries();
    return entries.find(entry => entry.id === id) || null;
  }

  // Update an entry
  updateEntry(id: string, updates: Partial<JournalEntry>): JournalEntry | null {
    const entries = this.getAllEntries();
    const index = entries.findIndex(entry => entry.id === id);
    
    if (index === -1) return null;
    
    entries[index] = { ...entries[index], ...updates };
    this.saveToStorage(entries);
    
    return entries[index];
  }

  // Delete an entry
  deleteEntry(id: string): boolean {
    const entries = this.getAllEntries();
    const filtered = entries.filter(entry => entry.id !== id);
    
    if (filtered.length === entries.length) return false;
    
    this.saveToStorage(filtered);
    return true;
  }

  // Get statistics
  getStatistics() {
    const entries = this.getAllEntries();
    
    if (entries.length === 0) {
      return {
        totalEntries: 0,
        averageConfidence: 0,
        averageEnergy: 0,
        averageSentiment: 0,
        streakDays: 0,
      };
    }

    const totalConfidence = entries.reduce((sum, e) => sum + e.analysis.confidence, 0);
    const totalEnergy = entries.reduce((sum, e) => sum + e.analysis.energy, 0);
    const totalSentiment = entries.reduce((sum, e) => sum + e.analysis.sentimentScore, 0);

    // Calculate streak
    const sortedDates = entries
      .map(e => e.date)
      .sort()
      .reverse();
    
    let streakDays = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const dateStr of sortedDates) {
      const entryDate = new Date(dateStr);
      entryDate.setHours(0, 0, 0, 0);
      
      const diffDays = Math.floor((currentDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === streakDays) {
        streakDays++;
      } else {
        break;
      }
    }

    return {
      totalEntries: entries.length,
      averageConfidence: Math.round(totalConfidence / entries.length),
      averageEnergy: Math.round(totalEnergy / entries.length),
      averageSentiment: Math.round(totalSentiment / entries.length),
      streakDays,
    };
  }

  // Get trend data for charts
  getTrendData(days: number = 30) {
    const entries = this.getAllEntries();
    const now = new Date();
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    const relevantEntries = entries.filter(entry => {
      const entryDate = new Date(entry.date);
      return entryDate >= startDate;
    });

    // Group by date
    const dataByDate: Record<string, JournalEntry[]> = {};
    relevantEntries.forEach(entry => {
      if (!dataByDate[entry.date]) {
        dataByDate[entry.date] = [];
      }
      dataByDate[entry.date].push(entry);
    });

    // Calculate averages per day
    return Object.entries(dataByDate).map(([date, dayEntries]) => {
      const avgConfidence = dayEntries.reduce((sum, e) => sum + e.analysis.confidence, 0) / dayEntries.length;
      const avgEnergy = dayEntries.reduce((sum, e) => sum + e.analysis.energy, 0) / dayEntries.length;
      const avgSentiment = dayEntries.reduce((sum, e) => sum + e.analysis.sentimentScore, 0) / dayEntries.length;
      const avgOptimism = dayEntries.reduce((sum, e) => sum + e.analysis.optimism, 0) / dayEntries.length;

      return {
        date,
        confidence: Math.round(avgConfidence),
        energy: Math.round(avgEnergy),
        sentiment: Math.round(avgSentiment),
        optimism: Math.round(avgOptimism),
        entries: dayEntries.length,
      };
    }).sort((a, b) => a.date.localeCompare(b.date));
  }

  // Export data
  exportData(): string {
    const entries = this.getAllEntries();
    return JSON.stringify(entries, null, 2);
  }

  // Import data
  importData(jsonData: string): boolean {
    try {
      const entries = JSON.parse(jsonData);
      if (!Array.isArray(entries)) return false;
      
      this.saveToStorage(entries);
      return true;
    } catch {
      return false;
    }
  }

  // Clear all data
  clearAll(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.storageKey);
    }
  }

  private saveToStorage(entries: JournalEntry[]): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.storageKey, JSON.stringify(entries));
    }
  }

  private generateId(): string {
    return `entry_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
