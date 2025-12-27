const data = (items) => {

    const obj = {}
    items.forEach((item) => {
        obj[item.code.toLowerCase()] = item.ref ? obj[item.ref] : item
    })

    return {

        get: (code) => {
            if (!code) return
            return obj[code.toLowerCase()]
        },
        search: () => {
            return items
        }
    }
}

module.exports = {
    actions: data(require('./actions')),
    inputs: data(require('./inputs')),
    errors: data(require('./errors')),
    transforms: data(require('./transforms'))
}
