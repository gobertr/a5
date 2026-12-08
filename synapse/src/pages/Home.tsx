import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonLoading } from '@ionic/react';

import { useState } from 'react';
import './Home.css';

import { useNavigate } from 'react-router-dom';

import { getDailyPuzzle, getUnlimitedPuzzle } from '../services/puzzle';
import type { Difficulty } from '../services/puzzle';

function Home() {
  const [difficulty, setDifficulty] = useState('easy');

  const [played, setPlayed] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  function startDaily() {
    setLoading(true);
    getDailyPuzzle()
      .then((puzzle) => {navigate('/game', { state: { puzzle: puzzle } });})
      .catch((err) => console.error('Daily puzzle failed', err))
      .finally(() => setLoading(false));
  }

function startRandom() {
  setLoading(true);
  let mode = difficulty;
  if (mode === 'normal') {
    mode = 'medium';
  }
  getUnlimitedPuzzle(mode as Difficulty)
    .then((puzzle) => {navigate('/game', { state: { puzzle: puzzle } });})
    .catch((err) => console.error('Random puzzle failed', err))
    .finally(() => setLoading(false));
}

  return(
    <IonPage>
      <IonContent>
        <div className={'screen ' + difficulty}>
          <div className='top'>
            <div></div>
            {played ? (
              <div className='small-logo'>
                <span className="orange-text">SY</span>
                <span className="red-text">NAPSE</span>
              </div>
            ) : (<div></div>)}
            <div className='number'>#?</div>
          </div>

          {played ? ( 
            <div className="middle">
              <div className="label">Today's results:</div>
              <div className="words">
                <span className="orange-text">START</span>
                <span> to </span>
                <span className="red-text">END</span>
              </div>
              <div className="bignumber">?</div>
              <div className="hops">hops</div>
              <div className="label">Time elapsed:</div>
              <div className="time">00:00.00</div>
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
            {played ? ( <div className="playbutton hidden">Play</div> ) : ( <button className="playbutton" onClick={startDaily} disabled={loading}>Play</button> )}

            <button className="randombutton"  onClick={startRandom} disabled={loading}>Random Game</button>

            <div className='difficulty-pill'>
              <button className={difficulty === 'easy' ? 'choice selected' : 'choice'} onClick={() => setDifficulty('easy')}>Easy</button>
              <button className={difficulty === 'normal' ? 'choice selected' : 'choice' }onClick={() => setDifficulty('normal')}>Normal</button>
              <button className={difficulty === 'hard' ? 'choice selected' : 'choice' } onClick={() => setDifficulty('hard')}>Hard</button>
            </div>

          </div>
        </div>
      </IonContent>
      <IonLoading isOpen={loading} message="Loading..." />
    </IonPage>
  )
}

export default Home;
