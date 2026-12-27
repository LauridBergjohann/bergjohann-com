import {
	accessSync,
	existsSync,
	lstatSync,
	realpathSync,
	renameSync,
	symlinkSync,
	unlinkSync
} from 'node:fs';
import { resolve } from 'node:path';

const mode = process.argv[2];
if (!['local', 'published'].includes(mode)) throw new Error('Choose local or published.');

// Only touch our two installed packages. Keep npm's exact copies beside them
// so switching back works offline and never needs to rewrite the lockfile.
const packages = ['core', 'sveltekit'].map((name) => {
	const target = resolve('../spatial-elements/packages', name);
	const installed = 'node_modules/@spatial-elements/' + name;
	const backup = 'node_modules/.spatial-published-' + name;
	const linked = lstatSync(installed).isSymbolicLink();
	if (linked !== existsSync(backup) || (linked && realpathSync(installed) !== realpathSync(target)))
		throw new Error('Unexpected install at ' + installed + '. Check the link before switching.');
	if (mode === 'local') {
		for (const entry of ['index.js', 'index.d.ts']) accessSync(target + '/dist/' + entry);
	}
	return { installed, backup, target, linked };
});

function switchPackage({ installed, backup, target }, local) {
	if (local) {
		renameSync(installed, backup);
		try {
			symlinkSync(target, installed, 'junction');
		} catch (error) {
			renameSync(backup, installed);
			throw error;
		}
	} else {
		unlinkSync(installed);
		renameSync(backup, installed);
	}
}
const changed = [];
try {
	for (const pkg of packages) {
		if (pkg.linked === (mode === 'local')) continue;
		switchPackage(pkg, !pkg.linked);
		changed.push(pkg);
	}
} catch (error) {
	for (const pkg of changed.reverse()) switchPackage(pkg, pkg.linked);
	throw error;
}
for (const { installed } of packages) console.log(realpathSync(installed));
console.log('Restart Vite after switching package sources.');
