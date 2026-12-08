import { getNode, getNodes, cloneTemplate, forEach, on } from './utils/dom.js';
import { loadJson, loadJsonUrls } from './utils/fetch.js';

let theme = localStorage.getItem('theme') ?? 'light';
document.body.dataset.theme = theme;

// Theme switch
on('#theme-toggle', 'click', () => {
    const currentTheme = localStorage.getItem('theme') ?? 'light';
    let nextTheme;

    if (currentTheme === 'light') {
        nextTheme = 'dark';
    } else {
        nextTheme = 'light';
    }
    document.body.dataset.theme = nextTheme;
    localStorage.setItem('theme', nextTheme);
})

const FILMS_API_URL = "https://swapi.dev/api/films/";

const MOVIES_DIV = getNode('#movies');

getNode("#fetch-loader").removeAttribute('hidden');
const data = await loadJson(FILMS_API_URL);
const results = data.results;
results.sort((a, b) => a.episode_id - b.episode_id);

// Display data
for (const result of results) {
    let article = cloneTemplate('#movie-template');

    article.setAttribute('data-movie-id', result.episode_id);
    getNode('.movie-episode', article).innerText = result.episode_id;
    getNode('.movie-name', article).innerText = result.title;

    const urls = JSON.stringify(result.planets);
    getNode('.btn-planets', article).setAttribute('data-planet-urls', urls);

    MOVIES_DIV.append(article);
}
getNode("#fetch-loader").setAttribute('hidden', true);

// Click on planètes
on('.btn-planets', 'click', async (btn) => {
    btn.disabled = true;
    getNode("#fetch-loader").removeAttribute('hidden');

    const movie = btn.closest('.movie');
    const planetsList = getNode('ul.planets', movie);

    try {
        if (planetsList.children.length === 0) {
            let planets = await loadJsonUrls(JSON.parse(btn.getAttribute('data-planet-urls')));
            planets.sort((a, b) => a.name.localeCompare(b.name));

            for (const planet of planets) {
                let planetItem = cloneTemplate('#planet-template');

                getNode('.planet-climate', planetItem).innerText = planet.climate;
                getNode('.planet-name', planetItem).innerText = planet.name;
                getNode('.planet-diameter', planetItem).innerText = planet.diameter;

                planetsList.append(planetItem);
            }
        } else {
            planetsList.hidden = !planetsList.hidden;
        }
    } finally {
        btn.disabled = false;
        getNode("#fetch-loader").setAttribute('hidden', true);
    }
})