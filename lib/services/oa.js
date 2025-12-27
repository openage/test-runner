const remote = require('../helpers/remote')

exports.directory = {
    tenants: remote('directory', 'tenants'),
    sessions: remote('directory', 'sessions'),
    roles: remote('directory', 'roles'),
    organizations: remote('directory', 'organizations')
}

exports.config = {
    applications: remote('config', 'applications')
}
