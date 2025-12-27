const constants = require('../constants')
const file = require('./file')
const service = require('./service')
const path = require('path')

/**
    {
        "type": "search",
        "config": {
            "service": "welcome",
            "collection": "attendances"
        }
    }

    {
        "type": "file",
        "config": {
            "path": ":temp/attendances.json"
        }
    }

    {
        "type": "create",
        "config": {
            "service": "composer",
            "collection": "tasks"
        }
    }
 */

exports.read = async (input) => {
    let type = input.type
    let config = input.config
    if (!type) {
        if (input.file) {
            type = 'file'
            config = input.file
        } else if (input.folder) {
            type = 'folder'
            config = input.folder
        } else if (input.get) {
            type = 'get'
            config = input.get
        } else if (input.search) {
            type = 'search'
            config = input.search
        }
    }

    switch (type) {
        case 'file':
        case 'folder':
            return file.read(config)

        case 'get':
            return service.get(config, config.id)

        case 'search':
            return service.search(config)
    }

}

const _transform = async (transformer, data) => {

    if (typeof transformer === 'string') {
        const parts = transformer.split(':')
        transformer = constants.transforms.get(parts[0])
        transformer.config = transformer.config || {}
        if (parts.length > 1) {
            transformer.config.params = parts[1]
        }
    }

    let handler = require(`../tansformers/${transformer.type}`)

    let items = []

    if (!Array.isArray(data)) {
        data = [data]
    }
    for (const d of data) {
        let item = await handler.transform(d, transformer.config)
        if (Array.isArray(item)) {
            items.push(...item)
        } else {
            items.push(item)
        }
    }

    return items

}

exports.transform = async (transforms, data) => {
    if (typeof transforms === 'string' && transforms.indexOf('|') !== -1) {
        transforms = transforms.split('|').filter(i => i !== '')
    }
    if (!Array.isArray(transforms)) {
        transforms = [transforms]
    }

    for (let transformer of transforms) {
        data = await _transform(transformer, data)
    }

    return data
}

exports.write = async (input, data) => {

    switch (input.type) {
        case 'file':
        case 'folder':
            return file.write(input.config, data)

        case 'create':
            return service.create(input.config, data)

        case 'update': {
            let id = input.config.id || data.id || data.code
            return service.update(input.config, id, data)
        }

    }

}

// exports.handler = async (options) => {
//     const data = await request.read(options.source)
//     data = request.transform(options.transforms, data)
//     await request.write(options.target, data)
// }
