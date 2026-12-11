// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Lets Node resolve the imports of amd/src: extension-less relative ones and 'filter_archlab/x', taken from the
 * filter next to this plugin or from the directory in FILTER_ARCHLAB.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import * as nodeModule from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL, fileURLToPath} from 'node:url';
import {resolveSync} from './loader-hooks.mjs';

const filter = resolve(process.env.FILTER_ARCHLAB || fileURLToPath(new URL('../../moodle-filter_archlab', import.meta.url)));

nodeModule.registerHooks({
    resolve: (specifier, context, nextResolve) => {
        if (specifier.startsWith('filter_archlab/')) {
            const file = `${filter}/amd/src/${specifier.slice('filter_archlab/'.length)}.js`;
            return nextResolve(pathToFileURL(file).href, context);
        }
        return resolveSync(specifier, context, nextResolve);
    },
});
