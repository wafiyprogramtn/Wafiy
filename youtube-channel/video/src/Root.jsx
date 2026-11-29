import React, { useEffect, useState } from 'react';
import { Composition, AbsoluteFill, Sequence, delayRender, continueRender } from 'remotion';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import timeline from './data/timeline.json';
import { Background, Grain, Brand } from './ui.jsx';
import { SceneView } from './scenes.jsx';
import { Thumbnail } from './Thumbnail.jsx';

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['900 80px Montserrat', '800 80px Montserrat', '700 80px Montserrat', '600 40px Inter', '700 40px Inter', '500 40px Inter'].map((f) => document.fonts.load(f)))
      .then(() => document.fonts.ready).then(() => continueRender(h));
  }, [h]);
};

const Main = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: '#090E1C' }}>
      <Background />
      {timeline.scenes.map((sc) => (
        <Sequence key={sc.id} from={sc.start} durationInFrames={sc.dur} name={sc.id}>
          <SceneView sc={sc} />
        </Sequence>
      ))}
      <Brand />
      <Grain />
    </AbsoluteFill>
  );
};

const Thumb = () => { useFonts(); return <Thumbnail />; };

export const RemotionRoot = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={timeline.total} fps={30} width={1920} height={1080} />
    <Composition id="Thumb" component={Thumb} durationInFrames={1} fps={30} width={1280} height={720} />
  </>
);
