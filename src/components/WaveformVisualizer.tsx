interface WaveformVisualizerProps {
  isActive: boolean;
}

export default function WaveformVisualizer({ isActive }: WaveformVisualizerProps) {
  if (!isActive) {
    return (
      <div className="flex items-end gap-1 h-10 px-4">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="w-1 bg-gray-600 rounded-full"
            style={{ height: `${Math.random() * 8 + 4}px` }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 h-10 px-4">
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className="waveform-bar w-1 bg-gradient-to-t from-indigo-600 to-purple-400 rounded-full"
          style={{ animationDelay: `${(i * 0.05) % 0.8}s` }}
        />
      ))}
    </div>
  );
}
