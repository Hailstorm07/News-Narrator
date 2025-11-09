import React, { useState, useRef, useEffect } from 'react';

interface AudioPlayerProps {
  audioUrl: string;
}

const playbackRates = [0.75, 1, 1.25, 1.5, 1.75, 2];

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioUrl }) => {
  const [currentSpeed, setCurrentSpeed] = useState<number>(1);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = currentSpeed;
    }
  }, [currentSpeed, audioUrl]);

  const handleSpeedChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSpeed = parseFloat(e.target.value);
    setCurrentSpeed(newSpeed);
  };

  return (
    <div className="w-full space-y-4">
      <audio
        ref={audioRef}
        key={audioUrl} // Important to force re-render when url changes
        controls
        src={audioUrl}
        className="w-full"
      >
        Your browser does not support the audio element.
      </audio>
      <div className="flex items-center justify-end space-x-2">
        <label htmlFor="playback-speed" className="text-sm font-medium text-gray-400">
          Playback Speed:
        </label>
        <select
          id="playback-speed"
          value={currentSpeed}
          onChange={handleSpeedChange}
          className="bg-gray-700 border-2 border-gray-600 rounded-md text-sm py-1 px-2 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors duration-200"
          aria-label="Select playback speed"
        >
          {playbackRates.map((rate) => (
            <option key={rate} value={rate}>
              {rate}x
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
