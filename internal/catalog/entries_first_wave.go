package catalog

import (
	answeractionbar "github.com/czn574775237/mygo-designme/components/answer-action-bar"
	"github.com/czn574775237/mygo-designme/components/approval-queue"
	attachmenttray "github.com/czn574775237/mygo-designme/components/attachment-tray"
	"github.com/czn574775237/mygo-designme/components/composer"
	liveanswer "github.com/czn574775237/mygo-designme/components/live-answer"
	"github.com/czn574775237/mygo-designme/components/parallel-agents"
	"github.com/czn574775237/mygo-designme/components/permission-gate"
	"github.com/czn574775237/mygo-designme/components/plan-review"
	"github.com/czn574775237/mygo-designme/components/reasoning-trail"
	responseversions "github.com/czn574775237/mygo-designme/components/response-versions"
	"github.com/czn574775237/mygo-designme/components/status-pill"
	terminalstream "github.com/czn574775237/mygo-designme/components/terminal-stream"
	"github.com/czn574775237/mygo-designme/components/thinking"
	"github.com/czn574775237/mygo-designme/components/toast"
	toaststack "github.com/czn574775237/mygo-designme/components/toast-stack"
	"github.com/czn574775237/mygo-designme/tokens"
)

// The first wave of the port, registered before the remaining groups.
func init() {
	add := func(name, title string, category Category, demo func(t tokens.Theme)) {
		Register(Entry{Name: name, Title: title, Category: category, Demo: demo})
	}
	add("live-answer", "Live answer", Conversation, liveanswer.GalleryDemo)
	add("composer", "Composer", Conversation, composer.Demo)
	add("answer-action-bar", "Answer action bar", Conversation, answeractionbar.GalleryDemo)
	add("response-versions", "Response versions", Conversation, responseversions.GalleryDemo)
	add("attachment-tray", "Attachment tray", Conversation, attachmenttray.GalleryDemo)

	add("thinking", "Thinking", AgentStatus, thinking.Demo)
	add("reasoning-trail", "Reasoning trail", AgentStatus, reasoningtrail.GalleryDemo)
	add("parallel-agents", "Parallel agents", AgentStatus, parallelagents.GalleryDemo)
	add("approval-queue", "Approval queue", AgentStatus, approvalqueue.GalleryDemo)
	add("toast-stack", "Toast stack", AgentStatus, toaststack.GalleryDemo)
	add("toast", "Toast", AgentStatus, toast.GalleryDemo)
	add("status-pill", "Status pill", AgentStatus, statuspill.Demo)

	add("plan-review", "Plan review", ReviewApprove, planreview.GalleryDemo)
	add("permission-gate", "Permission gate", ReviewApprove, permissiongate.GalleryDemo)

	add("terminal-stream", "Terminal stream", SourcesOutput, terminalstream.GalleryDemo)
}
