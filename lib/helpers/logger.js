const vscode = require('vscode')

// Define the channel name
const CHANNEL_NAME = 'OA Test Runner'

let logChannel = null

function initLogger() {

    logChannel = vscode.window.createOutputChannel(CHANNEL_NAME, {
        log: true
    })

    return logChannel
}

function getLogger() {
    return logChannel || initLogger()
}

// const formatError = (error) => {
//     // Extract first line of stack trace for file/line info
//     const stackLines = error.stack ? error.stack.split('\n') : []
//     const locationMatch = stackLines[1]?.match(/\((.*)\)/) || stackLines[1]?.match(/at (.*)/)
//     const location = locationMatch ? locationMatch[1] : 'N/A'

//     return [
//         `🚨 Error: ${error.name || 'Error'}`,
//         `Message : ${error.message || 'No message provided'}`,
//         `File    : ${location}`,
//         `Stack   :`,
//         ...stackLines.slice(1).map(line => '  ' + line.trim())
//     ].join('\n')
// }

exports.fatal = (message, ...args) => {
    // getLogger().error(message, args)
}

exports.error = (message, ...args) => {
    // getLogger().error(message, args)
}
exports.warn = (message, ...args) => {
    // getLogger().warn(message, args)
}
exports.info = (message, ...args) => {
    // getLogger().info(message, args)
}
exports.debug = (message, ...args) => {
    // getLogger().debug(message, args)
}
exports.verbose = (message, ...args) => {
    // getLogger().trace(message, args)
}
