// frontend/src/components/VoiceComplaint.js
import React, { useState, useRef } from 'react';

function VoiceComplaint({ onRecordingComplete, emergencyMode = false }) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [transcript, setTranscript] = useState('');
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/wav' });
        setAudioBlob(blob);
        // Simulate speech-to-text conversion
        simulateSpeechToText(blob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      
      // Start timer
      let seconds = 0;
      timerRef.current = setInterval(() => {
        seconds++;
        setRecordingTime(seconds);
      }, 1000);

    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Microphone access is required for voice complaints. Please allow microphone access and try again.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const simulateSpeechToText = (blob) => {
    // In a real implementation, you would send the audio to a speech-to-text API
    // For demo purposes, we'll simulate this with a timeout
    setTimeout(() => {
      const sampleTranscripts = [
        "There's a water leak in the common bathroom on the second floor. Water is spreading quickly.",
        "Power outage in room A-301. All electrical appliances stopped working.",
        "Broken window in the corridor near the staircase. Glass pieces on the floor.",
        "Emergency! Fire alarm is beeping and there's smoke coming from the kitchen."
      ];
      const randomTranscript = sampleTranscripts[Math.floor(Math.random() * sampleTranscripts.length)];
      setTranscript(randomTranscript);
      
      if (onRecordingComplete) {
        onRecordingComplete(randomTranscript, blob);
      }
    }, 2000);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEmergencyAlert = () => {
    if (window.confirm('This will immediately alert hostel authorities about an emergency. Continue?')) {
      // Send emergency notification
      alert('Emergency alert sent! Authorities have been notified.');
      // In real implementation, make API call to trigger emergency notifications
    }
  };

  return (
    <div className={`voice-complaint ${emergencyMode ? 'emergency-mode' : ''}`}>
      {emergencyMode && (
        <div className="emergency-header">
          <h3>🚨 Emergency Mode</h3>
          <p>Use this for urgent situations requiring immediate attention</p>
        </div>
      )}

      <div className="recording-controls">
        {!isRecording && !audioBlob && (
          <button
            className={`btn ${emergencyMode ? 'btn-emergency' : 'btn-primary'}`}
            onClick={startRecording}
          >
            {emergencyMode ? '🎤 Start Emergency Recording' : '🎤 Start Voice Recording'}
          </button>
        )}

        {isRecording && (
          <div className="recording-active">
            <div className="recording-indicator">
              <div className="pulse-animation"></div>
              <span>Recording... {formatTime(recordingTime)}</span>
            </div>
            <button
              className="btn btn-danger"
              onClick={stopRecording}
            >
              ⏹️ Stop Recording
            </button>
          </div>
        )}

        {emergencyMode && !isRecording && (
          <button
            className="btn btn-emergency"
            onClick={handleEmergencyAlert}
          >
            🚨 Immediate Emergency Alert
          </button>
        )}
      </div>

      {audioBlob && (
        <div className="recording-result">
          <div className="audio-player">
            <audio controls src={URL.createObjectURL(audioBlob)}>
              Your browser does not support the audio element.
            </audio>
          </div>
          
          {transcript && (
            <div className="transcript">
              <h4>Transcript:</h4>
              <div className="transcript-text">
                {transcript}
              </div>
              <div className="transcript-actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setAudioBlob(null);
                    setTranscript('');
                    setRecordingTime(0);
                  }}
                >
                  Record Again
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    if (onRecordingComplete) {
                      onRecordingComplete(transcript, audioBlob);
                    }
                  }}
                >
                  Use This Transcript
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default VoiceComplaint;