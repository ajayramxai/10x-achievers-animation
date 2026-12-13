import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {CharSheet, FrameA, FrameB, FrameC} from './s04/Frames';
import {S04Short, TOTAL} from './s04/Short';
const R: React.FC = () => (
  <>
    {[['CharSheet', CharSheet], ['FrameA', FrameA], ['FrameB', FrameB], ['FrameC', FrameC]].map(([id, C]: any) => (
      <Composition key={id} id={id} component={C} width={1080} height={1920} fps={30} durationInFrames={60} />
    ))}
    <Composition id="S04" component={S04Short} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />
  </>
);
registerRoot(R);
