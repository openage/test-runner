#!/usr/bin/env node
// process.env.NODE_NO_WARNINGS = 1
const path = require('path')
process.env.NODE_CONFIG_DIR = path.join(__dirname, './config')
process.env.OA_CWD = process.env.OA_CWD || process.cwd()

// const getArg = (name) => {
//     const prefix = `--${name}=`
//     const arg = process.argv.find(a => a.startsWith(prefix))
//     return arg ? arg.replace(prefix, '') : null
// }
// const env = getArg('env')
// if (env && !process.env.NODE_ENV) {
//     process.env.NODE_ENV = env
// }


const login = require('./handlers/login')
const logout = require('./handlers/logout')
const pull = require('./handlers/pull')
const push = require('./handlers/push')
const quit = require('./handlers/quit')
const run = require('./handlers/run')
const script = require('./handlers/script')
const config = require('./handlers/config')
const data = require('./handlers/data')
const test = require('./handlers/test')


module.exports = {
    handlers: {
        login,
        logout,
        pull,
        push,
        quit,
        run,
        script,
        config,
        data,
        test
    }
}
// require('./initialize/transformers')
// require('./initialize/providers')

// const command = require('./services/command')
// const constant = require('./services/constant')
// const settings = require('./services/settings').init()
// const context = require('./services/context')
// const application = require('./services/application')
// const alert = require('./services/alert')
// const auth = require('./services/auth')
// const input = require('./helpers/input')
// const logger = require('./helpers/logger')

// const logLevel = settings.getOrSet('logger.level', 'fatal')
// logger.level(logLevel)

// /**
//  * Main application loop that handles command execution
//  * Prompts for user input in interactive mode or runs default action
//  * Continues running until application is terminated
//  */
// const _run = async () => {
//     let cmd
//     // If in interactive mode, prompt user for command
//     if (context.interactive()) {
//         cmd = await input.get('cmd')
//     } else {
//         // Otherwise use default 'run' action
//         cmd = constant.actions.get('run')
//     }
//     // Execute the command and continue the loop
//     await runCmd(cmd)
//     await _run()
// }

// const runCmd = async (cmd, params) => {
//     logger.debug('Running', cmd.title)
//     try {
//         let result = await require(`./handlers/${cmd.handler}`).process(params || {})
//         alert.success(cmd.title, result || 'Done')
//     } catch (e) {
//         context.interactive(true)
//         logger.error(e)
//         alert.error(cmd.title, 'Something went wrong')
//     }
// }

// const boot = async () => {
//     logger.debug('Booting', 'Getting Config')
//     await application.init()
//     logger.debug('Booting', 'Logging in')
//     await auth.init()
//     let cmd = command.get()
//     if (cmd) {
//         let action = constant.actions.get(cmd)
//         if (action) {
//             logger.debug('Running', action.code)
//             try {
//                 await command.run()
//             } catch (e) {
//                 logger.error(e)
//                 alert.error('CMD_RUN_UNKNOWN_ERROR')
//                 console.log(logger.logFile())
//             }
//         } else {
//             await runCmd(constant.actions.get('script'), cmd)
//         }
//     } else {
//         context.interactive(false)
//         await _run()
//     }
// }

// exports.handers = {

// }

// // auto-boot only if run directly from CLI
// if (require.main === module) {
//     boot()
// }
