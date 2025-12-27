/**
 * Transforms the input data based on the provided configuration.
 * Removes specified keys from the data if the configuration indicates so.
 *
 * @param {Object} data - The data object to transform.
 * @param {Object} config - The configuration object containing transformation rules.
 * @returns {Promise<Object>} The transformed data object.
 */
exports.transform = async (data, config) => {
    if (config.remove) {
        const params = config.params || config.remove
        let keys

        if (typeof params === 'string') {
            keys = params.split(',')
        } else {
            keys = params
        }

        // Remove specified keys from the data
        keys.forEach(key => {
            delete data[key]
        })
    }
    return data
}
