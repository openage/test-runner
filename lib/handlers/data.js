const input = require('../helpers/input')
const logger = require('../helpers/logger')
const data = require('../helpers/data')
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
 * sets or gets the data.
 *
 * @param {Object} options - The options for the push process.
 */
exports.process = async (options) => {
    //logger.verbose('handlers/data', 'process');
    const params = options?._ || []

    const paramCount = params.length

    let store
    let key
    let value

    // support for commands like
    // oa data test/input:user.email            // gets the value for key user.email from the input file in the test folder
    // oa data test/input                       // gets all the values in input file
    if (paramCount > 1) {

        const parts = input.parse(params[1]).split(':')
        store = data(`$${parts[0]}`)
        key = parts[1]
    }
    // oa data test/input:user.email email@example.com   // sets the value
    if (paramCount > 2) {
        value = parseValue(params[2])
    }

    if (value !== undefined) {
        store.set(key, value, { encrypt: options.encrypt || options.e })
    } else {
        value = store.get(key, { decrypt: false })
    }

    alert.data(key, value)
}
