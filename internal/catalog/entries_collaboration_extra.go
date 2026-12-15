package catalog

import (
	"github.com/czn574775237/mygo-designme/components/banner"
	"github.com/czn574775237/mygo-designme/components/comments"
	"github.com/czn574775237/mygo-designme/components/context-menu"
	"github.com/czn574775237/mygo-designme/components/notifications"
	"github.com/czn574775237/mygo-designme/components/profile-menu"
)

// The Collaboration group: banner, comments, notifications, profile menu and
// context menu.
func init() {
	Register(Entry{Name: "banner", Title: "Banner", Category: Collaboration, Demo: banner.Demo})
	Register(Entry{Name: "comments", Title: "Comments", Category: Collaboration, Demo: comments.Demo})
	Register(Entry{Name: "notifications", Title: "Notifications", Category: Collaboration, Demo: notifications.Demo})
	Register(Entry{Name: "profile-menu", Title: "Profile menu", Category: Collaboration, Demo: profilemenu.Demo})
	Register(Entry{Name: "context-menu", Title: "Context menu", Category: Collaboration, Demo: contextmenu.Demo})
}
