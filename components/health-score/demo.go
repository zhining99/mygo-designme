package healthscore

import (
	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

// Upstream demo data: components/health-score.md "Example" (today is Mon
// Nov 9). A factor's points add up to the score: contact 30, deals on time
// 25, win chance 25, next step 20.
func demoAccounts() []Account {
	return []Account{
		{
			Name: "Granite Peak Systems", Segment: "Strategic, Americas", Previous: 85,
			Factors: []Factor{
				{Key: "contact", Label: "Contact", Status: OK, Value: "2d", Unit: "ago", Summary: "last touch 2 days ago", Points: 28, Max: 30,
					Detail: []string{"Last touch Nov 7, a pricing call with Dana Ruiz.", "In touch every week for the last 6 weeks."}},
				{Key: "late", Label: "On time", Status: OK, Value: "0", Unit: "late", Summary: "no deal past its close date", Points: 25, Max: 25,
					Detail: []string{"3 open deals, none past its close date.", "Next to close: Platform renewal, Nov 24."}},
				{Key: "win", Label: "Win chance", Status: OK, Value: "62%", Summary: "62% across the open deals", Points: 16, Max: 25,
					Detail: []string{"62% weighted across 3 open deals.", "Up from 54% six weeks ago."}},
				{Key: "next", Label: "Next step", Status: OK, Value: "Thu", Unit: "in 3 days", Summary: "pricing call on Thursday", Points: 20, Max: 20,
					Detail: []string{"Pricing call, Thu Nov 12, 9am, with Dana Ruiz."}},
			},
			Suggestion: &Suggestion{
				Text: "The pricing call is on Thursday. Send Dana the updated quote before it.", Action: "Draft email", Icon: "mail",
				DoneText: "Email to Dana drafted with the updated quote. It waits in your outbox for review.", DoneLabel: "Drafted",
			},
		},
		{
			Name: "Fernway Travel", Segment: "Mid-market, Asia Pacific", Previous: 71,
			Factors: []Factor{
				{Key: "contact", Label: "Contact", Status: Warn, Value: "11d", Unit: "ago", Summary: "quiet for 11 days", Points: 18, Max: 30,
					Detail: []string{"Last touch Oct 29, an email to Sam Patel. No reply yet.", "In touch in 5 of the last 6 weeks."}},
				{Key: "late", Label: "On time", Status: OK, Value: "0", Unit: "late", Summary: "no deal past its close date", Points: 25, Max: 25,
					Detail: []string{"2 open deals, both before their close date.", "Next to close: First contract, Dec 15."}},
				{Key: "win", Label: "Win chance", Status: OK, Value: "61%", Summary: "61% across the open deals", Points: 15, Max: 25,
					Detail: []string{"61% weighted across 2 open deals.", "Down from 66% six weeks ago."}},
				{Key: "next", Label: "Next step", Status: Warn, Value: "None", Unit: "booked", Summary: "no next step booked", Points: 0, Max: 20,
					Detail: []string{"Nothing is booked with Fernway Travel.", "Booking a meeting adds 20 points."}},
			},
			Suggestion: &Suggestion{
				Text: "Quiet for 11 days with nothing booked. Book a check-in with Sam this week.", Action: "Book check-in", Icon: "cal",
				DoneText: "Check-in with Sam booked for Wed Nov 11, 10am. Health 58 to 78.", DoneLabel: "Booked",
			},
		},
		{
			Name: "Tidewell Energy", Segment: "Enterprise, Asia Pacific", Previous: 41,
			Factors: []Factor{
				{Key: "contact", Label: "Contact", Status: Bad, Value: "38d", Unit: "ago", Summary: "quiet for 38 days", Points: 0, Max: 30,
					Detail: []string{"Last touch Oct 2, a demo follow-up with Priya Shah.", "In touch in 1 of the last 6 weeks."}},
				{Key: "late", Label: "On time", Status: Bad, Value: "1", Unit: "late", Summary: "1 deal 6 days past its close date", Points: 9, Max: 25,
					Detail: []string{"Renewal was due Nov 3 and is still open, 6 days late.", "1 of 2 open deals is past its close date."}},
				{Key: "win", Label: "Win chance", Status: Warn, Value: "33%", Summary: "33% across the open deals", Points: 8, Max: 25,
					Detail: []string{"33% weighted across 2 open deals.", "Down from 52% six weeks ago."}},
				{Key: "next", Label: "Next step", Status: Bad, Value: "6d", Unit: "overdue", Summary: "next step overdue since Nov 3", Points: 0, Max: 20,
					Detail: []string{"Renewal call, due Tue Nov 3. Not held or moved."}},
			},
			Suggestion: &Suggestion{
				Text: "38 days quiet and the renewal is 6 days late. Call Priya to reset the date.", Action: "Book call", Icon: "cal",
				DoneText: "Call with Priya booked for Tue Nov 10, 9am. Health 17 to 37, still at risk.", DoneLabel: "Booked",
			},
		},
	}
}

// afterAction applies the factor the agent changes when it acts.
func afterAction(a Account) Account {
	switch a.Name {
	case "Fernway Travel":
		a.Factors = copyFactors(a.Factors)
		for i := range a.Factors {
			if a.Factors[i].Key == "next" {
				a.Factors[i] = Factor{Key: "next", Label: "Next step", Status: OK, Value: "Wed", Unit: "in 2 days",
					Summary: "check-in on Wednesday", Points: 20, Max: 20,
					Detail: []string{"Check-in, Wed Nov 11, 10am, with Sam Patel.", "Booked by the agent just now."}}
			}
		}
	case "Tidewell Energy":
		a.Factors = copyFactors(a.Factors)
		for i := range a.Factors {
			if a.Factors[i].Key == "next" {
				a.Factors[i] = Factor{Key: "next", Label: "Next step", Status: OK, Value: "Tue", Unit: "tomorrow",
					Summary: "renewal call tomorrow", Points: 20, Max: 20,
					Detail: []string{"Renewal call, Tue Nov 10, 9am, with Priya Shah.", "Booked by the agent just now, in place of the overdue step."}}
			}
		}
	}
	if a.Suggestion != nil {
		done := *a.Suggestion
		done.Done = true
		a.Suggestion = &done
	}
	return a
}

func copyFactors(in []Factor) []Factor {
	out := make([]Factor, len(in))
	copy(out, in)
	return out
}

// StageProps is the settled upstream state: Fernway Travel on watch.
func StageProps(t tokens.Theme) Props {
	account := ui.NewSignalFunc(demoAccounts()[1], sameAccount)
	return Props{
		Account: demoAccounts()[1],
		Period:  "30 days",
		Live:    &Live{Account: account},
		OnAction: func(a Account) {
			account.Set(afterAction(a))
		},
	}
}

// Demo is the settled upstream demo state: Fernway Travel on watch.
func Demo(t tokens.Theme) {
	all := demoAccounts()
	account := ui.NewSignalFunc(all[1], sameAccount)
	New(t, Props{
		Account: all[1],
		Period:  "30 days",
		Live:    &Live{Account: account},
		OnAction: func(a Account) {
			account.Set(afterAction(a))
		},
	})
}
