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
 * Pure builder and reader of the embed markup of tiny_archlab, tested in Node.
 *
 * @module     tiny_archlab/embed-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {parseConfig, validate} from 'filter_archlab/schema-lazy';
import {presetById} from 'filter_archlab/presets-lazy';

/**
 * Escape a string for an HTML attribute value or text node.
 *
 * @param {string} value
 * @returns {string}
 */
export const escapeHtml = (value) => String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Build the embed of a ready exercise. Without a title it refers to the preset, with a title it carries the scenario.
 *
 * @param {{preset: string, title: string}} settings
 * @param {string} placeholderText text shown when the filter is off
 * @returns {{ok: boolean, html?: string}}
 */
export const buildEmbedHtml = (settings, placeholderText) => {
    const config = presetById(settings.preset);
    if (!config) {
        return {ok: false};
    }
    const title = (settings.title || '').trim();
    let attribute = `data-preset="${escapeHtml(config.preset)}"`;
    if (title) {
        config.meta = {...config.meta, title};
        if (!validate(config).ok) {
            return {ok: false};
        }
        attribute = `data-config="${escapeHtml(JSON.stringify(config))}"`;
    }
    return {ok: true, html: `<div class="archlab-embed" data-archlab="1" ${attribute}><p>${escapeHtml(placeholderText)}</p></div>`};
};

/**
 * The settings of an existing embed, or null for a scenario the dialog cannot edit without losing it.
 *
 * @param {string|null} preset value of data-preset
 * @param {string|null} raw value of data-config
 * @returns {{preset: string, title: string}|null}
 */
export const readSettings = (preset, raw) => {
    if (raw === null) {
        return presetById(preset) ? {preset, title: ''} : null;
    }
    const {config} = parseConfig(raw);
    const base = config && presetById(config.preset);
    if (!base) {
        return null;
    }
    // Only the title may differ from the preset.
    const {title = '', ...meta} = config.meta || {};
    const same = JSON.stringify({...config, meta}) === JSON.stringify({...base, meta: base.meta || {}});
    return same ? {preset: config.preset, title} : null;
};
