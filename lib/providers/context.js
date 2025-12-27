const vscode = require('vscode')
const path = require('path')
let _context

exports.set = context => {
    _context = context
}

exports.get = () => {
    return _context
}

const cwd = () => {
    const folders = vscode.workspace.workspaceFolders
    if (!folders || folders.length === 0) {
        // SCENARIO: User just opened VS Code (Empty Window)

        vscode.window.showWarningMessage(
            'OA Test Runner',
            {
                modal: true,
                detail: 'No projects are open'
            },
            'Open Folder'
        ).then(action => {
            if (action === 'Open Folder') {
                // This command triggers the built-in VS Code "Open Folder" dialog
                vscode.commands.executeCommand('vscode.openFolder')
            }
        })
        return
    }

    let folder

    if (folders.length === 1) {
        folder = vscode.workspace.workspaceFolders[0]
    } else {
        const activeEditor = vscode.window.activeTextEditor

        if (activeEditor) {
            // This finds the specific workspace folder for the open file
            folder = vscode.workspace.getWorkspaceFolder(activeEditor.document.uri)
        }
    }

    if (folder) {
        return folder.uri.fsPath
    }

}

exports.paths = (key = null) => {

    const root = cwd()

    let paths

    if (root) {
        paths = {
            '$cwd': root,
            '$content': path.join(root, 'data'),
            '$specs': path.join(root, 'specs'),
            '$scripts': path.join(root, 'scripts'),
            '$data': path.join(root, '.data'),
            '$oa': path.join(root, '.oa'),
            '$meta': path.join(root, '.oa', 'meta'),
            '$settings': path.join(root, '.oa', 'settings'),
            '$cache': path.join(root, '.cache') // _context?.storageUri
        }
    } else {
        paths = {}
    }

    if (key) {
        return paths[key]
    }

    return paths
}

exports.env = () => {
    const config = vscode.workspace.getConfiguration('oa-test-runner')
    process.env.NODE_ENV = config.get('environment')
    return process.env.NODE_ENV
}
