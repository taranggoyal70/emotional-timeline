/**
 * Real Voice Recording using Web Speech API
 * Supports actual microphone recording and speech-to-text
 */

export class VoiceRecorder {
  private recognition: any = null;
  private isListening = false;
  private transcript = '';
  private onTranscriptUpdate: ((text: string) => void) | null = null;
  private onFinalTranscript: ((text: string) => void) | null = null;
  private onError: ((error: string) => void) | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      // Check for Web Speech API support
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.setupRecognition();
      }
    }
  }

  private setupRecognition() {
    if (!this.recognition) return;

    // Configuration
    this.recognition.continuous = true;  // Keep listening
    this.recognition.interimResults = true;  // Get partial results
    this.recognition.lang = 'en-US';  // Language
    this.recognition.maxAlternatives = 1;

    // Event handlers
    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      // Update full transcript
      if (finalTranscript) {
        this.transcript += finalTranscript;
        if (this.onTranscriptUpdate) {
          this.onTranscriptUpdate(this.transcript);
        }
      }

      // Show interim results
      if (interimTranscript && this.onTranscriptUpdate) {
        this.onTranscriptUpdate(this.transcript + interimTranscript);
      }
    };

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      
      let errorMessage = 'An error occurred';
      
      switch (event.error) {
        case 'no-speech':
          errorMessage = 'No speech detected. Please try again.';
          break;
        case 'audio-capture':
          errorMessage = 'No microphone found. Please check your device.';
          break;
        case 'not-allowed':
          errorMessage = 'Microphone permission denied. Please allow access.';
          break;
        case 'network':
          errorMessage = 'Network error. Please check your connection.';
          break;
        default:
          errorMessage = `Error: ${event.error}`;
      }

      if (this.onError) {
        this.onError(errorMessage);
      }

      this.isListening = false;
    };

    this.recognition.onend = () => {
      if (this.isListening) {
        // Restart if we're still supposed to be listening
        try {
          this.recognition.start();
        } catch (e) {
          console.error('Failed to restart recognition:', e);
          this.isListening = false;
        }
      } else {
        // Finished recording
        if (this.onFinalTranscript && this.transcript) {
          this.onFinalTranscript(this.transcript.trim());
        }
      }
    };
  }

  // Start recording
  async startRecording(
    onUpdate: (text: string) => void,
    onFinal: (text: string) => void,
    onError: (error: string) => void
  ): Promise<boolean> {
    if (!this.recognition) {
      onError('Speech recognition not supported in this browser. Please use Chrome, Edge, or Safari.');
      return false;
    }

    // Request microphone permission
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      onError('Microphone permission denied. Please allow access and try again.');
      return false;
    }

    this.onTranscriptUpdate = onUpdate;
    this.onFinalTranscript = onFinal;
    this.onError = onError;
    this.transcript = '';
    this.isListening = true;

    try {
      this.recognition.start();
      return true;
    } catch (err) {
      console.error('Failed to start recognition:', err);
      onError('Failed to start recording. Please try again.');
      return false;
    }
  }

  // Stop recording
  stopRecording() {
    if (this.recognition && this.isListening) {
      this.isListening = false;
      this.recognition.stop();
    }
  }

  // Check if recording is active
  isRecording(): boolean {
    return this.isListening;
  }

  // Check if browser supports speech recognition
  static isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return !!(window as any).SpeechRecognition || !!(window as any).webkitSpeechRecognition;
  }

  // Get current transcript
  getCurrentTranscript(): string {
    return this.transcript;
  }

  // Clear transcript
  clearTranscript() {
    this.transcript = '';
  }
}

// Alternative: MediaRecorder API for audio recording
export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;

  async startRecording(): Promise<boolean> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(this.stream);
      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.start();
      return true;
    } catch (err) {
      console.error('Failed to start audio recording:', err);
      return false;
    }
  }

  stopRecording(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('No recording in progress'));
        return;
      }

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
        
        // Stop all tracks
        if (this.stream) {
          this.stream.getTracks().forEach(track => track.stop());
        }

        resolve(audioBlob);
      };

      this.mediaRecorder.stop();
    });
  }

  isRecording(): boolean {
    return this.mediaRecorder?.state === 'recording';
  }
}
