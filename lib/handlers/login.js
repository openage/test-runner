const logger = require('../helpers/logger')
const context = require('../services/context')
const application = require('../services/application')
const auth = require('../services/auth')

/**
 * Processes the login operation by initializing the application and authentication context.
 *
 * @param {Object} options - The options for the login process.
 */
exports.process = async (options) => {
    logger.verbose('handlers/login', 'process')
    context.clear()
    await application.init()
    await auth.init()
}
