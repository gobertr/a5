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

// ---------- The actual game board ----------
const GameBoard: React.FC<{ puzzle: Puzzle }> = ({ puzzle }) => {
  const [path, setPath] = useState<string[]>([puzzle.start]); // words hopped through
  const [options, setOptions] = useState<string[]>([]);       // tappable synonyms
  const [loading, setLoading] = useState<boolean>(false);
  const [currentDef, setCurrentDef] = useState<string>('');
  const [goalDef, setGoalDef] = useState<string>('');
  const [showGoalDef, setShowGoalDef] = useState<boolean>(false);

  const current = path[path.length - 1];
  const hops = path.length - 1;
  const won = current === puzzle.goal;

  // Load the goal word's definition once
  useEffect(() => {
    getDefinitions(puzzle.goal)
      .then((defs) => setGoalDef(defs.length > 0 ? defs[0] : 'No definition available.'))
      .catch(() => setGoalDef('No definition available.'));
  }, [puzzle.goal]);

  // Every time the current word changes, load its definition and its synonyms
  useEffect(() => {
    let cancelled = false; // ignores late responses if the player taps Undo quickly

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

  function handlePick(word: string) {
    setPath([...path, word]);
  }

  function handleUndo() {
    if (path.length > 1) {
      setPath(path.slice(0, -1));
    }
  }

  // Splits the list into thirds. Datamuse returns synonyms strongest first,
  // so position in the list is our "closeness".
  const size = Math.ceil(options.length / 3);
  const closeWords = options.slice(0, size);
  const fartherWords = options.slice(size, size * 2);
  const superFarWords = options.slice(size * 2);

  // One group of tiles, sorted A-Z
  function renderGroup(title: string, words: string[]) {
    // [...words] makes a copy so we don't reorder the cached list
    const sorted = [...words].sort();
    return (
      <div>
        <h3>{title}</h3>
        {sorted.map((word) => {
          const isGoal = word === puzzle.goal;
          return (
            <IonButton
              key={word}
              color={isGoal ? 'success' : 'primary'}
              fill={isGoal ? 'solid' : 'outline'}
              onClick={() => handlePick(word)}
            >
              {word}
            </IonButton>
          );
        })}
      </div>
    );
  }

  return (
    <IonPage>
      {/* Top HUD (the header stays pinned) */}
      <IonHeader>
        <IonToolbar>
          <IonGrid>
            <IonRow className="ion-align-items-center">
              <IonCol>
                <strong>{puzzle.start}</strong>
              </IonCol>
              <IonCol className="ion-text-center">
                Hops {hops} / Par {puzzle.par}
                <br />
                <IonButton size="small" onClick={handleUndo} disabled={path.length <= 1}>
                  Undo
                </IonButton>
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
        {/* Current word header */}
        <h1>{current}</h1>
        <small>{currentDef}</small>

        {/* Win message, or the synonym grid */}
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
            {!loading && options.length === 0 && <p>No options. Press Undo.</p>}
            {options.length > 0 && renderGroup('Closest Match', closeWords)}
            {options.length > 0 && renderGroup('Farther Match', fartherWords)}
            {options.length > 0 && renderGroup('Super Far Match', superFarWords)}
          </div>
        )}
      </IonContent>

      {/* Path strip */}
      <IonFooter>
        <IonToolbar>
          <p className="ion-padding-horizontal">{path.join(' → ')}</p>
        </IonToolbar>
      </IonFooter>

      {/* Goal definition popup */}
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

// ---------- Wrapper: grabs the puzzle that Home passed in ----------
const Game: React.FC = () => {
  const location = useLocation();
  const puzzle = (location.state as { puzzle?: Puzzle } | null)?.puzzle;

  // If someone opens /game directly (or refreshes), there's no puzzle, so go home
  if (!puzzle) {
    return <Navigate to="/home" replace />;
  }
  return <GameBoard key={puzzle.start + puzzle.goal} puzzle={puzzle} />;
};

export default Game;