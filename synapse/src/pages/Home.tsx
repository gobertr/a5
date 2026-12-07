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
            {played ? ("") : (<div></div>)}
            <span className="orange">SY</span>
            <span className="red">NAPSE</span>

            <div className='number'>#?</div>
          </div>

          {played ? ( <div className="middle"> results </div> ) : ( <div className="middle"> title </div> )}

          {played ? ( <div className="playbutton hidden">Play</div> ) : ( <button onClick={() => setPlayed(true)}>Play</button> )}

          <button className="randombutton">Random Game</button>

          <div className='difficulty_pill'>
            <button className={difficulty === 'easy' ? 'choice selected' : 'choice'} onClick={() => setDifficulty('easy')}></button>
            <button className={difficulty === 'normal' ? 'choice selected' : 'choice' }onClick={() => setDifficulty('normal')}></button>
            <button className={difficulty === 'hard' ? 'choice selected' : 'choice' } onClick={() => setDifficulty('hard')}></button>
          </div>

          
        </div>
      </IonContent>
    </IonPage>
  )
}

export default Home;
