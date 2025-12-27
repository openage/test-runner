const constants = require('../constants')
const notifications = require('./notifications')
const prompt = require('../providers/prompt')
const context = require('../services/context')
const template = require('./template')
const condition = require('./condition')
const file = require('./file')

const _parseCredentials = (input) => {

    const regex = /^([a-zA-Z0-9-]+):\/\/([^:]+):([^@]+)@(.+)$/
    const match = input.match(regex)

    let model = {}

    if (match.length > 0) {
        model.username = match[0]
    }

    if (match.length > 1) {
        model.password = match[1]
    }

    if (match.length > 2) {
        model.tenant = match[2]
    }

    return model

}

const _parseApi = (input) => {

    const type = input.match(/^([a-zA-Z0-9-]+):\/\//)[1]
    const value = input.replace(`${type}://`, 'https://')

    const url = new URL(value)

    let model = {
        type: type,
        config: {}
    }
    model.config.service = url.host
    const match = url.pathname.split('/').filter(p => p !== '')
    if (match.length > 0) {
        model.config.collection = match[0]
    }
    if (match.length > 1) {
        model.config.id = match[1]
    }

    model.config.query = {}
    url.searchParams.forEach((v, k) => model.config.query[k] = v)

    return model
}

const _parsePath = (input) => {

    let value = input.replace('folder://', '').replace('file://', '')
    value = file.parse(value)
    return {
        type: value.file ? 'file' : 'folder',
        config: value
    }
}

/**
 *    login://{{username}}:{{password}}@{{tenant-code}}
 *    search://{{service}}/{{collection}}
 *    create://{{service}}/{{collection}}
 *    get://{{service}}/{{collection}}/{{id}}
 *    update://{{service}}/{{collection}}/{{id}}
 *    remove://{{service}}/{{collection}}/{{id}}
 *    file://{{path}}
 */
const _parse = (value, params) => {
    if (value.indexOf('://') === -1) {
        return value
    }
    let type = value.match(/^([a-zA-Z0-9-]+):\/\//)[1]

    if (!type) {
        return value
    }

    let model

    switch (type) {
        case 'login':
            model = _parseCredentials(value)
            break
        case 'search':
        case 'create':
        case 'get':
        case 'update':
        case 'remove':
            model = _parseApi(value)
            break
        case 'folder':
        case 'file':
            model = _parsePath(value)
            break
        default:
            throw new Error(`Unsupported type: ${type}`)
    }

    model.type = type

    return model
}

const _getValueFromParams = (item, params) => {
    let key = item.name
    let value
    if (params && params[key]) {
        value = params[key]
    }

    if (!value) {
        // check if the value is already passed in the job
        const valueIndex = process.argv.indexOf(`--${key}`)
        if (valueIndex !== -1 && process.argv[valueIndex + 1]) {
            value = process.argv[valueIndex + 1]
        }
    }

    if (!value && key === 'cwd') {
        value = context.paths('$cwd')
    }

    if (value && typeof value === 'string') {
        value = _parse(value)
    }

    if (item.type === 'placeholder') {
        return value
    }

    if (value) {
        return { [key]: value }
    }
}

const _nextPrompt = (item, value) => {
    let next

    if (item.next) {
        next = item.next
    }

    if (item.choices) {
        let choice = item.choices.find(c => c.value ? c.value === value : c === value)

        if (choice && choice.next) {
            next = choice.next
        }
    }

    if (next) {
        if (!Array.isArray(next)) {
            next = [next]
        }

        next = next.filter(n => {
            if (n.condition) {
                if (!condition.check(value, n.condition)) {
                    return false
                }
            }

            if (n.permissions && !context.hasPermission(n.permissions)) {
                return false
            }

            return true
        })
    }

    return next
}

const _get = async (item, params) => {

    // check if the value exists
    let value = _getValueFromParams(item, params)
    if (!value) {
        // get form the user

        switch (item.type) {
            case 'text':
                {
                    let output = await prompt.input(item.message)
                    value = { [item.name]: output }
                }
                break

            case 'email':
                {
                    let output = await prompt.input(item.message, {
                        check: (text) => {
                            const emailRegExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
                            if (!text) {
                                return 'Email is required'
                            }
                            if (!emailRegExp.test(text)) {
                                return 'Please enter a valid email address (e.g., name@domain.com)'
                            }
                            return null // Return null if the input is valid
                        }
                    })
                    value = { [item.name]: output }
                }
                break

            case 'password':
                {
                    let output = await prompt.input(item.message, {
                        password: true
                    })
                    value = { [item.name]: output }
                }
                break

            case 'file':
                {
                    let path = await prompt.file(item.message, item.config?.filters)

                    if (path) {
                        notifications.data('Selected', path)
                        value = { [item.name]: path }
                    }
                }
                break

            case 'folder':
            case 'directory':
                {
                    let path = await prompt.folder(item.message)
                    if (path) {
                        notifications.data('Selected', path)
                        value = { [item.name]: path }
                    }
                }
                break

            case 'services':
                {
                    let selected = await prompt.select(item.message, context.application().services.map(s => {
                        return {
                            name: s.name || s.code,
                            value: s.code
                        }
                    }))
                    if (selected) {
                        notifications.data('Selected', selected)
                        value = { [item.name]: selected }
                    }
                }
                break

            // case 'endpoints': {
            //     item.type = 'list'
            //     let dependent = _getValueFromParams({ name: 'service' }, params)
            //     if (!dependent) {
            //         dependent = await _get(constants.inputs.get('service'), params)
            //     }
            //     item.choices = constants.endpoints.get(dependent.service).map(c => {
            //         return {
            //             name: c.name || c.code || c,
            //             value: c.value || c.code || c
            //         }
            //     })
            //     break
            // }

            case 'commands':
                {
                    let selected = await prompt.select(constants.actions.search().map(s => {
                        return {
                            name: s.name || s.code,
                            value: s.code
                        }
                    }))
                    if (selected) {
                        notifications.data('Selected', selected)
                        value = { [item.name]: selected }
                    }
                }
                break

            case 'placeholder':
                value = {}
                break

            default:
                throw new Error('INPUT_INV', { cause: { type: item.type } })
        }
    }
    params = Object.assign({}, params, value)

    let next = _nextPrompt(item, params)

    if (next) {
        if (!Array.isArray(next)) { next = [next] }

        for (const n of next) {
            let nextValue = await _get(n, params)
            value = Object.assign(value, nextValue)
            params = Object.assign({}, params, value)
        }
    }
    return value
}

exports.get = async (prompt, params) => {

    let item = prompt

    if (typeof item === 'string') {
        item = constants.inputs.get(prompt)

        if (!item) {
            item = {
                code: prompt,
                name: prompt,
                type: 'input',
                message: prompt
            }
        }
    }
    let value = (params || {})[item.code]

    if (!value) {
        value = await _get(item, params)
    }

    let format = item.format
    if (format) {
        if (typeof format !== 'string') {
            format = JSON.stringify(format)
        }
        let formatted = template.formatter(format).inject({
            data: value
        }).replace(/\\/g, '\\\\')
        return JSON.parse(formatted)
    }

    return (typeof value === 'object') ? value[item.name] : value
}

exports.parse = (value, type) => {
    return _parse(value, type)
}

exports.web = async (url) => {
    await prompt.navigate(url)
}
