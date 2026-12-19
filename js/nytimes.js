// Movie Reviews API demo.
//
// SECURITY: never hard-code a real API key in this file. Copy
// js/config.example.js to js/config.js (gitignored) and put your own
// NYTimes developer key there, or enter it when prompted. The key is
// kept only in sessionStorage for this browser tab.

const searchTerm = document.querySelector('.search');
const searchForm = document.querySelector('form');
const section = document.querySelector('section');

searchForm.addEventListener('submit', fetchResults);

function getApiKey() {
  if (window.NYT_API_KEY && window.NYT_API_KEY !== 'YOUR_NYTIMES_API_KEY') {
    return window.NYT_API_KEY;
  }
  let key = sessionStorage.getItem('nytApiKey');
  if (!key) {
    key = window.prompt('Enter your NYTimes developer API key (kept only for this tab):') || '';
    if (key) sessionStorage.setItem('nytApiKey', key);
  }
  return key;
}

function buildUrl(term, key) {
  const clean = term.trim().toLowerCase();
  if (clean === 'all' || clean === 'picks') {
    return `https://api.nytimes.com/svc/movies/v2/reviews/${clean}.json?api-key=${encodeURIComponent(key)}`;
  }
  return `https://api.nytimes.com/svc/movies/v2/reviews/search.json?query=${encodeURIComponent(term.trim())}&api-key=${encodeURIComponent(key)}`;
}

async function fetchResults(event) {
  event.preventDefault();
  const term = searchTerm.value.trim();
  if (!term) {
    showMessage('Please enter a search term, or use "all" / "picks".');
    return;
  }
  const key = getApiKey();
  if (!key) {
    showMessage('An NYTimes API key is required. See README.md for how to add your own.');
    return;
  }
  showMessage('Loading reviews…');
  try {
    const response = await fetch(buildUrl(term, key));
    if (!response.ok) {
      throw new Error(`NYTimes API returned ${response.status}. Check that your API key is valid.`);
    }
    const json = await response.json();
    displayResults(json);
  } catch (error) {
    showMessage(`Could not load reviews: ${error.message}`);
  }
}

function showMessage(text) {
  section.replaceChildren();
  const para = document.createElement('p');
  para.textContent = text;
  section.appendChild(para);
}

function displayResults(json) {
  section.replaceChildren();
  const movies = Array.isArray(json.results) ? json.results : [];
  if (movies.length === 0) {
    showMessage('No results returned.');
    return;
  }
  for (const current of movies) {
    const article = document.createElement('article');
    const heading = document.createElement('h2');
    const link = document.createElement('a');
    const para = document.createElement('p');

    if (current.link && current.link.url) {
      link.href = current.link.url;
      link.textContent = current.link.suggested_link_text || current.display_title || 'Read the review';
    } else {
      link.textContent = current.display_title || 'Untitled review';
    }
    heading.appendChild(link);
    article.appendChild(heading);

    if (current.multimedia && current.multimedia.src) {
      const img = document.createElement('img');
      img.src = current.multimedia.src;
      img.alt = current.display_title ? `Still from ${current.display_title}` : '';
      article.appendChild(img);
    }

    para.textContent = current.summary_short || '';
    article.appendChild(para);
    section.appendChild(article);
  }
}
