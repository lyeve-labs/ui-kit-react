// @vitest-environment jsdom

import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from '../src/index.js';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mounted: (() => void)[] = [];

afterEach(() => {
  for (const unmount of mounted.splice(0)) unmount();
});

// The wall is a native listener on an ancestor that stops the click on its
// way up, before it reaches the root React listens on.
function mount(ui: ReactNode, wall = false) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  act(() => root.render(ui));
  if (wall) container.querySelector('[data-wall]')!.addEventListener('click', (e) => e.stopPropagation());
  mounted.push(() => {
    act(() => root.unmount());
    container.remove();
  });
  return container;
}

function form(loading: boolean, onClick?: () => void) {
  return (
    <form>
      <div data-wall>
        <Button type="submit" loading={loading} onClick={onClick}>
          Save
        </Button>
      </div>
    </form>
  );
}

describe('Button', () => {
  it('refuses a loading submit when an ancestor stops the click on its way up', () => {
    const container = mount(form(true), true);
    const submit = vi.fn((e: Event) => e.preventDefault());
    container.querySelector('form')!.addEventListener('submit', submit);

    container.querySelector('button')!.click();

    expect(submit).not.toHaveBeenCalled();
  });

  it('runs the onClick of a button that is not loading', () => {
    const onClick = vi.fn();
    const container = mount(<Button onClick={onClick}>Save</Button>);
    container.querySelector('button')!.click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('runs no onClick on a loading button', () => {
    const onClick = vi.fn();
    const container = mount(form(true, onClick));
    container.querySelector('button')!.click();
    expect(onClick).not.toHaveBeenCalled();
  });
});
