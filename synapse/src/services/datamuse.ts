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
      const cleaned = words.filter((w) => w !== key);
      cache.set(key, cleaned);
      return cleaned;
    });
}