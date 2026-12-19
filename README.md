# ui-kit-react

React components drawn from [ui-kit](https://github.com/lyeve-labs/ui-kit),
the Svelte 5 component library behind LyEve. Each component renders the same
markup and classes as its Svelte original, so the kit's compiled stylesheet,
`site.css`, styles a React page the way it styles a Svelte one.

It ports the twenty components a page for visitors draws with:

- Layout: Section, Columns, Prose, NavBar and Footer
- Content: SectionHeading, Card, Badge, Image, Quote, Gallery, Accordion and
  AccordionItem
- Forms: Field, Label, Input, Textarea, Checkbox, FormMessage and Button

## Install

The package is not on npm yet, so build it from source. You need Node 24 or
newer and pnpm 11.

1. Clone this repository and run `pnpm install` in it.
2. Run `pnpm build`. It writes `dist/index.js`, `dist/index.d.ts` and
   `dist/site.css`, and ends with publint's `All good!`.
3. Run `pnpm pack`. It writes `lyeve-labs-ui-kit-react-0.1.0.tgz`.
4. In your app, run `pnpm add <path-to>/lyeve-labs-ui-kit-react-0.1.0.tgz`.

## Use

```tsx
import { Button, Section } from '@lyeve-labs/ui-kit-react';
import '@lyeve-labs/ui-kit-react/site.css';

export function Hero() {
  return (
    <Section label="Welcome" intro={<h1>Northwind</h1>}>
      <Button href="/start">Start</Button>
    </Section>
  );
}
```

Every component renders on the server and needs no script. None uses state,
an effect or context, so each one works as a React Server Component with no
`"use client"`. The one exception is a Button with `loading` set: it refuses
the press with a listener it attaches in the browser, so render a loading
Button from a client component. A handler such as `onClick` or `onChange`
is a function, so pass it from a client component too. The ids a component
generates come from `useId`. A page put together from several server
renders gives each render its own `identifierPrefix`, or two accordions on it
share a name.

React 19 is a peer dependency. The package has no runtime dependencies.

## Differences from the Svelte originals

Props keep the original names and defaults, except where React spells an
attribute its own way: `className` for `class`, `htmlFor` for `for`,
`maxLength`, `readOnly`, `onClick` and `onKeyDown`. A snippet becomes a prop
holding nodes, and Field's child is a function that receives the ids the
control must carry.

A Svelte control binds its value two ways. Here `value` or `checked` is the
starting state, and passing `onChange` as well makes the control controlled.
Textarea's `oninput` is `onChange`, which React fires at each keystroke.

Accordion hands its shared name to each item as a prop, so the items are its
direct children.

React hoists a preload hint for each image that is not lazy into the
document head, which the Svelte originals do not write.

### Left out

These need the kit's client machinery, and a control renders as it does
with none of it around:

- Button's `hint`, the tooltip that repeats an icon button's `aria-label`
- the form assistant wiring in Input, Textarea and Checkbox: the suggested
  value's tag, border and accept and reject buttons. `noAI` still marks the
  control `data-no-ai`.
- Checkbox's guard that puts a disabled box back after a scripted change,
  and the `indeterminate` property set on the input in the browser. The
  server writes the attribute, and `aria-checked` and the drawn mark carry
  the mixed state.
- FormMessage's two-frame wait before its text appears, which makes a
  screen reader read a message mounted after a submit. Here the text is
  there from the first render.

## Tests

A parity test renders a corpus of cases through each Svelte original from
the published kit and through its port. It compares the two HTML strings
after a normalization that forgives only what a browser and a reader cannot
tell apart:

- comments and whitespace-only text are dropped
- attributes, class tokens and style declarations are sorted
- a boolean attribute takes one spelling
- generated ids are renamed by first appearance

Run the checks, the tests and the build:

```sh
pnpm check && pnpm test && pnpm build
```

## Branches

`main` holds tagged releases, and `dev` is where work lands. Branch from
`dev` and open pull requests against `dev`. Both branches take merge commits
only.

## License

MIT, see [LICENSE](LICENSE).
