export const fixtures = {
  meeting_transcript: {
    text: `
[Team standup - Monday]
PM: Okay so where are we on the launch?
Sarah: I'll have the landing page copy done by Wednesday. Still waiting on brand assets though.
Tom: I can get you the assets by tomorrow EOD, Sarah.
PM: Perfect. Tom, can you also loop in the design team on the review?
Tom: Yeah I'll set up a review call, probably Thursday.
PM: And I'll send the launch brief to the exec team by end of day today.
Sarah: Also, if the copy gets approved, I'll push it to staging same day.
    `.trim(),
    expect: {
      minCommitments: 4,
      source_type: "transcript",
      persons: ["Sarah", "Tom", "PM"],
    },
  },

  email_thread: {
    text: `
From: james@company.com
To: team@company.com
Subject: Re: Q3 roadmap

Thanks everyone. To summarize the action items from our call:

James: I'll update the roadmap doc and share it with the board by Friday.
Priya: Priya will handle the competitive analysis — she said she'd have a first draft by next Tuesday.
Dev team: If the infrastructure costs come in under budget, the dev team will greenlight the mobile feature for Q3.

Let me know if I missed anything.
    `.trim(),
    expect: {
      minCommitments: 3,
      source_type: "email",
      persons: ["James", "Priya"],
    },
  },

  sms_chain: {
    text: `
Alex: hey can u send me the deck before the call?
Jordan: yeah ill send it tonight
Alex: also can you add the pricing slide
Jordan: sure ill add it, might push it to tomorrow morning tho if thats ok
Alex: works for me
    `.trim(),
    expect: {
      minCommitments: 2,
      source_type: "sms",
      persons: ["Jordan"],
    },
  },

  no_commitments: {
    text: `
The weather has been great lately. I went for a walk this morning and saw some ducks.
Really peaceful start to the day. No meetings today which is nice.
    `.trim(),
    expect: {
      minCommitments: 0,
      source_type: "unknown",
    },
  },

  weak_vs_strong: {
    text: `
Manager: Can you look into the performance issue?
Dev: I'll look into it.
Manager: And the API docs — can you get those done?
Dev: I'll have the API docs finished by end of sprint, no question.
    `.trim(),
    expect: {
      minCommitments: 1,
      hasLowConfidence: true,
      hasHighConfidence: true,
    },
  },

  conditional: {
    text: `
Lisa: If the client approves the scope, I'll kick off the project next Monday.
Mark: And if we get budget sign-off, I'll hire two contractors by end of month.
    `.trim(),
    expect: {
      minCommitments: 2,
      allHaveConditions: true,
    },
  },
};
