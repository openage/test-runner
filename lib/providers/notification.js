const vscode = require('vscode')

exports.message = (type, message) => {
    switch (type) {
        case 'warn':
            vscode.window.showWarningMessage(message)
            break
        default:
            vscode.window.showInformationMessage(message)
            break
    }

}

exports.error = (error) => {
    vscode.window.showErrorMessage(error?.message)
}

exports.dialog = (title, message, actions) => {
    vscode.window.showInformationMessage(
        title,
        {
            modal: true,
            detail: message
        }
    )
}

exports.progress = (title, total) => {
    const summary = {
        complete: 0,
        total: total || 1,
        message: 'Starting..',
        isComplete: false
    }
    vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: title,
        cancellable: false
    }, async (progress) => {

        if (!summary.isComplete) {
            setTimeout(() => {
                progress.report({
                    increment: summary.complete / summary.total,
                    message: summary.message
                })
            }, 1000)
        }
    })

    return summary
}
