'use client';

import { useState } from 'react';

interface ProcessStep {
  name: string;
  status: 'pending' | 'active' | 'complete' | 'error';
  message?: string;
}

export default function Home() {
  const [videoUrl, setVideoUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [processing, setProcessing] = useState(false);
  const [steps, setSteps] = useState<ProcessStep[]>([]);
  const [resultVideo, setResultVideo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const updateStep = (index: number, updates: Partial<ProcessStep>) => {
    setSteps(prev => prev.map((step, i) =>
      i === index ? { ...step, ...updates } : step
    ));
  };

  const processVideo = async () => {
    if (!videoUrl || !apiKey) {
      setError('Please provide both video URL and OpenAI API key');
      return;
    }

    setProcessing(true);
    setError(null);
    setResultVideo(null);

    const processingSteps: ProcessStep[] = [
      { name: 'Downloading video', status: 'pending' },
      { name: 'Extracting audio', status: 'pending' },
      { name: 'Transcribing audio to text', status: 'pending' },
      { name: 'Translating to French', status: 'pending' },
      { name: 'Generating French speech', status: 'pending' },
      { name: 'Creating French subtitles', status: 'pending' },
      { name: 'Removing original subtitles', status: 'pending' },
      { name: 'Combining audio and video', status: 'pending' },
      { name: 'Adding French subtitles', status: 'pending' },
      { name: 'Finalizing video', status: 'pending' },
    ];

    setSteps(processingSteps);

    try {
      const response = await fetch('/api/process-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ videoUrl, apiKey }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Processing failed');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response stream');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6));

            if (data.type === 'step') {
              updateStep(data.index, {
                status: data.status,
                message: data.message
              });
            } else if (data.type === 'complete') {
              setResultVideo(data.videoUrl);
            } else if (data.type === 'error') {
              throw new Error(data.message);
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      const lastActiveStep = steps.findIndex(s => s.status === 'active');
      if (lastActiveStep !== -1) {
        updateStep(lastActiveStep, { status: 'error' });
      }
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>🎬 AI Video Processor</h1>
        <p className="subtitle">
          Transform any video with French dubbing and subtitles using AI
        </p>

        <div className="info-box">
          <strong>📋 What this does:</strong>
          <ul style={{ marginTop: '8px', marginLeft: '20px' }}>
            <li>Extracts and transcribes original audio</li>
            <li>Generates natural French dubbing with AI voices</li>
            <li>Removes existing subtitles from video</li>
            <li>Creates synchronized French subtitles</li>
          </ul>
        </div>

        <div className="input-group">
          <label htmlFor="videoUrl">Video URL</label>
          <input
            type="url"
            id="videoUrl"
            placeholder="https://example.com/video.mp4"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            disabled={processing}
          />
        </div>

        <div className="input-group">
          <label htmlFor="apiKey">OpenAI API Key</label>
          <input
            type="text"
            id="apiKey"
            placeholder="sk-..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            disabled={processing}
          />
          <small style={{ color: '#666', fontSize: '0.85rem', marginTop: '4px', display: 'block' }}>
            Required for transcription, translation, and text-to-speech
          </small>
        </div>

        <button
          className="btn"
          onClick={processVideo}
          disabled={processing || !videoUrl || !apiKey}
        >
          {processing ? 'Processing...' : 'Process Video'}
        </button>

        {steps.length > 0 && (
          <div className="progress-container">
            <h3 style={{ marginBottom: '16px', color: '#333' }}>Processing Steps</h3>
            {steps.map((step, index) => (
              <div
                key={index}
                className={`progress-step ${step.status}`}
              >
                {step.status === 'active' && <div className="spinner" />}
                {step.status === 'complete' && <span className="checkmark">✓</span>}
                {step.status === 'error' && <span className="error-icon">✗</span>}
                <span>{step.name}</span>
                {step.message && (
                  <span style={{ marginLeft: 'auto', fontSize: '0.9rem', color: '#666' }}>
                    {step.message}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="error-message">
            <strong>Error:</strong> {error}
          </div>
        )}

        {resultVideo && (
          <div className="result-container">
            <h3 style={{ color: '#333', marginBottom: '16px' }}>✨ Processing Complete!</h3>
            <video controls src={resultVideo}>
              Your browser does not support the video tag.
            </video>
            <a href={resultVideo} download="french-dubbed-video.mp4">
              <button className="btn download-btn">
                Download Video
              </button>
            </a>
          </div>
        )}

        <div className="features">
          <div className="feature">
            <div className="feature-icon">🎙️</div>
            <h3>AI Dubbing</h3>
            <p>Natural French voices</p>
          </div>
          <div className="feature">
            <div className="feature-icon">📝</div>
            <h3>Smart Subtitles</h3>
            <p>Perfectly synchronized</p>
          </div>
          <div className="feature">
            <div className="feature-icon">🎯</div>
            <h3>Clean Output</h3>
            <p>Original subs removed</p>
          </div>
        </div>
      </div>
    </div>
  );
}
