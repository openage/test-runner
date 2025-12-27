const httpHelper = require('../helpers/http')
const input = require('../helpers/input')

const logger = require('../helpers/logger')

const context = require('../services/context')
const settings = require('../helpers/data').settings
const template = require('../helpers/template')

const inputData = require('../helpers/data').input
const responseData = require('../helpers/data').response
const specs = require('../services/specs')

function getValidationHandler(validation) {
    let handler = 'field'
    if (validation.schema) {
        handler = 'schema'
    }

    return require(`../validators/${handler}`)
}

function extractKeys(src, spec) {
    const keys = new Set()

    function walk(node) {
        if (typeof node === 'string') {
            const matches = node.match(/{{\s*([^}]+)\s*}}/g)
            if (matches) {
                matches.forEach(m => {
                    const variable = m.replace(/{{\s*|\s*}}/g, '').trim()
                    switch (src) {
                        case 'prompt':
                            if (variable.startsWith('prompt.')) {
                                keys.add(variable.replace(/^prompt\./, ''))
                            }
                            break

                        case 'response':
                            if (variable.startsWith('response.')) {
                                keys.add(variable.replace(/^response\./, '').split('.')[0])
                            }
                            break
                    }
                })
            }
        } else if (Array.isArray(node)) {
            node.forEach(walk)
        } else if (node && typeof node === 'object') {
            Object.values(node).forEach(walk)
        }
    }

    walk(spec)
    return Array.from(keys)
}

/**
 * Processes the push operation by sending data to a remote source and managing local configurations.
 *
 * @param {Object} code - The options for the push process.
 */
exports.process = async (code) => {
    logger.verbose('handlers/test/process', code)

    const raw = specs.get(code)

    const injectables = {
        context: context.toObject(),
        input: inputData.get(null),
        prompt: {},
        response: {}
    }

    for (const key of extractKeys('prompt', raw)) {
        injectables.prompts[key] = await input.get(key)
    }

    for (const key of extractKeys('response', raw)) {
        let output = responseData.get(key)
        if (!output) {
            await this.process(key)
        }
        injectables.response[key] = responseData.get(key)
    }

    let url = raw.request?.url

    const serviceUrl = settings.get('service.root')

    if (serviceUrl && url) {

        const match = url.match(/\$\{([a-zA-Z0-9_.-]+)\}/)
        let serviceCode = match ? match[1] : null

        if (serviceCode) {
            url = url.replace(`:${serviceCode}`, serviceUrl).replace('${' + serviceCode + '}', serviceUrl)
        }

        raw.request.url = url
    }

    const spec = template.formatter(raw).inject(injectables)

    let response

    try {
        response = await httpHelper.execute(spec.request, context)
        responseData.set(raw.code, response.data)
    } catch (err) {
        response = err.details
    }
    logger.verbose('handlers/test:response', response)

    const validations = spec.validations || []

    if (!validations.find(v => v.field === 'status')) {
        validations.unshift({
            field: 'status',
            operator: 'eq',
            value: 200
        })
    }

    const results = []
    let status = 'passing'
    for (const validation of validations) {
        const validator = getValidationHandler(validation)
        const test = validator.validate(validation, response)
        results.push(...test)
        if (test.find(t => t.result === 'fail')) {
            status = 'failing'
            break
        }
    }
    specs.status(spec.code, status)

    return {
        status,
        spec,
        response,
        validations: results
    }

    // alert.showResults(spec, response, results, options)
}
