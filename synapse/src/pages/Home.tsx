import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';

import ExploreContainer from '../components/ExploreContainer';

import { useState } from 'react';
import './Home.css';

function Home() {
  const [difficulty, setDifficulty] = useState('easy');
  const [played, setPlayed] = useState(false);

  return(
    <IonPage>
      <IonContent>
        <div className={'screen ' + difficulty}>
          <div className='top'>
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
            {played ? ( <div className="playbutton hidden">Play</div> ) : ( <button className="playbutton" onClick={() => setPlayed(true)} >Play</button> )}

            <button className="randombutton"  onClick={() => setPlayed(!played)}>Random Game</button>

            <div className='difficulty-pill'>
              <button className={difficulty === 'easy' ? 'choice selected' : 'choice'} onClick={() => setDifficulty('easy')}>Easy</button>
              <button className={difficulty === 'normal' ? 'choice selected' : 'choice' }onClick={() => setDifficulty('normal')}>Normal</button>
              <button className={difficulty === 'hard' ? 'choice selected' : 'choice' } onClick={() => setDifficulty('hard')}>Hard</button>
            </div>

          </div>
        </div>
      </IonContent>
    </IonPage>
  )
}

export default Home;
