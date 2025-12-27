const vscode = require('vscode')

exports.input = async (message, options) => {

    options = options || {}
    const prompt = {
        title: message,
        prompt: options.prompt,
        ignoreFocusOut: true,
        password: options.password
    }

    if (options.check) {
        prompt.validateInput = text => {
            return options.check(text) || null
        }
    }

    return vscode.window.showInputBox(prompt)
}

exports.file = async (message, filters) => {
    const fileUri = await vscode.window.showOpenDialog({
        canSelectMany: false,
        openLabel: message || 'Select File',
        filters: filters || {
            'All Files': ['*']
        }
    })

    if (fileUri && fileUri[0]) {
        return fileUri[0].fsPath
    }
}

exports.folder = async (message, filters) => {
    const folderUri = await vscode.window.showOpenDialog({
        canSelectFiles: false,
        canSelectFolders: true,
        canSelectMany: false,
        openLabel: message || 'Select Folder',
        filters: filters || {
            'All Files': ['*']
        }
    })

    if (folderUri && folderUri[0]) {
        return folderUri[0].fsPath
    }
}

exports.select = async (message, choices) => {
    const selection = await vscode.window.showQuickPick(choices.map(c => {
        return {
            label: c.name,
            description: c.value,
            detail: c.description || c.name,
            target: c.value
        }
    }), {
        title: message || 'Select One',
        canPickMany: false,
        ignoreFocusOut: true,
        matchOnDescription: true,
        matchOnDetail: true
    })

    if (selection) {
        // @ts-ignore
        return selection.target
    }
}

exports.navigate = async (message, url) => {
    const selection = await vscode.window.showInformationMessage(message || 'This will launch url in browser', 'Open')
    if (selection === 'Open') {
        vscode.env.openExternal(vscode.Uri.parse(url))
    }
}
