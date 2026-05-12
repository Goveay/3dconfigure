/* __V3D_TEMPLATE__ - template-based file; if you delete this line to prevent this file from being updated, it can be restored using Puzzles → Export to JavaScript */

'use strict';

window.addEventListener('load', e => {
    const params = v3d.AppUtils.getPageParams();
    createApp({
        containerId: 'canvas-container',
        fsButtonId: null,
        sceneURL: params.load || 'wheelchair.glb',
        logicURL: params.logic || '',
    });
});

// Placeholder — all logic is in tayamed_configurator.js
function runCode(app, puzzles) {
    // Additional Verge3D logic can go here
}