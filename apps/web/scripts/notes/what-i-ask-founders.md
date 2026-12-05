Most projects that go wrong were wrong before anyone opened an editor. The fix is cheap: a few honest questions in the first call.

## Who uses it on day one?

Not "users". A name, a role, a Tuesday morning. If we can't picture the first ten people, we're building for nobody.

## What happens today instead?

There is always a current solution, usually a spreadsheet and a WhatsApp group. Your product competes with that, not with other startups.

> The best scope document I ever got was a photo of a whiteboard and the sentence "make this stop happening".

## What can we leave out?

I write a cut list next to the feature list. Things on it aren't rejected, just not first. Here's how a cut list looks in the repo:

```ts
// scope.ts: the first version ships with exactly these
export const v1 = ['signup', 'create-booking', 'whatsapp-reminder'];
export const later = ['payments', 'reports', 'multi-clinic'];
```

The `later` list is a promise, not a graveyard.

![A scope board with v1 and later columns (placeholder)](/seed/shot-project-one.webp "The scope board for OpsDesk after the first call.")

## How will we know it worked?

One number, agreed before building. Hours saved, bookings made, fees collected. It keeps every later decision honest.
