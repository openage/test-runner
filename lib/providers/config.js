const vscode = require('vscode')
const config = vscode.workspace.getConfiguration('oa-test-runner')

module.exports = () => {
    return {
        get: (/** @type {string} */ key) => {
            return config.get(key)
        },
        set: (/** @type {string} */ key, /** @type {any} */ value) => {
            config.update(key, value)
        }
    }
}