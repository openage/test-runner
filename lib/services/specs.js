const file = require('../helpers/file')
const logger = require('../helpers/logger')
const text = require('../helpers/text')
const paths = require('../providers/context').paths
const _specs = require('../helpers/data').specs

exports.discover = () => {

    let files = file.find({
        folder: '$specs'
    }, {
        exclude: {
            folders: [
                '.oa',
                '.logs',
                '.cache',
                'scripts'
            ]
        },
        include: {
            folders: [
                'specs'
            ],
            files: ['.json']
        }
    })

    logger.verbose('services/specs:count', files.length)

    const items = []

    for (const path of files) {

        // if (path.split(/[\\\/]/).includes('.cache')) {
        //     continue
        // }
        const json = file.read(path)

        let code = json.code
        if (!code) {
            code = path
                .replace(paths('$specs'), '')
                .replace('.json', '')
                .split(/[\\\/]/)    // Split by either backslash OR forward slash
                .filter(Boolean)    // Remove empty strings from leading/trailing slashes
                .join('-')
                .toLowerCase()
        }

        const item = {
            code: code,
            name: text(json.name || code).toString('title'), // text(json.name ?? uri.path.split('/').join(' ')).toString('title')
            description: json.description,
            path: path,
            json: json
        }

        _specs.set(item.code, {
            code: item.code,
            name: item.name,
            path: path
        })

        items.push(item)
    }

    return items
}

exports.get = (code) => {
    const spec = _specs.get(code)
    if (!spec) {
        throw new Error('SPEC_DNE', {
            cause: {
                code
            }
        })
    }
    return file.read(spec.path)
}

exports.status = (code, status) => {
    const spec = _specs.get(code)
    spec.status = status
    spec.timestamp = new Date()
    _specs.set(code, spec)
}
