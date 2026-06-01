import 'webext-base-css';
import './options.css';
import optionsStorage from './options-storage.js';

const form = document.querySelector('#options-form');
const checkbox = document.querySelector('input[name="enabled"]');

async function init() {
	// Load saved state into form
	await optionsStorage.syncForm('#options-form');
}

// Save immediately when toggled (optional but typical UX)
checkbox.addEventListener('change', async () => {
	await optionsStorage.set({ enabled: checkbox.checked });
});

init();
