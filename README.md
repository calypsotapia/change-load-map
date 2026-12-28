# Change Load Map

**See how your planned changes add up for each audience, so you can decide what to move and what to keep.**

[Open the map](https://calypsotapia.github.io/change-load-map/)

![A timeline with one row per audience. Shading gets darker as changes overlap, and one group is over its limit just before a deadline.](images/change-load-map.png)

If you're leading change, you're weighing a lot of decisions at once: what launches, when, who needs to know and who needs training. Each date can look reasonable by itself. It's much harder to see that one group has three changes to learn right before its biggest deadline.

So this map puts your changes, deadlines and closures in one place and organizes them by the people affected. Move a date and you can see right away whether it helps, whether it creates a problem for someone else, and which nearby date would work better. That gives you and your partners something specific to talk through, instead of a long list of dates.

## The approach

This tool supports one part of a larger process. Here's how I work through a change, and where the map fits.

**Listen.** Start with the root of the problem. How do the people and systems connect today, and is that working well? The people planning a change see one launch, while the people receiving it see all of the launches together, so listen to both.

**Sort.** Compare how things work now with how they ideally would, then decide whether the ideal can be built within your constraints. The map helps with the "now" by putting every planned change in one view.

**Time it.** Organizations already run on a timeline, so a new system has to fit the calendar, the people and the time they have. The map checks for too many changes at once, a change too close to a deadline and a change during a closure. The transition still needs clear communication and buy-in, and that part is up to you.

**Equip.** Leave people with documentation and a process they can repeat without you. Your plan here is a plain list that opens in Excel, and the rules are written out below, so your team can keep using the map and explain every warning.

**Check.** Define what success looks like on day one, measure along the way and come back to it at the end. The map counts the warnings in your original plan and in your current one, so you can see your progress on timing. Your own measures will tell you whether the change worked.

## What it checks

| Warning | When it appears | What you can adjust |
|---|---|---|
| Too many changes | A group gets more than 2 changes inside 30 days | Both numbers |
| Close to a deadline | A change lands less than 14 days before that group's deadline | The number of days |
| During a closure | A change lands while the organization is closed | The closure dates |

When it suggests a date, it's the closest weekday that resolves that change's warnings without creating a new one for anyone else.

These limits are starting points, not research findings. The people living with the changes know their capacity best, so set the limits with them.

## Use it with your own plan

Make a list like [sample.csv](sample.csv), then open it on the page:

```csv
type,name,date,end,audiences
change,New expense categories,2027-03-01,,Department admins
deadline,Grant reports due,2027-04-01,,Department admins; Budget managers
closed,Spring break,2027-04-05,2027-04-09,
```

Your list stays in your browser. A shared link carries the plan inside the link itself, so anyone who has the link can read it. Leave out anything private.

## What still needs your judgment

- **Size.** The map counts every change the same, so a new button and a new process look alike.
- **Constraints.** Some dates can't move, and the map won't know why.
- **Readiness.** The map can't tell you how people feel about a change, so ask them.

## How it's built

Plain HTML, CSS and JavaScript, with nothing to install. The rules are in [load.js](load.js), separate from the page, so they can be tested alone:

```
node --test tests/*.test.js
```

The sample plan is for an invented college.

The five-step method is mine, and I built the tool with Claude.

## License

[MIT](LICENSE). Use it, change it, share it.
