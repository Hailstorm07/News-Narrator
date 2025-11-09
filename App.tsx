
import React, { useState, useCallback } from 'react';
import { generateSummaryAndAudio, generateVoicePreview } from './services/geminiService';
import { createWavBlob, decode } from './utils/audioUtils';
import { Spinner } from './components/Spinner';
import { AudioPlayer } from './components/AudioPlayer';

const App: React.FC = () => {
  const [articleText, setArticleText] = useState<string>('');
  const [personalization, setPersonalization] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [summaryText, setSummaryText] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<string>('Kore');

  const availableVoices = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];

  const handleGenerate = useCallback(async () => {
    if (!articleText.trim()) {
      setError('Please paste an article to summarize.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSummaryText(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);

    try {
      const { summary, audioBase64 } = await generateSummaryAndAudio(articleText, personalization, selectedVoice);
      
      if (!audioBase64) {
        throw new Error('The API did not return any audio data.');
      }
      
      setSummaryText(summary);

      const pcmData = decode(audioBase64);
      const wavBlob = createWavBlob(pcmData, 24000, 1);
      const url = URL.createObjectURL(wavBlob);
      setAudioUrl(url);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [articleText, personalization, audioUrl, selectedVoice]);

  const handlePreview = useCallback(async () => {
    setIsPreviewLoading(true);
    setError(null);
    let previewAudioUrl: string | null = null;
    
    try {
      const audioBase64 = await generateVoicePreview(selectedVoice);
      const pcmData = decode(audioBase64);
      const wavBlob = createWavBlob(pcmData, 24000, 1);
      previewAudioUrl = URL.createObjectURL(wavBlob);
      const audio = new Audio(previewAudioUrl);
      audio.play();
      audio.onended = () => {
        if(previewAudioUrl) URL.revokeObjectURL(previewAudioUrl);
      };
    } catch (err) {
      if (previewAudioUrl) URL.revokeObjectURL(previewAudioUrl);
      console.error(err);
      setError(err instanceof Error ? err.message : 'Failed to generate voice preview.');
    } finally {
      setIsPreviewLoading(false);
    }
  }, [selectedVoice]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">
            News Narrator
          </h1>
          <p className="mt-2 text-lg text-gray-400">Your personalized audio news digest.</p>
        </header>

        <main className="space-y-6">
          <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
            <label htmlFor="article" className="block text-lg font-semibold mb-2 text-teal-400">
              1. Paste News Article
            </label>
            <textarea
              id="article"
              value={articleText}
              onChange={(e) => setArticleText(e.target.value)}
              placeholder="Paste the full text of a news article here..."
              className="w-full h-48 p-4 bg-gray-700 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors duration-200 resize-y"
              disabled={isLoading}
            />
          </div>

          <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
            <label htmlFor="personalization" className="block text-lg font-semibold mb-2 text-teal-400">
              2. Personalize Your Summary (Optional)
            </label>
            <input
              id="personalization"
              type="text"
              value={personalization}
              onChange={(e) => setPersonalization(e.target.value)}
              placeholder="e.g., 'Summarize this for a 5th grader' or 'Focus on the financial impact'"
              className="w-full p-4 bg-gray-700 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors duration-200"
              disabled={isLoading}
            />
          </div>
          
          <div className="bg-gray-800 p-6 rounded-2xl shadow-lg">
            <label htmlFor="voice" className="block text-lg font-semibold mb-2 text-teal-400">
              3. Choose a Voice
            </label>
            <div className="flex items-center space-x-4">
              <select
                  id="voice"
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  className="flex-grow p-4 bg-gray-700 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors duration-200 appearance-none bg-no-repeat bg-right-4"
                  style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundSize: '1.5em 1.5em' }}
                  disabled={isLoading || isPreviewLoading}
              >
                {availableVoices.map((voice) => (
                  <option key={voice} value={voice}>{voice}</option>
                ))}
              </select>
              <button
                onClick={handlePreview}
                disabled={isLoading || isPreviewLoading}
                className="flex-shrink-0 flex items-center justify-center w-40 px-4 py-4 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Preview selected voice"
              >
                {isPreviewLoading ? (
                  <Spinner />
                ) : (
                  'Preview Voice'
                )}
              </button>
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <button
              onClick={handleGenerate}
              disabled={isLoading || !articleText.trim()}
              className="w-full max-w-sm flex items-center justify-center px-8 py-4 bg-gradient-to-r from-teal-500 to-blue-600 text-white font-bold text-lg rounded-full shadow-lg hover:from-teal-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <>
                  <Spinner />
                  Generating...
                </>
              ) : (
                'Create Audio Summary'
              )}
            </button>
          </div>

          {error && (
            <div className="mt-6 p-4 bg-red-900/50 border border-red-700 text-red-300 rounded-lg text-center">
              <strong>Error:</strong> {error}
            </div>
          )}

          {summaryText && audioUrl && !isLoading && (
            <div className="mt-8 p-6 bg-gray-800 rounded-2xl shadow-lg animate-fade-in">
              <h2 className="text-2xl font-bold mb-4 text-teal-400">Your Summary</h2>
              <AudioPlayer audioUrl={audioUrl} />
              <div className="mt-6 p-4 bg-gray-700/50 rounded-lg max-h-60 overflow-y-auto">
                <p className="text-gray-300 whitespace-pre-wrap">{summaryText}</p>
              </div>
            </div>
          )}
        </main>
      </div>
      <style>{`
        .animate-fade-in {
          animation: fadeIn 0.5s ease-in-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default App;
