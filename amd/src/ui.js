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
 * The ArchLab dialog in TinyMCE: choose a ready exercise, set a title, see it, insert or change it.
 *
 * @module     tiny_archlab/ui
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import ModalSaveCancel from 'core/modal_save_cancel';
import ModalEvents from 'core/modal_events';
import Templates from 'core/templates';
import Notification from 'core/notification';
import {getString, getStrings} from 'core/str';
import {init as renderEmbeds} from 'filter_archlab/viewer';
import {PRESETS, presetStringKey} from 'filter_archlab/presets';
import {component} from './common';
import {buildEmbedHtml, readSettings} from './embed';

const KEYS = ['dialogtitle', 'insert', 'update', 'placeholder', 'error_invalid', 'previewfailed'];

/**
 * Open the dialog.
 *
 * @param {Object} editor TinyMCE editor
 * @param {Element|null} existingNode the exercise being edited
 * @returns {Promise<void>}
 */
const openDialog = async(editor, existingNode) => {
    const values = await getStrings(KEYS.map((key) => ({key, component})));
    const strings = {};
    KEYS.forEach((key, i) => {
        strings[key] = values[i];
    });
    const existing = existingNode
        ? readSettings(existingNode.getAttribute('data-preset'), existingNode.getAttribute('data-config')) : null;
    if (existingNode && !existing) {
        Notification.alert(strings.dialogtitle, await getString('error_invalid', component));
        return;
    }
    const names = await getStrings(PRESETS.map((p) => ({key: presetStringKey(p.preset), component: 'filter_archlab'})));
    const body = await Templates.render('tiny_archlab/dialog', {
        presets: PRESETS.map((p, i) => ({id: p.preset, name: names[i], selected: !!existing && p.preset === existing.preset})),
        title: existing ? existing.title : '',
    });
    const modal = await ModalSaveCancel.create({title: strings.dialogtitle, body, large: true, removeOnClose: true});
    modal.setSaveButtonText(existing ? strings.update : strings.insert);
    const root = modal.getBody()[0];
    const error = root.querySelector('[data-region="error"]');
    const showError = (text) => {
        error.textContent = text;
        error.classList.remove('d-none');
    };
    const read = () => ({
        preset: root.querySelector('[data-setting="preset"]').value,
        title: root.querySelector('[data-setting="title"]').value,
    });

    // The exercise as students will see it.
    const preview = () => {
        const host = root.querySelector('[data-region="preview"]');
        host.textContent = '';
        error.classList.add('d-none');
        const embed = buildEmbedHtml(read(), '');
        if (!embed.ok) {
            showError(strings.previewfailed);
            return;
        }
        host.innerHTML = embed.html;
        renderEmbeds();
    };

    root.addEventListener('change', (e) => {
        if (e.target.matches('[data-setting]')) {
            preview();
        }
    });
    modal.getRoot().on(ModalEvents.shown, preview);
    modal.getRoot().on(ModalEvents.save, (e) => {
        const embed = buildEmbedHtml(read(), strings.placeholder);
        if (!embed.ok) {
            e.preventDefault();
            showError(strings.error_invalid);
            return;
        }
        if (existingNode) {
            editor.dom.setOuterHTML(existingNode, embed.html);
        } else {
            editor.insertContent(`${embed.html}<p></p>`);
        }
        editor.nodeChanged();
    });
    modal.show();
};

/**
 * Open the dialog and report errors.
 *
 * @param {Object} editor
 * @param {Element|null} [existingNode]
 */
export const open = (editor, existingNode = null) => {
    openDialog(editor, existingNode).catch(Notification.exception);
};
