const vscode = require('vscode')

let controller

function activate(context) {
	controller = vscode.tests.createTestController('oa-test-runner', 'OA Test Suite')
	const config = vscode.workspace.getConfiguration('oa-test-runner')
	process.env.NODE_ENV = config.get('environment')
	require('./lib/providers/context').set(context)
	context.subscriptions.push(controller)
	const items = require('./lib/services/specs').discover()

	for (const item of items) {
		const test = controller.createTestItem(item.code, item.name, vscode.Uri.file(item.path))
		test.description = item.description
		item._json = item.json
		controller.items.add(test)
	}

	controller.createRunProfile(
		'Run Tests',
		vscode.TestRunProfileKind.Run,
		runHandler,
		true
	)
}

function deactivate() { }

async function runHandler(request, cancellationToken) {
	const config = vscode.workspace.getConfiguration('oa-test-runner')
	process.env.NODE_ENV = config.get('environment')
	await require('./lib/services/application').init()
	const run = controller.createTestRun(request)

	for (const test of request.include ?? controller.items.values()) {
		await executeSingleTest(test, run)
	}

	run.end()
}

async function executeSingleTest(test, run) {
	run.enqueued(test)
	run.started(test)

	try {
		const result = await require('./lib/handlers/test').process(test.id)
		const duration = result.response.duration

		if (result.status === 'passing') {
			run.passed(test, duration)
		} else {
			const testMessages = result.validations.map(v => {
				const detailMsg = new vscode.MarkdownString(`**Field:** \`${v.field}\`\n\nValidation failed: Expected ${v.expected} but got ${v.actual}`)
				const msg = new vscode.TestMessage(detailMsg)

				// Diff view support (shows "Expected" vs "Actual" side-by-side)
				msg.expectedOutput = String(v.expected)
				msg.actualOutput = String(v.actual)

				if (test.uri) {
					// Points to the start of the file (Line 0) since we don't have exact line numbers yet
					msg.location = new vscode.Location(test.uri, new vscode.Position(0, 0))
				}

				return msg
			})
			run.failed(test, testMessages, duration)
		}
	} catch (err) {
		run.errored(test, new vscode.TestMessage(err.message))
	}
}

module.exports = { activate, deactivate }
