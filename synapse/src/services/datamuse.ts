const BASE_URL = 'https://api.datamuse.com';
const MIN_OPTIONS = 5; // if fewer synonyms than this add looser matches

// Remember results so tapping back to a word doesnt rerequest it
const cache = new Map<string, string[]>();

function sendRequest(endpoint: string): Promise<any> {
  return fetch(BASE_URL + endpoint).then((response) => {
    // check the status code ourselves
    if (!response.ok) {
      throw new Error('Datamuse request failed with status ' + response.status);
    }
    return response.json();
  });
}

// 'rel_syn' are strict synonyms or 'ml' are means like
function fetchWords(param: 'rel_syn' | 'ml', word: string, max: number): Promise<string[]> {
  const endpoint = '/words?' + param + '=' + encodeURIComponent(word) + '&max=' + max;
  return sendRequest(endpoint).then((data: any[]) => data.map((item) => item.word));
}

// The words shown as tappable options for a given word
export function getNextWords(word: string): Promise<string[]> {
  const key = word.toLowerCase();
  const cached = cache.get(key);
  if (cached) {
    return Promise.resolve(cached);
  }

  return fetchWords('rel_syn', key, 30)
    .then((synonyms) => {
      if (synonyms.length >= MIN_OPTIONS) {
        return synonyms;
      }
      // Few synonyms: pad with looser matches so the player isn't stuck
      return fetchWords('ml', key, 20).then((similar) =>
        synonyms.concat(similar.filter((w) => !synonyms.includes(w)))
      );
    })
    .then((words) => {
      const cleaned = words.filter((w) => w !== key && !w.includes(' '));
      cache.set(key, cleaned);
      return cleaned;
    });
}

// region: used for puzzle generation
const adjectiveCache = new Map<string, string[]>();

//  common adjectives that start with the letter
export function getAdjectivesStartingWith(letter: string): Promise<string[]> {
  const cached = adjectiveCache.get(letter);
  if (cached) {
    return Promise.resolve(cached);
  }
  // uses Datamuse format to properly search words
  const endpoint = '/words?sp=' + letter + '*&md=p&max=1000';
  return sendRequest(endpoint).then((data: any[]) => {
    const words = data
      .filter((item) => item.tags && item.tags[0] === 'adj') // adjectives only
      .map((item) => item.word)
      .filter((w) => /^[a-z]{3,}$/.test(w)); // get rid of plain words
    adjectiveCache.set(letter, words);
    return words;
  });
}

// region: used for definition look up
const definitionCache = new Map<string, string[]>();

// returns a list of definitions for a word
export function getDefinitions(word: string): Promise<string[]> {
  const key = word.toLowerCase();
  const cached = definitionCache.get(key);
  if (cached) {
    return Promise.resolve(cached);
  }

  // md=d asks for def
  const endpoint = '/words?sp=' + encodeURIComponent(key) + '&md=d&max=1';
  return sendRequest(endpoint).then((data: any[]) => {
    if (data.length === 0 || data[0].word !== key || !data[0].defs) {
      definitionCache.set(key, []);
      return [];
    }

    const definitions = data[0].defs.map((def: string) => {
      // each entry is formatted like "adj<TAB>definition text"
      const parts = def.split('\t');
      if (parts.length < 2) { // that means no part of speech
        return def;
      }
      return '(' + parts[0] + ') ' + parts[1];
    });

    definitionCache.set(key, definitions);
    return definitions;
  });
}