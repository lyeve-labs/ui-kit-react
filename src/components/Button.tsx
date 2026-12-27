import type { ComponentPropsWithRef, MouseEvent, ReactNode, Ref } from 'react';
import { safeHref } from '../internal/href.js';
import { Spinner } from '../internal/Spinner.js';
import { TOUCH_GROW } from '../internal/touch.js';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline' | 'violet';
type Size = 'sm' | 'md' | 'lg' | 'icon';

type Forwarded = Omit<
  ComponentPropsWithRef<'button'> & ComponentPropsWithRef<'a'>,
  'type' | 'href' | 'disabled' | 'className' | 'onClick' | 'children'
>;

export interface ButtonProps extends Forwarded {
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  type?: 'button' | 'submit' | 'reset';
  /** Draws a link instead of a button. */
  href?: string;
  full?: boolean;
  className?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  children: ReactNode;
}

// A forced colors scheme replaces a filled button's fill with the canvas, so
// it draws an outline there or the button reads as loose text.
const FILLED_EDGE =
  'forced-colors:outline-solid forced-colors:outline-1 forced-colors:-outline-offset-1 ' +
  'forced-colors:outline-[color:ButtonText] forced-colors:disabled:outline-[color:GrayText] ' +
  'forced-colors:aria-disabled:outline-[color:GrayText]';

// A button that refuses the press, disabled or loading, answers neither the
// pointer nor a held press, so every hover and pressed step waits for both
// not-disabled and not-aria-disabled. A ghost button that toggles something
// carries aria-pressed, and its border then carries the state.

const variants: Record<Variant, string> = {
  primary:
    'bg-brand bg-lift bg-origin-border text-ink border border-transparent not-disabled:not-aria-disabled:hover:bg-brand-light ' +
    `not-disabled:not-aria-disabled:active:bg-brand-deep inset-shadow-bevel shadow-raised ${FILLED_EDGE}`,
  violet: `bg-violet text-ink not-disabled:not-aria-disabled:hover:brightness-110 not-disabled:not-aria-disabled:active:brightness-90 border border-transparent inset-shadow-bevel shadow-raised ${FILLED_EDGE}`,
  secondary:
    'bg-surface-2 text-fg border border-line not-disabled:not-aria-disabled:hover:bg-line not-disabled:not-aria-disabled:active:bg-line-strong/30 inset-shadow-highlight shadow-raised',
  danger: `bg-danger text-ink not-disabled:not-aria-disabled:hover:brightness-110 not-disabled:not-aria-disabled:active:brightness-90 border border-transparent inset-shadow-bevel shadow-raised ${FILLED_EDGE}`,
  ghost:
    'text-muted border border-transparent not-disabled:not-aria-disabled:hover:bg-surface-2 not-disabled:not-aria-disabled:hover:text-fg not-disabled:not-aria-disabled:active:bg-line not-disabled:not-aria-disabled:active:text-fg ' +
    'aria-pressed:border-line-strong aria-pressed:bg-surface-2 aria-pressed:text-fg',
  outline:
    'border border-line text-fg not-disabled:not-aria-disabled:hover:border-brand not-disabled:not-aria-disabled:hover:text-brand not-disabled:not-aria-disabled:active:bg-brand/10',
};

const sizes: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm gap-1.5 rounded-md',
  md: 'px-4 py-2 text-sm gap-2 rounded-lg',
  lg: 'px-5 py-2.5 text-base gap-2 rounded-lg',
  icon: 'p-1.75 rounded-lg',
};

/** A button, or a link drawn as one when given an `href`. */
export function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  type = 'button',
  href,
  full = false,
  className = '',
  onClick,
  children,
  ref,
  ...rest
}: ButtonProps) {
  // A loading button stays enabled and is marked aria-disabled, so it draws
  // the way a disabled one does. Forced colors do nothing for aria-disabled,
  // so the label and the border take GrayText there.
  const cls =
    `inline-flex items-center justify-center font-medium whitespace-nowrap ` +
    `transition-colors ` +
    `disabled:opacity-50 disabled:cursor-not-allowed aria-disabled:opacity-50 ` +
    `aria-disabled:cursor-not-allowed forced-colors:aria-disabled:text-[color:GrayText] ` +
    `forced-colors:aria-disabled:border-[color:GrayText] select-none ${TOUCH_GROW} ` +
    `${full ? 'w-full' : ''} ${variants[variant]} ${sizes[size]} ${className}`;

  // Loading is not disabled. A browser moves focus off a control that turns
  // disabled or loses its href, so a loading control keeps both and refuses
  // the click instead. The guard listens on the element, as the kit's does:
  // React delegates onClick to the root, so an ancestor that stopped the
  // click on its way up kept a delegated guard from running and the form
  // submitted again. A ref callback attaches it rather than an effect, which
  // a server component cannot run.
  const inert = disabled || loading;
  const guard = loading
    ? (node: HTMLElement | null) => {
        if (!node) return;
        const refuse = (e: Event) => e.preventDefault();
        node.addEventListener('click', refuse);
        const forwarded = assign(ref, node);
        return () => {
          node.removeEventListener('click', refuse);
          if (typeof forwarded === 'function') forwarded();
          else assign(ref, null);
        };
      }
    : ref;
  const press = inert ? undefined : onClick;

  // The spinner draws over the label, which keeps its box and fades, so a
  // button that starts loading keeps its width and height.
  const content = (
    <span className="grid min-w-0 grow grid-cols-[minmax(0,1fr)] gap-[inherit] [justify-content:inherit]">
      <span
        className={`[grid-area:1/1] inline-flex min-w-0 items-center gap-[inherit] [justify-content:inherit] transition-opacity ${loading ? 'opacity-0' : ''}`}
      >
        {children}
      </span>
      {loading && (
        <span className="[grid-area:1/1] grid place-items-center">
          <Spinner size={size === 'lg' ? 16 : 14} />
        </span>
      )}
    </span>
  );

  if (href) {
    // An anchor has no disabled state, so a disabled link drops its href,
    // which takes it out of the tab order and stops activation.
    return (
      <a
        href={disabled ? undefined : safeHref(href)}
        className={`${cls} ${inert ? 'pointer-events-none opacity-50' : ''}`}
        aria-disabled={inert ? 'true' : undefined}
        aria-busy={loading ? 'true' : undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={press}
        ref={guard as Ref<HTMLAnchorElement>}
        {...rest}
      >
        {content}
      </a>
    );
  }
  return (
    <button
      type={type}
      disabled={disabled}
      aria-disabled={loading ? 'true' : undefined}
      aria-busy={loading ? 'true' : undefined}
      onClick={press}
      ref={guard as Ref<HTMLButtonElement>}
      className={cls}
      {...rest}
    >
      {content}
    </button>
  );
}

/** Hands the element to the consumer's ref, returning a callback ref's cleanup. */
function assign<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') return ref(value);
  if (ref) ref.current = value;
}
