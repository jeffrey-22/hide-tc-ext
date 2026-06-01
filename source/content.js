import optionsStorage from './options-storage.js';

console.log('💈 CF verdict cleaner loaded');

const VERDICT_MAP = {
	'Wrong answer': 'Wrong Answer',
	'Time limit exceeded': 'Time Limit Exceeded',
	'Memory limit exceeded': 'Memory Limit Exceeded',
	'Runtime error': 'Runtime Error',
	'Idleness limit exceeded': 'Idleness Limit Exceeded',
};

function normalizeVerdictText(text) {
	for (const key of Object.keys(VERDICT_MAP)) {
		if (text.toLowerCase().startsWith(key.toLowerCase())) {
			return VERDICT_MAP[key];
		}
	}
	return null;
}

function normalizeRunningText(text) {
	if (text.toLowerCase().startsWith('running on test')) {
		return 'Running';
	}
	return null;
}

function cleanVerdicts(root = document) {
	const elements = root.querySelectorAll(
		'span.verdict-rejected, span.verdict-waiting'
	);

	for (const el of elements) {
		if (el.dataset.cfCleaned === '1') continue;

		const fullText = el.textContent.trim();

		// -----------------------------
		// Rejected verdicts
		// -----------------------------
		if (el.classList.contains('verdict-rejected')) {
			if (!fullText.includes('on test')) continue;

			const normalized = normalizeVerdictText(fullText);
			if (!normalized) continue;

			el.textContent = normalized;
			el.dataset.cfCleaned = '1';
			continue;
		}

		// -----------------------------
		// Running verdicts
		// -----------------------------
		if (el.classList.contains('verdict-waiting')) {
			if (!fullText.toLowerCase().includes('running on test')) continue;

			const normalized = normalizeRunningText(fullText);
			if (!normalized) continue;

			el.textContent = normalized;
			el.dataset.cfCleaned = '1';
		}
	}
}

async function init() {
	const options = await optionsStorage.getAll();

	if (!options.enabled) {
		console.log('❌ CF extension disabled');
		return;
	}

	console.log('✅ CF extension enabled');

	// Initial scan
	cleanVerdicts();

	// Watch DOM changes
	const observer = new MutationObserver((mutations) => {
		for (const m of mutations) {
			for (const node of m.addedNodes) {
				if (node.nodeType === 1) {
					cleanVerdicts(node);
				}
			}
		}
	});

	observer.observe(document.body, {
		childList: true,
		subtree: true,
	});
}

init();
