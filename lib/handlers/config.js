const input = require('../helpers/input')
const logger = require('../helpers/logger')
const settings = require('../helpers/data').settings
const alert = require('../helpers/notifications')

const parseValue = (value) => {
    if (typeof value !== 'string') return value

    const trimmed = value.trim()

    // Boolean
    if (trimmed.toLowerCase() === 'true') return true
    if (trimmed.toLowerCase() === 'false') return false

    // Number (integer or float)
    // @ts-ignore
    if (!isNaN(trimmed) && trimmed !== '') {
        return Number(trimmed)
    }

    // Return original string
    return trimmed
}

/**
 * sets or gets the local config.
 *
 * @param {Object} options - The options for the push process.
 */
exports.process = async (options) => {
    //logger.verbose('handlers/config', 'process');
    const params = options?._ || []

    const paramCount = params.length

    let key
    let value

    // support for commands like
    // oa config logger.level           // gets the value

    if (paramCount > 1) {
        key = input.parse(params[1])
    }
    // oa config logger.level "fatal"   // sets the value
    if (paramCount > 2) {
        value = parseValue(params[2])
    }

    if (value !== undefined) {
        settings.set(key, value, { encrypt: options.encrypt || options.e })
    } else {
        value = settings.get(key, { decrypt: false })
    }

    alert.data(key, value)
}
