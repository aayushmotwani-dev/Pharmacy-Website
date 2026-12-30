import React, { useState } from 'react';

let audio: AudioContext | undefined;
/** Short click of foil giving way */
function pop() {
  audio ??= new AudioContext();
  const buffer = audio.createBuffer(1, 1800, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / 160);
  const source = new AudioBufferSourceNode(audio, { buffer, playbackRate: 0.8 + Math.random() * 0.4 });
  const filter = new BiquadFilterNode(audio, { type: 'bandpass', frequency: 1900, Q: 0.8 });
  source.connect(filter).connect(new GainNode(audio, { gain: 0.35 })).connect(audio.destination);
  source.start();
}

const SIZE = 15; // pocket width in percent of the strip
const HEIGHT = SIZE * 1464 / 620;

/** Where a pocket sits, and the matching cut-out of the picture with all ten tablets */
const place = (i: number) => {
  const x = 50 + (i % 5 - 2) * 19.25, y = i < 5 ? 27.3 : 72.7;
  return {
    pocket: { left: `${x}%`, top: `${y}%`, width: `${SIZE}%` },
    full: {
      backgroundSize: `${1e4 / SIZE}% ${1e4 / HEIGHT}%`,
      backgroundPosition: `${(x - SIZE / 2) / (100 - SIZE) * 100}% ${(y - HEIGHT / 2) / (100 - HEIGHT) * 100}%`,
    },
  };
};

/** A strip of ten where each tablet can be pressed out; a new strip comes when it is empty */
export const PressStrip: React.FC<{ out: number; label: string }> = ({ out, label }) => {
  const start = () => Array.from({ length: 10 }, (_, i) => i >= 10 - out);
  const [empty, setEmpty] = useState(start);
  const [fresh, setFresh] = useState(true);
  const press = (i: number) => {
    pop();
    const next = empty.map((e, j) => e || i === j);
    setEmpty(next);
    setFresh(false);
    if (next.every(Boolean)) setTimeout(() => { setEmpty(start()); setFresh(true); }, 900);
  };
  return (
    <div role="group" aria-label={label} className="strip" data-fresh={fresh}>
      {empty.map((e, i) => (
        <button key={i} type="button" className="pocket" style={place(i).pocket} data-out={e} disabled={e} aria-label={`${label} ${i + 1}`} onClick={() => press(i)}>
          <i style={place(i).full} />
          <img src="/site/tablet.webp" alt="" />
        </button>
      ))}
    </div>
  );
};

/** Progress of an order in named steps */
export const Steps: React.FC<{ steps: string[]; done: number }> = ({ steps, done }) => (
  <ol className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }}>
    {steps.map((step, i) => (
      <li key={step} aria-current={i === done ? 'step' : undefined} className={`text-sm leading-tight ${i <= done ? 'font-semibold' : 'text-soft'}`}>
        <span className={`mb-1.5 block h-1.5 rounded-full ${i <= done ? 'bg-brass' : 'bg-line'}`} />
        {step}
      </li>
    ))}
  </ol>
);
