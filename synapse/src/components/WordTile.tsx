import { useRef, useState } from 'react';
import { IonButton } from '@ionic/react';
import { getDefinitions } from '../services/datamuse';
import './WordTile.css';

interface WordTileProps {
  word: string;
  isGoal: boolean;
  onPick: (word: string) => void;
}

const WordTile: React.FC<WordTileProps> = ({ word, isGoal, onPick }) => {
  const [showDef, setShowDef] = useState<boolean>(false);
  const [definition, setDefinition] = useState<string>('');
  const holdTimer = useRef<number | null>(null);   
  const wasLongPress = useRef<boolean>(false);

  // show the popup
  function openPopup() {
    setShowDef(true);
    if (definition === '') {
      setDefinition('Loading...');
      getDefinitions(word)
        .then((defs) => setDefinition(defs.length > 0 ? defs[0] : 'No definition available.'))
        .catch(() => setDefinition('No definition available.'));
    }
  }

  function stopHold() {
    if (holdTimer.current !== null) {
      window.clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
  }

  // Mouse: hover shows the popup
  function handlePointerEnter(e: React.PointerEvent) {
    if (e.pointerType === 'mouse') openPopup();
  }

  function handlePointerLeave(e: React.PointerEvent) {
    if (e.pointerType === 'mouse') setShowDef(false);
  }

  // holding for half a second shows the popup
  function handlePointerDown(e: React.PointerEvent) {
    wasLongPress.current = false;
    if (e.pointerType === 'mouse') return;
    holdTimer.current = window.setTimeout(() => {
      wasLongPress.current = true;
      openPopup();
    }, 500);
  }

  // hide the popup
  function handlePointerEnd(e: React.PointerEvent) {
    if (e.pointerType === 'mouse') return;
    stopHold();
    setShowDef(false);
  }

  function handleClick() {
    // don't pick the word
    if (wasLongPress.current) {
      wasLongPress.current = false;
      return;
    }
    setShowDef(false);
    onPick(word);
  }

  return (
    <span
      className="word-tile"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onContextMenu={(e) => e.preventDefault()}
    >
      <IonButton
        color={isGoal ? 'success' : 'primary'}
        fill={isGoal ? 'solid' : 'outline'}
        onClick={handleClick}
      >
        {word}
      </IonButton>
      {showDef && <div className="word-tile-popup">{definition}</div>}
    </span>
  );
};

export default WordTile;