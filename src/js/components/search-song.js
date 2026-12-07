import { getElements } from '../core/dom.js';
import { renderDropdown, clearDropdown } from './dropdown.js'
import { verifyUserGuess } from './user-guesses.js'
import { songsList } from '../core/songs-list.js';

let searchBar, dropdown, clearSearchButton;

// track which songs have been guessed using uuid
export const songsGuessed = new Set();

// looks in song list for songs
function songSearch(input) {
    // split input into array of words
    const separatedInputArray = input.trim().replaceAll(/[-,]+/g, " ").split(/\s+/);

    // add matching songs to array
    const matchingSongs = [];
    for (const songInfo of songsList) {
        let matching = true;
        // check that songInfo has every word in the input
        for (const word of separatedInputArray) {
            // some part of the songInfo must have the word for it to stay matching
            matching = songInfo.title.toLowerCase().includes(word)
                || songInfo.composer.toLowerCase().includes(word)
                || songInfo.keywords.some((keyword) => keyword.toLowerCase().includes(word));

            if (!matching) break;
        }
        // add song display name
        if (matching) {
            matchingSongs.push(songInfo);
        }
        if (matchingSongs.length == 10) break;
    }
    
    return matchingSongs;
}

// calls search and dropdown functions
function executeSearch(event) {
    const text = event.target.value;
    // cancel function if search bar is empty and clear dropdown if it is
    if (!text.trim()) {
        clearDropdown()
        return;
    }
    
    // run search and render dropdown with items    
    renderDropdown(songSearch(text));
}

// function that calls everything needed when sending a guess
export async function sendGuess(topChild) {
    // clear search bar and dropdown
    searchBar.value = "";
    clearSearchButton.style.display = "none";
    clearDropdown();
    // add song to songsGuessed
    songsGuessed.add(topChild.getAttribute("id"));
    // send guess for checking
    await verifyUserGuess(topChild);
}

export function initSearchSong() {
    ({ searchBar, dropdown, clearSearchButton } = getElements());

    // call search when user inputs
    searchBar.addEventListener("input", executeSearch);
    
    // track enter key for song submission
    // if dropdown is open, autofill top song to search bar
    searchBar.addEventListener("keydown", async function(event) {
        if (event.key === "Enter") {
            // cancel function if bar is empty or input is repeating
            if (searchBar.value === "" || event.repeat) {return;}

            // if dropdown has songs
            if (dropdown.hasChildNodes()) {
                // get song at top of the list
                const topChild = dropdown.firstChild;
                
                // if search bar is filled correctly and dropdown closed, send guess
                if (dropdown.children.length === 1 && dropdown.style.display === "none") {
                    await sendGuess(topChild);
                } else if (dropdown.style.display != "none") { // if dropdown still open
                    // autofill search bar
                    searchBar.value = dropdown.firstChild.textContent;
                    // build songData object
                    const songData = [{ "id": topChild.getAttribute("id") }];
                    // rerender dropdown and hide
                    renderDropdown(songData);
                    dropdown.style.display = "none";
                }
            }
        }
    });

    // listener for clearing search bar button
    clearSearchButton.addEventListener("click", () => {
        searchBar.value = "";
        clearSearchButton.style.display = "none";
        clearDropdown();
    });
    // listener for making search bar button appear and disappear
    searchBar.addEventListener("input", () => {
        if (searchBar.value != "") {
            clearSearchButton.style.display = "inline";
        } else {
            clearSearchButton.style.display = "none";
        }
    });
}
