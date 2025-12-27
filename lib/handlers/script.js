const input = require('../helpers/input')
const file = require('../helpers/file')
const notifications = require('../helpers/notifications')
const logger = require('../helpers/logger')
const constants = require('../constants')

/**
 * Processes the script operation by managing file input and execution.
 *
 * @param {Object} options - The options for the script process.
 */
exports.process = async (options) => {
    logger.verbose('handlers/script', 'process')

    if (typeof options === 'string') {
        // oa bulk
        // oa bulk.json
        options = {
            file: options
        }
    } else {
        const params = options?._ || []
        const paramCount = params.length

        // Check if local option is provided and set it if necessary
        if (paramCount > 1) {
            const param1 = input.parse(options._[1])

            // commands suppported
            if (typeof param1 === 'string') {
                // oa script scripts/bulk.json
                // oa script bulk.json
                options.file = param1
            }
        }
    }

    if (typeof options.file === 'string') {
        let scriptFile = options.file
        if (!scriptFile.toLowerCase().endsWith('.json')) {
            scriptFile = `${scriptFile}.json`
        }

        if (!file.exists(scriptFile)) {
            scriptFile = `$scripts/${scriptFile}`
        }

        if (file.exists(scriptFile)) {
            options = {
                file: scriptFile
            }
        }
    } else {
        options.file = await input.get('file', options)
    }

    let commands = await file.read(options.file)

    if (commands.items) {
        commands = commands.items
    }

    if (!Array.isArray(commands)) {
        commands = [commands]
    }

    // Filter out disabled commands
    commands = commands.filter(c => !c.disabled)

    let count = 0
    let progress = notifications.progress('Processing Commands', commands.length)

    // Process each command
    for (let command of commands) {
        progress.complete = ++count
        progress.message = `Command: ${command.name || command.code}`
        const action = constants.actions.get(command.type)
        if (!action) {
            return notifications.error(new Error('ACTION_NF', { cause: { action: command.type } }))
        }
        // Load the corresponding handler dynamically
        let handler
        try {
            handler = require(`../handlers/${action.handler}`)
        } catch (err) {
            return notifications.error(new Error('HANDLER_NF', { cause: { handler: action.handler } }))
        }

        await handler.process({ ...command.config, ...options })
        progress.update(++count, `Complete: ${command.name || command.code}`)
    }

    progress.end(`Processed '${commands.length} command(s)`)
}
