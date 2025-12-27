const provider = require('../providers/notification')

const format = (data) => {

    let key, value
    if (data?.key) {
        key = data.key
        value = data.value
    } else {
        value = data
    }

    // if (file.isPath(value)) {
    //     return chalk.blue(value)
    // }

    if (value === undefined) {
        value = '[NULL]'
    } else if (value === null) {
        value = '[Not Set]'
    } else if (value === '******') {
        value = '[REDACTED]'
    } else if (Array.isArray(value)) {
        value = `[Array(${value.length})]`
    } else {
        const type = typeof value
        switch (type) {
            case 'string':
                value = `"${value}"`
                break

            case 'boolean':
                value ? 'true' : 'false'
                break

            case 'object':
                value = '[Object]'
                break

            case 'function':
                value = '[Function]'
                break

            case 'undefined':
                value = '[Not Set]'
                break

            case 'number':
            default:
                break
        }
    }

    if (key) {
        return `${key}: ${value}`
    } else {
        return `${value}`
    }
}

// const _timestamp = () => {
//     const now = new Date()
//     const year = now.getFullYear()
//     const month = String(now.getMonth() + 1).padStart(2, '0')
//     const day = String(now.getDate()).padStart(2, '0')
//     return `${year}-${month}-${day}`
// }

const flattenObject = (obj, parentKey = '', result = {}) => {
    for (const [key, value] of Object.entries(obj)) {
        const newKey = parentKey ? `${parentKey}.${key}` : key

        if (value && typeof value === 'object' && !Array.isArray(value)) {
            flattenObject(value, newKey, result)
        } else {
            result[newKey] = value
        }
    }
    return result
}

exports.info = (message, data = null) => {
    provider.message('info', `${message}${data ? ' ' + format(data) : ''}`)
}
exports.warn = (message, data = null) => {
    provider.message('warn', `${message}${data ? ' ' + format(data) : ''}`)
}

exports.error = (error) => {
    if (typeof error === 'string') {
        error = new Error(error)
    }
    provider.error(error)
}

exports.dialog = (title, data) => {

    if (!Array.isArray(data)) {
        data = [data]
    }

    provider.dialog(title, data.map(d => format(d)).join('\n'))
}

exports.data = (key, value) => {
    const messages = []

    if (value !== null && typeof value === 'object') {
        value = flattenObject(value)
        for (const k in value) {
            messages.push(`${key ? key + '.' : ''}${k}: ${value[k]}`)
        }
    } else {
        messages.push(`${key}: ${value}`)
    }

    this.dialog('Data', messages)
}

exports.progress = (title, total) => {
    return provider.progress(title, total)
}

// exports.showResults = (spec, response, results, options) => {

//     const table = new Table({
//         head: [chalk.bold('Result'), chalk.bold('Field'), chalk.bold('Actual'), chalk.bold('Expected')],
//         style: { head: ['cyan'], border: [] },
//     })

//     results.forEach(r => {
//         let resultLabel
//         switch (r.result) {
//             case 'pass':
//                 resultLabel = chalk.bgGreen.black(' ✔ PASS ')
//                 break
//             case 'fail':
//                 resultLabel = chalk.bgRed.white(' ✖ FAIL ')
//                 break
//             default:
//                 resultLabel = chalk.bgYellow.black(' ⚠ UNKNOWN ')
//         }
//         table.push([resultLabel, r.field, r.actual, r.expected ? r.expected : ''])
//     })

//     const passed = results.filter(r => r.result === 'pass').length
//     const failed = results.filter(r => r.result === 'fail').length
//     const unknown = results.filter(r => r.result !== 'pass' && r.result !== 'fail').length

//     let showResponse = settings.getOrSet('test.show.response', false)
//     if (options.showResponse !== undefined) {
//         showResponse = options.showResponse
//     }
//     const detailsFormat = settings.getOrSet('test.show.details', 'table')

//     let showSummary = settings.getOrSet('test.show.summary', true)
//     if (options.showResponse !== undefined) {
//         showSummary = options.showResponse
//     }

//     if (showResponse || showSummary || detailsFormat) {
//         console.log(chalk.bold.underline(`\nSpecification: ${text.toTitleCase(spec.name || spec.code)}\n`))
//     }

//     if (showResponse) {
//         console.log(chalk.bold(`Response:\n`))
//         console.log(util.inspect(response, { depth: null, colors: true }))
//     }

//     if (detailsFormat) {
//         console.log(chalk.bold(`Results:\n`))
//         console.log(table.toString())
//     }

//     if (showSummary) {
//         console.log(chalk.bold(`Summary:\n`))
//         console.log(
//             `  ${chalk.green(`✔ Passed: ${passed}`)}\n` +
//             `  ${chalk.red(`✖ Failed: ${failed}`)}\n` +
//             (unknown ? `  ${chalk.yellow(`⚠ Unknown: ${unknown}`)}\n` : '')
//         )
//     }
// }

// class Progress {
//     constructor() {
//         this.total = 0
//         this.count = 0
//         this.message = ''
//     }

//     getElapsedTime() {
//         const elapsedMs = Date.now() - this.startTime
//         const elapsedSeconds = Math.floor(elapsedMs / 1000)

//         if (elapsedSeconds < 60) {
//             return `${elapsedSeconds}s`
//         } else if (elapsedSeconds < 3600) {
//             const minutes = Math.floor(elapsedSeconds / 60)
//             const seconds = elapsedSeconds % 60
//             return `${minutes}m ${seconds}s`
//         } else {
//             const hours = Math.floor(elapsedSeconds / 3600)
//             const minutes = Math.floor((elapsedSeconds % 3600) / 60)
//             const seconds = elapsedSeconds % 60
//             return `${hours}h ${minutes}m ${seconds}s`
//         }
//     }

//     start(total, message = '') {
//         if (typeof total !== 'number') {
//             throw new Error('Total must be a number.')
//         }
//         this.total = total
//         this.count = 0
//         this.message = message

//         this.startTime = Date.now()
//         this.display()
//         return this // Enable chaining
//     }

//     // Update the progress count and optional message
//     update(count, message = this.message) {
//         if (typeof count !== 'number') {
//             throw new Error('Count must be a number.')
//         }
//         this.count = count
//         this.message = message
//         this.display()
//         return this // Enable chaining
//     }

//     // End the progress with an optional final message
//     end(message = 'Completed') {
//         this.count = this.total
//         this.message = message
//         this.display()
//         return this // Enable chaining
//     }

//     // Display the current progress (can be customized)
//     display() {

//         const percentage = this.total ? (this.count / this.total) * 100 : 0

//         const barWidth = 30 // Total width of the progress bar
//         const filledBarLength = Math.round(barWidth * (percentage / 100))

//         const filledBar = '█'.repeat(filledBarLength) // Filled portion
//         const emptyBar = '░'.repeat(barWidth - filledBarLength) // Empty portion

//         // Clear the line and update with the new progress
//         readline.cursorTo(process.stdout, 0)
//         process.stdout.write(`${chalk.blue(filledBar)}${chalk.gray(emptyBar)} [${this.getElapsedTime()}] ${this.message} `)
//     }
// }

// exports.progress = () => {
//     return new Progress()
// }
