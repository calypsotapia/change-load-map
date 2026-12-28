<h1><a href="https://calypsotapia.github.io/change-load-map/"><img src="https://calypsotapia.github.io/change-load-map/images/banner.png" alt="Change Load Map. See who your changes land on, before you set the date." width="100%"></a></h1>

**See how your planned changes add up for each audience, so you can decide what to move and what to keep.**

### [Open the map](https://calypsotapia.github.io/change-load-map/)

[See it work](#see-it-work) | [The approach](#the-approach) | [What it checks](#what-it-checks) | [Use your own plan](#use-it-with-your-own-plan)

If you're leading change, you're weighing a lot of decisions at once: what launches, when, who needs to know and who needs training. Each date can look reasonable by itself. It's much harder to see that one group has three changes to learn right before its biggest deadline.

This map puts your changes, deadlines and closures in one place and organizes them by the people affected, so you and your partners have something specific to talk through.

## See it work

In this sample plan, department admins have three changes in 22 days, right before grant reports are due. Moving one of them by 11 days clears all three warnings.

<img src="https://calypsotapia.github.io/change-load-map/images/move-a-date.gif" alt="The budget report redesign moves from March 22 to April 2. The headline changes from Department admins: 3 changes in 22 days, to Every group is within the limit you set, and the warnings go from three to none." width="100%">

## The approach

The map supports one part of a larger process. Here's how I work through a change, and where the map fits.

| Step | How I work | Where the map helps |
|---|---|---|
| **Listen** | Start with the root of the problem: how the people and systems connect today, and whether that's working well. | Shows what the people receiving the changes see, which is all of the launches together. |
| **Sort** | Compare how things work now with the ideal, then decide what can be built within your constraints. | Puts every planned change in one view. |
| **Time it** | Fit the calendar, the people and the time they have, with clear communication and buy-in. | Checks for crowded stretches, tight deadlines and closures. |
| **Equip** | Leave people with documentation and a process they can repeat without you. | Keeps the plan in a plain list, with every rule written out. |
| **Check** | Define success on day one, measure along the way and come back to it at the end. | Counts the warnings you started with and the ones you have now. |

## What it checks

| Warning | When it appears | What you can adjust |
|---|---|---|
| **Too many changes** | A group gets more than 2 changes inside 30 days | Both numbers |
| **Close to a deadline** | A change lands less than 14 days before that group's deadline | The number of days |
| **During a closure** | A change lands while the organization is closed | The closure dates |

When it suggests a date, it's the closest weekday that resolves that change's warnings without creating a new one for anyone else.

> [!TIP]
> These limits are starting points, not research findings. The people living with the changes know their capacity best, so set the limits with them.

## Use it with your own plan

1. **Make a list** like [sample.csv](sample.csv). It opens in Excel.
2. **Open it on the [map](https://calypsotapia.github.io/change-load-map/)**, under "Use it with your own plan."
3. **Move dates**, then copy a link to share the result.

Each line is a change, a deadline or a closure:

```csv
type,name,date,end,audiences
change,New expense categories,2027-03-01,,Department admins
deadline,Grant reports due,2027-04-01,,Department admins; Budget managers
closed,Spring break,2027-04-05,2027-04-09,
```

> [!NOTE]
> Your list stays in your browser. A link you share carries the whole plan inside it, so anyone who has the link can read it. Leave out anything private.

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
