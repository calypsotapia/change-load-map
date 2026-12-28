# Change Load Map

**See how your planned changes add up for each audience, so you can decide what to move and what to keep.**

[Open the map](https://calypsotapia.github.io/change-load-map/)

![A timeline with one row per audience. Shading gets darker as changes overlap, and one group is over its limit just before a deadline.](images/change-load-map.png)

If you're leading change, you're weighing a lot of decisions at once: what launches, when, who needs to know and who needs training. Each date can look reasonable by itself. It's much harder to see that one group has three changes to learn right before its biggest deadline.

So this map puts your changes, deadlines and closures in one place and organizes them by the people affected. Move a date and you can see right away whether it helps, whether it creates a problem for someone else, and which nearby date would work better. That gives you and your partners something specific to talk through, instead of a long list of dates.

## The approach

**Listen.** The people planning a change and the people receiving it see two different pictures. Planners see one launch. Everyone else sees all of the launches together.

**Sort.** Before choosing dates, everyone needs the same view of what's coming. So this is simple enough to open in a meeting, with no account and nothing to install.

**Time it.** The map checks three things: too many changes at once, a change too close to a deadline, and a change during a closure.

**Equip.** Your plan is a plain list that opens in Excel. You can adjust the limits, use your own dates and share the result with a link. The rules are written out below, so you can explain every warning.

**Check.** A better plan has fewer warnings than the one you started with, without moving the problem to another group. The map shows both numbers.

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
