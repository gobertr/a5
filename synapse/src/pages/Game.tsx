import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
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

// game board
const GameBoard: React.FC<{ puzzle: Puzzle }> = ({ puzzle }) => {
  // every word visited in order
  const [path, setPath] = useState<string[]>([puzzle.start]);
  // words we can step back through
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
        <h3>{title}</h3>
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

  return (
    <IonPage>
      {/* top hud */}
      <IonHeader>
        <IonToolbar>
          <IonGrid>
            <IonRow className="ion-align-items-center">
              <IonCol>
                <strong>{puzzle.start}</strong>
              </IonCol>
              <IonCol className="ion-text-center">
                Hops {hops} / Par {puzzle.par}
              </IonCol>
              <IonCol className="ion-text-end">
                <IonButton color="success" onClick={() => setShowGoalDef(true)}>
                  {puzzle.goal}
                </IonButton>
              </IonCol>
            </IonRow>
          </IonGrid>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {/* current word can tap it to go back */}
        <IonButton size="large" onClick={handleBack} disabled={!canGoBack}>
          {current}
        </IonButton>
        <br />
        <small>{currentDef}</small>
        {canGoBack && (
          <p>
            <small>Tap the word above to go back (counts as a hop).</small>
          </p>
        )}

        {/* win message or synonym grid */}
        {won ? (
          <div>
            <h2>
              You reached "{puzzle.goal}" in {hops} hops! (Par {puzzle.par})
            </h2>
            <IonButton routerLink="/home">Back to home</IonButton>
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
      </IonContent>

      {/* path */}
      <IonFooter>
        <IonToolbar>
          <p className="ion-padding-horizontal">{path.join(' → ')}</p>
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