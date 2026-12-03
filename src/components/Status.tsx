import type { ReactNode } from 'react';
import { Button } from './Button.js';
import { iconForName, NamedIcon } from './Icon.js';
import { cx, Glyph } from './internal.js';

export interface ToastProps {
    readonly kind: 'success' | 'error' | 'info';
    readonly message: ReactNode;
    /** One follow-up the person may want ("Undo", "Open"). */
    readonly action?: { readonly label: ReactNode; readonly onAction: () => void };
    readonly onDismiss?: () => void;
    /** The dismiss button's name, in the app's language ("Dismiss"). */
    readonly dismissLabel?: string;
}

/**
 * A short report of what happened (contract component `toast`: success, error, info, with-action). An error is said
 * assertively (role=alert); the others politely (role=status). Placement and timing are the page's (ToastRegion).
 */
export function Toast({ kind, message, action, onDismiss, dismissLabel = 'Dismiss' }: ToastProps): ReactNode {
    return (
        <div className={cx('cms-toast', `cms-toast--${kind}`)} role={kind === 'error' ? 'alert' : 'status'}>
            <Glyph name={kind === 'success' ? 'check' : kind === 'error' ? 'warning' : 'info'} />
            <span className="cms-toast__message">{message}</span>
            {action ? <Button className="cms-toast__action" onClick={action.onAction}>{action.label}</Button> : null}
            {onDismiss ? (
                <button type="button" className="cms-icon-button" aria-label={dismissLabel} onClick={onDismiss}><Glyph name="close" /></button>
            ) : null}
        </div>
    );
}

/** Where toasts stack: a fixed corner of the page. */
export function ToastRegion({ children }: { readonly children: ReactNode }): ReactNode {
    return <div className="cms-toast-region">{children}</div>;
}

export interface LoadingProps {
    /** What is being read ("Loading messages"): never a bare spinner. */
    readonly what: ReactNode;
    /** inline: beside other content; block: in place of a whole region. */
    readonly layout?: 'inline' | 'block';
}

/** Something is being read, and says what (contract component `loading`: inline, block). */
export function Loading({ what, layout = 'inline' }: LoadingProps): ReactNode {
    return (
        <div className={cx('cms-loading', `cms-loading--${layout}`)} role="status" aria-live="polite">
            <Glyph name="spinner" />
            <span>{what}</span>
        </div>
    );
}

export interface EmptyStateProps {
    readonly title: ReactNode;
    /** Why there is nothing, and what would bring something. */
    readonly hint?: ReactNode;
    readonly action?: ReactNode;
    /** An icon name from the icon list (as the server's nodes name them), drawn above the title, decorative. */
    readonly icon?: string;
}

/**
 * Nothing to show, and why; optionally what to do (contract component `empty-state`: default, with-action). Drawn as the
 * state component's empty state at page size: centred both ways in the free area it fills, as `State` draws it.
 */
export function EmptyState({ title, hint, action, icon }: EmptyStateProps): ReactNode {
    return (
        <div className="cms-state cms-state--empty cms-state--page" role="status" aria-live="polite" data-kind="empty">
            {icon !== undefined && iconForName(icon) !== null ? <span className="cms-state__icon" aria-hidden="true"><NamedIcon name={icon} size={32} /></span> : null}
            <span className="cms-state__text">
                <span className="cms-state__title">{title}</span>
                {hint != null ? <span className="cms-state__description">{hint}</span> : null}
            </span>
            {action != null ? <div className="cms-state__action">{action}</div> : null}
        </div>
    );
}

export interface ErrorBannerProps {
    /** Why the read failed, in the person's words -- the server's own words when it gave them. */
    readonly message: ReactNode;
    /** Offered only when trying again can help (a timeout, a network failure), never for a refusal. */
    readonly onRetry?: () => void;
    /** The retry button's words, in the app's language ("Try again"). */
    readonly retryLabel?: string;
}

/** A read failed; says why, offers retry when retrying can help (contract component `error-banner`: default, with-retry). */
export function ErrorBanner({ message, onRetry, retryLabel = 'Try again' }: ErrorBannerProps): ReactNode {
    return (
        <div className="cms-error-banner" role="alert">
            <Glyph name="warning" />
            <span className="cms-error-banner__message">{message}</span>
            {onRetry ? <Button onClick={onRetry}>{retryLabel}</Button> : null}
        </div>
    );
}
