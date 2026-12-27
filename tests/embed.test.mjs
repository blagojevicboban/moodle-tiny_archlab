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
 * Tests of the embed markup.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {buildEmbedHtml, readSettings, escapeHtml} from '../amd/src/embed-lazy.js';

const unescape = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const attribute = (html, name) => {
    const match = html.match(new RegExp(`${name}="([^"]*)"`));
    return match ? unescape(match[1]) : null;
};

test('without a title the embed names the preset', () => {
    const {html} = buildEmbedHtml({preset: 'build-office', title: '  '}, 'x < y');
    assert.equal(attribute(html, 'data-preset'), 'build-office');
    assert.equal(attribute(html, 'data-config'), null);
    assert.ok(html.includes('<p>x &lt; y</p>'));
});

test('with a title the embed carries the scenario and can be edited again', () => {
    const title = '"Our" <computer> & co';
    const {html} = buildEmbedHtml({preset: 'build-office', title}, '');
    assert.ok(!html.includes('<computer>'));
    assert.deepEqual(readSettings(null, attribute(html, 'data-config')), {preset: 'build-office', title});
});

test('what the dialog cannot edit', () => {
    assert.equal(buildEmbedHtml({preset: 'nothing', title: ''}, '').ok, false);
    assert.equal(buildEmbedHtml({preset: 'build-office', title: 'a'.repeat(201)}, '').ok, false);
    assert.equal(readSettings('nothing', null), null);
    assert.equal(readSettings(null, '{'), null);
    const changed = JSON.parse(attribute(buildEmbedHtml({preset: 'build-office', title: 't'}, '').html, 'data-config'));
    changed.spec.budgetMinor = 1;
    assert.equal(readSettings(null, JSON.stringify(changed)), null);
    assert.deepEqual(readSettings('build-office', null), {preset: 'build-office', title: ''});
});

test('escaping', () => {
    assert.equal(escapeHtml('<a href="x">\'&'), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;');
});
