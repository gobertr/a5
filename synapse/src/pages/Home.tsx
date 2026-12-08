import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonLoading, useIonViewWillEnter } from '@ionic/react';

import ExploreContainer from '../components/ExploreContainer';

import { useState } from 'react';
import './Home.css';

import { useLocation, useNavigate } from 'react-router-dom';

import { getDailyPuzzle, getUnlimitedPuzzle } from '../services/puzzle';
import type { Difficulty } from '../services/puzzle';

import '@fontsource/istok-web/400.css';
import '@fontsource/istok-web/700.css';

function Home() {
  const [difficulty, setDifficulty] = useState('easy');

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const [result, setResult] = useState<any>(null);

  function loadResult(mode: string) {
    const saved = localStorage.getItem('result-' + mode);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.date === new Date().toDateString()) {
        setResult(parsed);
        return;
      }
    }
    setResult(null);
  }

  function changeDifficulty(mode: string) {
    setDifficulty(mode);
    loadResult(mode);
  }

  useIonViewWillEnter(() => {
    loadResult(difficulty);
  });

function startDaily() {
  let mode = difficulty;
  if (mode === 'normal') {
    mode = 'medium';
  }
  getDailyPuzzle(mode as Difficulty).then((puzzle) => {
    navigate('/game', { state: { puzzle: puzzle } });
  }).catch(() => setLoading(false));
}

function startRandom() {
  //setLoading(true);
  let mode = difficulty;
  if (mode === 'normal') {
    mode = 'medium';
  }
  getUnlimitedPuzzle(mode as Difficulty).then((puzzle) => {
    navigate('/game', { state: { puzzle: puzzle } });
  }).catch(() => setLoading(false));
  
}

  return(
    <IonPage>
      <IonContent className="home-content">
        <div className={'screen ' + difficulty}>
          <div className='top'>
            <div></div>
            {result ? (
              <div className='small-logo'>
                <span className="orange-text">SY</span>
                <span className="red-text">NAPSE</span>
              </div>
            ) : (<div></div>)}
            <div className='number'>#?</div>
          </div>

          {result ? ( 
            <div className="middle">
              <div className="label">Today's results:</div>
              <div className="words">
                <span className="orange-text">{result.start.toUpperCase()}</span>
                <span> to </span>
                <span className="red-text">{result.goal.toUpperCase()}</span>
              </div>
              <div className="bignumber">{result.hops}</div>
              <div className="hops">hops</div>
              <div className="goal-text">({result.goalText})</div>
              <div className="label">Time elapsed:</div>
              <div className="time">{result.time}</div>
            </div>
          ) : ( 
            <div className="middle">
              <div className="big-logo">
                <span className="orange-text">SY</span>
                <span className="red-text">NAPSE</span>
              </div>
              <div className="tagline">the synonym-hopping game</div>
            </div>
          )}

          <div className='bottom'>
            {result ? ( <div className="playbutton hidden">Play</div> ) : ( <button className="playbutton" onClick={startDaily} disabled={loading}>Play</button> )}

            <button className="randombutton"  onClick={startRandom} disabled={loading}>Random Game</button>

            <div className='difficulty-pill'>
              <button className={difficulty === 'easy' ? 'choice selected' : 'choice'} onClick={() => changeDifficulty('easy')}>Easy</button>
              <button className={difficulty === 'normal' ? 'choice selected' : 'choice' }onClick={() => changeDifficulty('normal')}>Normal</button>
              <button className={difficulty === 'hard' ? 'choice selected' : 'choice' } onClick={() => changeDifficulty('hard')}>Hard</button>
            </div>

          </div>
        </div>
      </IonContent>
      <IonLoading isOpen={loading} message="Loading..." />
    </IonPage>
  )
}

export default Home;
