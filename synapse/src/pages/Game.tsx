import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  IonAlert,
  IonButton,
  IonCol,
  IonContent,
  IonFooter,
  IonGrid,
  IonHeader,
  IonPage,
  IonRow,
  IonSpinner,
  IonToolbar,
} from '@ionic/react';
import type { Puzzle } from '../services/puzzle';
import { getNextWords, getDefinitions } from '../services/datamuse';
import WordTile from '../components/WordTile';

import './Game.css';
import './Home.css';

// game board
const GameBoard: React.FC<{ puzzle: Puzzle }> = ({ puzzle }) => {
  const [path, setPath] = useState<string[]>([puzzle.start]);
  const [trail, setTrail] = useState<string[]>([puzzle.start]);
  const [options, setOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [currentDef, setCurrentDef] = useState<string>('');
  const [goalDef, setGoalDef] = useState<string>('');
  const [showGoalDef, setShowGoalDef] = useState<boolean>(false);

  const current = path[path.length - 1];
  const hops = path.length - 1;
  const won = current === puzzle.goal;

  const canGoBack = trail.length > 1 && !won;

  const navigate = useNavigate();
  const [startTime] = useState(Date.now());

  const [endTime, setEndTime] = useState(0);

  // the scrolling path strip in the footer
  const pathRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (won) {
      setEndTime(Date.now());
    }
  }, [won]);

  // keep the newest word in view as the path grows
  useEffect(() => {
    if (pathRef.current) {
      pathRef.current.scrollLeft = pathRef.current.scrollWidth;
    }
  }, [path]);

  // load word definition
  useEffect(() => {
    getDefinitions(puzzle.goal)
      .then((defs) => setGoalDef(defs.length > 0 ? defs[0] : 'No definition available.'))
      .catch(() => setGoalDef('No definition available.'));
  }, [puzzle.goal]);

  // every time the current word changes, load its definition and its synonyms
  useEffect(() => {
    let cancelled = false;

    setCurrentDef('');
    getDefinitions(current)
      .then((defs) => {
        if (!cancelled) setCurrentDef(defs.length > 0 ? defs[0] : 'No definition available.');
      })
      .catch(() => {});

    if (current !== puzzle.goal) {
      setLoading(true);
      setOptions([]);
      getNextWords(current)
        .then((words) => {
          if (!cancelled) setOptions(words);
        })
        .catch((err) => console.error('Synonym request failed', err))
        .then(() => {
          if (!cancelled) setLoading(false);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [current, puzzle.goal]);

  // picking a synonym
  function handlePick(word: string) {
    setPath([...path, word]);
    setTrail([...trail, word]);
  }

  // tapping the header word
  function handleBack() {
    if (!canGoBack) return;
    const newTrail = trail.slice(0, -1);
    setTrail(newTrail);
    setPath([...path, newTrail[newTrail.length - 1]]);
  }

  // splits the list into thirds for closeness
  const size = Math.ceil(options.length / 3);
  const closeWords = options.slice(0, size);
  const fartherWords = options.slice(size, size * 2);
  const superFarWords = options.slice(size * 2);

  // sorted group of tiles
  function renderGroup(title: string, words: string[]) {
    // make a copy
    const sorted = [...words].sort();
    return (
      <div>
        <h3 className="group-title">{title}</h3>
        {sorted.map((word) => (
          <WordTile
            key={word}
            word={word}
            isGoal={word === puzzle.goal}
            onPick={handlePick}
          />
        ))}
      </div>
    );
  }

  function formatTime(ms: number) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const hundredths = Math.floor((ms % 1000) / 10);
    return minutes + ':' + String(seconds).padStart(2, '0') + '.' + String(hundredths).padStart(2, '0');
  }

  let goalText = 'right on the goal';
  if (hops > puzzle.par) {
    goalText = (hops - puzzle.par) + ' above the goal';
  }
  if (hops < puzzle.par) {
    goalText = (puzzle.par - hops) + ' below the goal';
  }

  function goToWin() {
    let mode = 'normal';
    if (puzzle.par === 3) {
      mode = 'easy';
    }
    if (puzzle.par === 7) {
      mode = 'hard';
    }
    localStorage.setItem(
      'result-' + mode,
      JSON.stringify({
        date: new Date().toDateString(),
        start: puzzle.start,
        goal: puzzle.goal,
        hops: hops,
        goalText: goalText,
        time: formatTime(endTime - startTime),
      })
    );
    navigate('/home', { replace: true });
  }

  return (
    <IonPage>
      {/* top hud */}
      <IonHeader className="game-header">
        <IonToolbar className="game-toolbar">
          <IonGrid className="game-grid">
            <IonRow className="ion-align-items-center">
              <IonCol className="ion-text-start">
                <strong className="start-word">{puzzle.start}</strong>
              </IonCol>
              <IonCol size="auto" className="ion-text-center">
                to
              </IonCol>
              <IonCol className="ion-text-end">
                <IonButton
                  color="success"
                  onClick={() => setShowGoalDef(true)}
                  className="goal-button ion-text-wrap"
                  fill="clear"
                >
                  {puzzle.goal}
                </IonButton>
              </IonCol>
            </IonRow>
          </IonGrid>
        </IonToolbar>
      </IonHeader>

      <IonContent className="game-content">
        <div className="game-body">
          {/* current word can tap it to go back */}
          <IonButton
            onClick={handleBack}
            disabled={!canGoBack}
            className={(won ? 'tile goal-tile' : 'tile') + ' current-word ion-text-wrap'}
          >
            {current}
          </IonButton>
          <small className="definition">{currentDef}</small>
          {canGoBack && (
            <p>
              <small>Tap the word above to go back (counts as a hop).</small>
            </p>
          )}

          {/* win message or synonym grid */}
          {won ? (
            <div>
              <h2>
                {puzzle.start} to {puzzle.goal} in {hops} hops
              </h2>
              <IonButton className="home-button" onClick={goToWin}>
                Home
              </IonButton>
            </div>
          ) : (
            <div>
              {loading && <IonSpinner />}
              {!loading && options.length === 0 && (
                <p>No options for this word. Tap the word above to go back.</p>
              )}
              {options.length > 0 && renderGroup('Closest Match', closeWords)}
              {options.length > 0 && renderGroup('Farther Match', fartherWords)}
              {options.length > 0 && renderGroup('Super Far Match', superFarWords)}
            </div>
          )}
        </div>
      </IonContent>

      {/* path */}
      <IonFooter className="game-footer">
        <IonToolbar className="game-toolbar">
          <div className="path-strip" ref={pathRef}>
            {path.join(' → ')}
          </div>
        </IonToolbar>
      </IonFooter>

      {/* goal definition */}
      <IonAlert
        isOpen={showGoalDef}
        onDidDismiss={() => setShowGoalDef(false)}
        header={puzzle.goal}
        message={goalDef}
        buttons={['OK']}
      />
    </IonPage>
  );
};

// grabs the puzzle from home
const Game: React.FC = () => {
  const location = useLocation();
  const puzzle = (location.state as { puzzle?: Puzzle } | null)?.puzzle;

  // If someone opens /game directly go home
  if (!puzzle) {
    return <Navigate to="/home" replace />;
  }
  return <GameBoard key={puzzle.start + puzzle.goal} puzzle={puzzle} />;
};

export default Game;