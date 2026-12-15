package catalog

import (
	"github.com/czn574775237/mygo-designme/components/file-explorer"
	"github.com/czn574775237/mygo-designme/components/recurring-jobs"
	"github.com/czn574775237/mygo-designme/components/set-limit"
)

// The workspace jobs group: scheduled tasks, the project tree and the
// monthly agent budget.
func init() {
	Register(Entry{Name: "recurring-jobs", Title: "Recurring jobs", Category: Workspace, Demo: recurringjobs.Demo})
	Register(Entry{Name: "file-explorer", Title: "File explorer", Category: Workspace, Demo: fileexplorer.Demo})
	Register(Entry{Name: "set-limit", Title: "Set limit", Category: Product, Demo: setlimit.Demo})
}
