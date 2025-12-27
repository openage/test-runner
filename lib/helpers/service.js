const context = require('../services/context')
const notifications = require('./notifications')
const remote = require('./remote')

exports.get = async (options, id) => {
    try {
        return remote(options.service, options.collection).get(id, context.toObject())
    } catch (err) {
        notifications.error(new Error(`Getting ${options.service}/${options.collection}/${id}`, {
            cause: err
        }))
        throw err
    }
}

exports.search = async (options, query) => {
    query = query || options.query || {}
    try {
        return remote(options.service, options.collection).search(query, context.toObject())
    } catch (err) {
        notifications.error(new Error(`Searching ${options.service}/${options.collection}`, {
            cause: err
        }))
        throw err
    }
}

exports.update = async (options, id, model) => {
    let operation
    try {
        operation = 'Checking'
        let existingId = await remote(options.service, options.collection).exists(id, context.toObject())

        if (existingId) {
            operation = 'Updating'
            return remote(options.service, options.collection).update(existingId, model, context.toObject())
        } else {
            operation = 'Creating'
            return remote(options.service, options.collection).create(model, context.toObject())
        }
    } catch (err) {
        notifications.error(new Error(`${operation} ${options.service}/${options.collection}/${id}`, {
            cause: err
        }))
    }
}

exports.create = async (options, model) => {
    try {
        return remote(options.service, options.collection).create(model, context.toObject())
    } catch (err) {
        notifications.error(new Error(`Creating ${options.service}/${options.collection}`, {
            cause: err
        }))
    }
}
