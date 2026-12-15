import { StrictMode, useEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/fonts/inter.css';
import '../src/tokens/coolms-tokens.css';
import '../src/kit.css';
import './workspace.css';
import {
    PeriodField,
    TextField,
    AppShell,
    Avatar,
    Badge,
    Button,
    Column,
    PaneToolbar,
    SectionHeader,
    type SectionAction,
    CallBar,
    CallPanel,
    ChatBubble,
    Composer,
    EmptyState,
    Icon,
    IncomingCall,
    List,
    ListHead,
    MailRow,
    ScreenShell,
    Notification,
    SearchField,
    SignInForm,
    SignInLayout,
    SplitPanes,
    type RailItem,
    FilePicker,
    FilePickerDenied,
    FileViewer,
    type FilePickerEntry,
    type FilePickerLabels,
    type FilePickerPage,
    State,
} from '../src';

/** The demo's pages, one per mockup, by the address's hash; the theme by `?theme=dark`. */
type Page = 'mail' | 'chat' | 'calls' | 'signin' | 'viewer' | 'state' | 'picker' | 'notifications' | 'shell' | 'headers' | 'period';

const RAIL: readonly RailItem[] = [
    { id: 'mail', label: 'Mail', icon: 'mail', href: '#mail', badge: { count: 12, label: '12 unread' } },
    { id: 'chat', label: 'Chat', icon: 'chat', href: '#chat', badge: { count: 3, label: '3 unread' } },
    { id: 'calls', label: 'Calls', icon: 'phone', href: '#calls' },
];

function Shell({ active, children }: { active: Page; children: ReactNode }): ReactNode {
    const [query, setQuery] = useState('');
    return (
        <AppShell
            product={<>CoolMS <span style={{ fontWeight: 400, color: 'var(--cms-text-body)' }}>Workspace</span></>}
            mark="C"
            rail={RAIL}
            active={active}
            server={<button type="button" className="cms-server-switch" aria-label="Server: demo.coolms.com. Switch server"><Icon name="server" size={18} />demo.coolms.com<Icon name="chevron-down" size={16} /></button>}
            search={<SearchField label="Search" placeholder="Search mail, chats, people and files" value={query} onChange={setQuery} />}
            account={<>
                <button type="button" className="cms-icon-button" aria-label="Notifications"><Icon name="bell" /></button>
                <Avatar name="Ada Lovelace" presence="online" size={40} />
            </>}
        >
            {children}
        </AppShell>
    );
}

const MAIL = [
    { from: 'Anna Kowalska', subject: 'Partner demo on Thursday', preview: 'Can we walk through the Workspace and installing a module?', time: '09:42', unread: true, hasAttachment: true },
    { from: 'Tomasz Wójcik', subject: 'Re: Warsaw office lease', preview: 'The landlord sent the final version. Two clauses changed.', time: '08:15', unread: true, hasAttachment: true },
    { from: 'CoolMS Notifications', subject: 'Your access to Workspace is ready', preview: 'Sign in at demo.coolms.com/workspace, or add the server in the app.', time: '07:30' },
    { from: 'Olga Lis', subject: 'Design review: Workspace UI kit', preview: 'Buttons, fields, lists and the call panel are ready for review.', time: 'Yesterday', hasAttachment: true },
    { from: 'Pavel Sidorov', subject: 'Invoice draft for October', preview: 'Please check the hours before I send it.', time: 'Yesterday', hasAttachment: true },
    { from: 'Marek Nowak', subject: 'Lunch next week?', preview: 'I will be in Warsaw on Tuesday and Wednesday.', time: 'Mon' },
];

const MAIL_FILTER = { label: 'Show', defaultValue: 'all', options: [{ id: 'all', label: 'All' }, { id: 'unread', label: 'Unread' }, { id: 'files', label: 'Attachments' }] };
const CHAT_FILTER = { label: 'Show', defaultValue: 'all', options: [{ id: 'all', label: 'All' }, { id: 'direct', label: 'Direct' }, { id: 'groups', label: 'Groups' }] };

/** The list's select-all box, as a touch target. */
function SelectAll(): ReactNode {
    return <button type="button" role="checkbox" aria-checked="false" aria-label="Select all" className="ws-square"><Icon name="check" size={18} /></button>;
}

/** Mail's place, from the address: the folders, the list (`#mail`), or one message (`#mail/<n>`). */
function MailPage({ sub }: { readonly sub: string }): ReactNode {
    const [filter, setFilter] = useState('all');
    const [reply, setReply] = useState('');
    const opened = /^\d+$/.test(sub) && Number(sub) < MAIL.length ? Number(sub) : null;
    const active = sub === 'folders' ? 0 : opened === null ? 1 : 2;
    const back = active === 2 ? { label: 'Inbox', href: '#mail' } : active === 1 ? { label: 'Folders', href: '#mail/folders' } : undefined;
    const folders: Array<[string, string, number?]> = [['inbox', 'Inbox', 12], ['star', 'Starred'], ['important', 'Important'], ['send', 'Sent'], ['file', 'Drafts', 2], ['archive', 'Archive'], ['info', 'Spam'], ['trash', 'Trash']];
    const message = opened === null ? null : MAIL[opened]!;
    return (
        <Shell active="mail">
            <SplitPanes active={active} {...(back ? { back } : {})} panes={[
                {
                    label: 'Folders',
                    content: (
                        <div className="ws-folders">
                            <button type="button" className="cms-button cms-button--chrome ws-compose"><Icon name="pencil" size={18} />Compose</button>
                            <div className="ws-mailbox">
                                <Avatar name="Work mail" size={36} />
                                <span className="ws-mailbox__name"><strong>Work mail</strong><span className="ws-mailbox__address">ada@example.com</span></span>
                                <Icon name="chevron-down" size={18} />
                            </div>
                            <ul className="ws-navlist">
                                {folders.map(([icon, name, count]) => (
                                    <li key={name}>
                                        <a href="#mail" aria-current={name === 'Inbox' ? 'page' : undefined}>
                                            <Icon name={icon as 'inbox'} />{name}{count ? <span className="ws-navlist__count">{count}</span> : null}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                            <hr className="ws-divider" />
                            <ul className="ws-navlist" aria-label="Folders">
                                <li>
                                    <a href="#mail"><Icon name="folder" />Partners<span className="ws-navlist__count">3</span></a>
                                    <ul className="ws-navlist ws-navlist--nested">
                                        <li><a href="#mail"><Icon name="folder" size={18} />Demo requests</a></li>
                                    </ul>
                                </li>
                                <li>
                                    <a href="#mail"><Icon name="folder" />Finance</a>
                                    <ul className="ws-navlist ws-navlist--nested">
                                        <li><a href="#mail"><Icon name="folder" size={18} />Invoices</a></li>
                                    </ul>
                                </li>
                                <li><a href="#mail"><Icon name="folder" />Projects</a></li>
                                <li><a href="#mail"><Icon name="plus" />New folder</a></li>
                            </ul>
                        </div>
                    ),
                },
                {
                    label: 'Messages',
                    content: (
                        <>
                            <PaneToolbar
                                label="Message list actions"
                                moreLabel="More actions"
                                actions={[{ id: 'refresh', icon: 'arrow-clockwise', label: 'Refresh', group: 'list' }]}
                                onAction={() => undefined}
                                status="Synced at 09:42"
                            />
                            <ListHead leading={<SelectAll />} name="Inbox" filter={{ ...MAIL_FILTER, value: filter, onChange: setFilter }} />
                            {MAIL.map((m, i) => <MailRow key={m.subject} {...m} selected={i === opened} onOpen={() => { location.hash = `mail/${String(i)}`; }} />)}
                        </>
                    ),
                },
                {
                    label: 'Message',
                    content: message === null ? <EmptyState title="No message open" hint="Choose a message in the list to read it." /> : (
                        <article className="ws-reader">
                            <PaneToolbar
                                label="Message actions"
                                moreLabel="More actions"
                                actions={[
                                    { id: 'reply', icon: 'reply', label: 'Reply', group: 'answer' },
                                    { id: 'forward', icon: 'forward', label: 'Forward', group: 'answer' },
                                    { id: 'archive', icon: 'archive', label: 'Archive', group: 'remove' },
                                    { id: 'delete', icon: 'trash', label: 'Delete', group: 'remove', danger: true },
                                    { id: 'mark-unread', icon: 'envelope', label: 'Mark unread', group: 'mark', overflow: 3 },
                                    { id: 'star', icon: 'star', label: 'Star', group: 'mark', overflow: 1 },
                                    { id: 'move', icon: 'folder-symlink', label: 'Move', group: 'mark', overflow: 2 },
                                ]}
                                onAction={() => undefined}
                            />
                            <div className="ws-message">
                                <h1>{message.subject}</h1>
                                <div className="ws-sender">
                                    <Avatar name={message.from} size={48} />
                                    <div className="ws-sender__who"><strong>{message.from}</strong> <span className="ws-sender__to">&lt;anna@example.com&gt;</span><br /><span className="ws-sender__to">to me, Tomasz Wójcik</span></div>
                                    <span className="ws-sender__time">Today, {message.time}</span>
                                    <button type="button" className="ws-square" aria-label="Reply"><Icon name="reply" /></button>
                                </div>
                                <p className="ws-body">Hi Ada,<br /><br />Can we walk through the Workspace and installing a module from the admin on Thursday? I have put a draft agenda below. Tomasz will join for the second half.<br /><br />Draft agenda:</p>
                                <ol className="ws-body"><li>Workspace: mail, chat and calls</li><li>Installing a module from the admin</li><li>Questions and next steps</li></ol>
                                <p className="ws-body">Thanks,<br />Anna</p>
                                <a className="ws-file" href="#mail"><span className="ws-file__type">PDF</span><span><strong>demo-agenda.pdf</strong><br /><span className="ws-file__meta">PDF document</span></span></a>
                                <div className="ws-reply">
                                    <Composer variant="reply" label={`Quick reply to ${message.from}`} placeholder="Write a reply" value={reply} onChange={setReply} onSend={() => setReply('')} leading={<Button icon={<Icon name="paperclip" />}>Attach files</Button>} />
                                </div>
                            </div>
                        </article>
                    ),
                },
            ]} />
        </Shell>
    );
}

const CHATS = [
    { name: 'Anna Kowalska', last: 'See you on Thursday then.', time: '10:05', unread: 2, online: true },
    { name: 'Product team', last: 'Olga: the call panel is ready for review', time: '09:58', unread: 1 },
    { name: 'Tomasz Wójcik', last: 'Sent the lease, see clause 7', time: '08:20', online: true },
    { name: 'Partners', last: 'Marek: the agenda works for me', time: 'Yesterday' },
    { name: 'Pavel Sidorov', last: 'Thanks!', time: 'Yesterday' },
    { name: 'Olga Lis', last: 'I will share the mockups tonight', time: 'Mon' },
];

/** Chat's place, from the address: the conversations (`#chat`) or one of them (`#chat/<n>`). */
function ChatPage({ sub }: { readonly sub: string }): ReactNode {
    const [filter, setFilter] = useState('direct');
    const [text, setText] = useState('');
    const opened = /^\d+$/.test(sub) && Number(sub) < CHATS.length ? Number(sub) : null;
    return (
        <Shell active="chat">
            <SplitPanes active={opened === null ? 0 : 1} {...(opened === null ? {} : { back: { label: 'Chats', href: '#chat' } })} panes={[
                {
                    label: 'Conversations',
                    content: (
                        <Column head={<>
                            <div className="ws-listhead">
                                <h1>Chat</h1>
                                <button type="button" className="cms-button cms-button--chrome" aria-label="New conversation"><Icon name="plus" /></button>
                            </div>
                            <ListHead name="Conversations with people and groups of every project" filter={{ ...CHAT_FILTER, value: filter, onChange: setFilter }} />
                        </>}>
                            <div className="ws-chatlist">
                                {CHATS.map((c, i) => (
                                    <button key={c.name} type="button" className="ws-chatrow" aria-current={i === opened ? 'true' : undefined} onClick={() => { location.hash = `chat/${String(i)}`; }}>
                                        <Avatar name={c.name} size={44} presence={c.online ? 'online' : undefined} />
                                        <span className="ws-chatrow__body">
                                            <span className="ws-chatrow__line"><span className="ws-chatrow__name">{c.name}</span><span className="ws-chatrow__time">{c.time}</span></span>
                                            <span className="ws-chatrow__line"><span className="ws-chatrow__last">{c.last}</span>{c.unread ? <Badge count={c.unread} label={`${c.unread} unread`} /> : null}</span>
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </Column>
                    ),
                },
                {
                    label: 'Conversation',
                    content: opened === null ? <EmptyState title="No conversation open" hint="Choose a conversation to read and reply." /> : (
                        <div className="ws-convo">
                            <div className="ws-convo__head">
                                <Avatar name={CHATS[opened]!.name} size={44} presence={CHATS[opened]!.online ? 'online' : undefined} />
                                <div className="ws-convo__who"><strong>{CHATS[opened]!.name}</strong><br />{CHATS[opened]!.online ? <span className="ws-online">Online</span> : null}</div>
                                <button type="button" className="cms-button cms-button--chrome"><Icon name="phone" size={18} />Call</button>
                                <button type="button" className="ws-square" aria-label="Video call"><Icon name="video" /></button>
                                <button type="button" className="ws-square" aria-label="About this conversation"><Icon name="info" /></button>
                            </div>
                            <div className="ws-convo__messages" role="log" aria-label="Messages">
                                <span className="ws-day">Today</span>
                                <ChatBubble direction="in" time="09:51">Morning! Did you get my email about Thursday?</ChatBubble>
                                <ChatBubble direction="out" time="09:53" read>Yes, the agenda looks good. Let&apos;s add ten minutes for the mobile app.</ChatBubble>
                                <ChatBubble direction="in" time="09:55">Great. Can you also show a call between the browser and a phone?</ChatBubble>
                                <ChatBubble direction="out" time="09:57" read>Sure, that works on the demo now.</ChatBubble>
                                <ChatBubble direction="in" time="10:05">See you on Thursday then.</ChatBubble>
                            </div>
                            <Composer label={`Message ${CHATS[opened]!.name}`} placeholder={`Message ${CHATS[opened]!.name}`} value={text} onChange={setText} onSend={() => setText('')} onAttach={() => undefined} />
                        </div>
                    ),
                },
            ]} />
        </Shell>
    );
}

function CallsPage(): ReactNode {
    const [muted, setMuted] = useState(false);
    const [speaker, setSpeaker] = useState(true);
    return (
        <div className="ws-calls">
            <section aria-labelledby="incoming"><h2 id="incoming">Incoming</h2>
                <IncomingCall name="Anna Kowalska" media="audio" onAccept={() => undefined} onDecline={() => undefined} />
            </section>
            <section aria-labelledby="progress"><h2 id="progress">In progress</h2>
                <CallPanel name="Anna Kowalska" duration="04:12" connection="good" you={{ name: 'Ada Lovelace', speaking: true }} muted={muted} speaker={speaker}
                    onToggleMute={() => setMuted(m => !m)} onToggleSpeaker={() => setSpeaker(s => !s)} onAddPerson={() => undefined} onChat={() => undefined} onHangUp={() => undefined} />
            </section>
            <section className="ws-calls__bar" aria-labelledby="bar"><h2 id="bar">While you work in another section</h2>
                <CallBar name="Anna Kowalska" duration="04:12" muted={muted} onToggleMute={() => setMuted(m => !m)} onReturn={() => undefined} onHangUp={() => undefined} />
            </section>
        </div>
    );
}

function SignInPage(): ReactNode {
    return (
        <SignInLayout mark="C" product="CoolMS" headline="One sign-in for Admin and Workspace" lead="Mail, chat, calls and documents in one place, on the web and on your phone."
            features={[{ icon: 'mail', label: 'Mail' }, { icon: 'chat', label: 'Chat' }, { icon: 'phone', label: 'Calls' }, { icon: 'file', label: 'Documents' }]}>
            <SignInForm server="demo.coolms.com" onSubmit={() => undefined} forgotHref="#signin" createHref="#signin" />
        </SignInLayout>
    );
}

/**
 * An event's form with its period field, the picker opened on load so the screen shows it as a person sees it. `#period/clipped`
 * puts the form in a short box that clips and scrolls, at the foot of the screen, as a dialog's body is: the picker must still show whole.
 */
function PeriodPage({ sub }: { sub: string }): ReactNode {
    const form = useRef<HTMLDivElement>(null);
    const [title, setTitle] = useState('Partner demo');
    const [period, setPeriod] = useState({ start: '2026-11-09T10:00:00', end: '2026-11-11T11:00:00', allDay: false });
    useEffect(() => {
        form.current?.querySelector<HTMLButtonElement>('.cms-period__field')?.click();
    }, []);
    const fields = (
        <>
            <TextField label="Title" value={title} onChange={setTitle} />
            <PeriodField label="When" value={period} onChange={setPeriod} now={() => new Date('2026-11-10T09:00:00Z')}
                profile={{ dateFormat: 'd MMM yyyy', timeFormat: '24h', timeZone: 'Europe/Berlin' }} />
        </>
    );
    if (sub === 'clipped') {
        return (
            <main ref={form} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100vh', boxSizing: 'border-box', padding: 16 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 560, height: 180, overflow: 'auto', padding: 12, border: '1px solid var(--cms-border)', transform: 'translateZ(0)' }}>
                    {fields}
                </div>
            </main>
        );
    }
    return (
        <main ref={form} style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 16, maxWidth: 560 }}>
            {fields}
        </main>
    );
}

/** The page and the place within it, from the address: `#mail/2` is Mail with its third message open. */
function routeOf(hash: string): { readonly page: Page; readonly sub: string } {
    const [h = '', sub = ''] = hash.replace('#', '').split('/');
    return { page: h === 'chat' || h === 'calls' || h === 'signin' || h === 'viewer' || h === 'state' || h === 'picker' || h === 'notifications' || h === 'shell' || h === 'headers' || h === 'period' ? h : 'mail', sub };
}

/**
 * Section headers giving way (contract `section-header`, width): the same declared head at a wide, a medium and a
 * narrow column, a chat head with a single other action, a button at the row's end, and a head whose actions are
 * refused, one of them pressed so its reason shows.
 */
function HeadersPage(): ReactNode {
    const refused = useRef<HTMLDivElement>(null);
    // A press shows a refused action's reason: pressed once here, so the page shows the drawn reason as a person sees it.
    useEffect(() => {
        refused.current?.querySelector<HTMLButtonElement>('[data-action="import"]')?.click();
    }, []);
    const none = () => undefined;
    const secondary: SectionAction[] = [
        // As the server declares Mail's head: no priority, so the last declared gives way first.
        { id: 'add', label: 'Add mailbox', icon: 'folder-plus', onPress: none },
        { id: 'settings', label: 'Mail settings', icon: 'gear', onPress: none },
        { id: 'import', label: 'Import', icon: 'download', onPress: none },
    ];
    const head = (width: number) => (
        <div key={width} data-header-width={width} style={{ width, maxWidth: '100%', border: '1px solid var(--cms-border)' }}>
            <SectionHeader title="Mail" icon="mail" moreLabel="More actions" description="Your mailboxes"
                primary={{ label: 'Compose', icon: 'pencil', onPress: none }} secondary={secondary} />
        </div>
    );
    return (
        <main style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 16 }}>
            {[880, 520, 300, 180].map(head)}
            {/* A long title: the actions give way before it, and it is cut only once they have. */}
            {[640, 420, 260].map(width => (
                <div key={`long-${width}`} data-header-width={width} style={{ width, maxWidth: '100%', border: '1px solid var(--cms-border)' }}>
                    <SectionHeader title="Lead: Larkwell Meridian Ltd, renewal for 2027" icon="user-check" moreLabel="More actions"
                        primary={{ label: 'Convert', icon: 'check', onPress: none }} secondary={secondary} />
                </div>
            ))}
            <div style={{ width: 360, maxWidth: '100%', border: '1px solid var(--cms-border)' }}>
                <SectionHeader title="Chat" icon="chat" moreLabel="More actions" primary={{ label: 'New chat', icon: 'plus', onPress: none }}
                    secondary={[{ id: 'browse', label: 'Browse channels', icon: 'hash', onPress: none }]} />
            </div>
            {/* In a real pane and column, with no room set aside: the reason must stay inside the column at every width. */}
            <div ref={refused} style={{ height: 260, maxWidth: '100%', border: '1px solid var(--cms-border)' }}>
                <SplitPanes active={0} panes={[
                    {
                        label: 'Mail',
                        content: (
                            <Column head={
                                <SectionHeader title="Mail" icon="mail" moreLabel="More actions"
                                    primary={{ label: 'Compose', icon: 'pencil', onPress: none, offer: { offered: true, locked: false, refusal: 'The mailbox needs a new sign-in.' } }}
                                    secondary={[{ id: 'import', label: 'Import', icon: 'download', onPress: none, offer: { offered: true, locked: false, refusal: 'An import is already running in this mailbox; a second one can start once it has finished.' } }]} />
                            }>
                                <p style={{ margin: 0, padding: 16 }}>Messages</p>
                            </Column>
                        ),
                    },
                    { label: 'Message', content: <p style={{ margin: 0, padding: 16 }}>No message open</p> },
                ]} />
            </div>
        </main>
    );
}

/** The one state component: each kind at a page's size, or all of them in a card and beside text. */
function StatePage({ sub }: { readonly sub: string | undefined }): ReactNode {
    const retry = { label: 'Try again', onAction: () => undefined };
    if (sub === 'loading') return <State kind="loading" title="Reading the messages" placement="page" />;
    if (sub === 'empty') return <State kind="empty" title="Nothing here yet" description="New messages appear in this folder." placement="page" />;
    if (sub === 'error') return <State kind="error" title="The folder could not be read" description="Check the connection, then try again." action={retry} placement="page" />;
    if (sub === 'denied') return <State kind="denied" title="This folder is not yours to read" description="Ask the mailbox's owner for access." placement="page" />;
    return (
        <div style={{ display: 'grid', gap: 16, padding: 16 }}>
            <section style={{ border: '1px solid var(--cms-border)', minHeight: 180, display: 'flex', flexDirection: 'column' }}><State kind="empty" title="No attachments" placement="block" /></section>
            <section style={{ border: '1px solid var(--cms-border)', minHeight: 180, display: 'flex', flexDirection: 'column' }}><State kind="error" title="The list could not be read" action={retry} placement="block" /></section>
            <p>Synced at 12:41 <State kind="loading" title="Syncing" placement="inline" /></p>
            <p>Mail <State kind="error" title="Not synced" description="The server did not answer." placement="inline" /></p>
        </div>
    );
}

/** The notification's states, as a list in a host's panel: unread and read, a row action, a button action, a long body. */
function NotificationsPage(): ReactNode {
    const words = { unreadLabel: 'Unread', expandLabel: 'Show more', collapseLabel: 'Show less' };
    const [read, setRead] = useState<ReadonlySet<string>>(() => new Set(['n3']));
    const reading = (id: string) => () => setRead((before) => new Set(before).add(id));
    const go = () => undefined;
    return (
        <section aria-label="Notifications" style={{ display: 'flex', flexDirection: 'column', maxWidth: 420, padding: 8 }}>
            <Notification title="Missed call" body="Anna Kowalska called you." time="09:42" unread={!read.has('n1')} onRead={reading('n1')} action={{ label: 'Open conversation', presentation: 'row', onAction: go }} leading={<Icon name="phone" size={18} />} {...words} />
            <Notification title="You were mentioned in Product team" body="Olga: @Ada can you check the call panel before Thursday's demo? The agenda is in the shared folder." time="09:30" unread={!read.has('n2')} onRead={reading('n2')} action={{ label: 'Open', presentation: 'button', onAction: go }} leading={<Icon name="chat" size={18} />} {...words} />
            <Notification title="Export finished" body="The October invoices are ready to download." time="Yesterday" unread={!read.has('n3')} onRead={reading('n3')} leading={<Icon name="file" size={18} />} {...words} />
        </section>
    );
}

/**
 * A mailbox at phone width: rows that select by their checkbox, and Compose floating over the list's end. Its bar is the
 * fullest one: the folders, the search, the filter, More, the bell and the avatar; `choice` is the filter's first choice.
 */
function ShellMail({ globals, choice, refused }: { readonly globals: ReactNode; readonly choice: string; readonly refused?: string }): ReactNode {
    const [filter, setFilter] = useState(choice);
    // A refused Compose is pressed once, so the page shows its reason drawn above it.
    useEffect(() => {
        if (refused !== undefined) document.querySelector<HTMLElement>('.cms-screen__primary')?.click();
    }, [refused]);
    const [checked, setChecked] = useState<ReadonlySet<number>>(new Set());
    const rows = [...MAIL, ...MAIL];
    return (
        <div style={{ height: '100vh' }}>
            <ScreenShell title="Inbox" globals={globals} search={{ label: 'Search mail', onOpen: () => undefined }}
                navigation={<button type="button" className="cms-icon-button cms-screen__icon" aria-label="Folders"><Icon name="inbox" /></button>}
                filter={{ ...MAIL_FILTER, value: filter, onChange: setFilter }}
                more={['Add mailbox', 'Mail settings', 'Import'].map(label => ({ id: label, label, offer: { offered: true, locked: false }, onSelect: () => undefined }))}
                primary={{ label: 'Compose', icon: 'pencil', onPress: () => undefined, ...(refused === undefined ? {} : { offer: { offered: true, locked: false, refusal: refused } }) }}>
                {rows.map((m, i) => (
                    <MailRow key={String(i)} {...m} selecting={checked.size > 0} onOpen={() => undefined}
                        check={{ checked: checked.has(i), label: `Select ${m.subject}`, onCheck: () => {
                            const next = new Set(checked);
                            if (!next.delete(i)) next.add(i);
                            setChecked(next);
                        } }} />
                ))}
            </ScreenShell>
        </div>
    );
}

/** The screen shell at phone width: a section's root (chat: the filter, rows, the primary action) and a nested screen (drive). */
function ShellPage({ sub }: { readonly sub: string | undefined }): ReactNode {
    const [filter, setFilter] = useState('all');
    const globals = (
        <>
            <button type="button" className="cms-icon-button cms-screen__icon" aria-label="Notifications"><Icon name="bell" /></button>
            <Avatar name="Ada Lovelace" size={32} connection={{ state: 'connected', label: 'Live updates on' }} />
        </>
    );
    const offer = { offered: true, locked: false } as const;
    if (sub === 'mail') return <ShellMail key={sub} globals={globals} choice="all" />;
    if (sub === 'filtered') return <ShellMail key={sub} globals={globals} choice="unread" />;
    if (sub === 'filter-in-more') return <ShellMail key={sub} globals={globals} choice="files" />;
    if (sub === 'refused') return <ShellMail key={sub} globals={globals} choice="all" refused="Sign in to Work mail again to send from it." />;
    if (sub === 'drive') {
        return (
            <div style={{ height: '100vh' }}>
                <ScreenShell title="Projects" back={{ label: 'Personal', href: '#shell' }} globals={globals} onRefresh={async () => undefined}
                    primary={{ label: 'New', icon: 'plus', menu: [
                        { id: 'upload', label: 'Upload', offer, onSelect: () => undefined },
                        { id: 'new-folder', label: 'New folder', offer, onSelect: () => undefined },
                        { id: 'new-document', label: 'Word document', offer, onSelect: () => undefined },
                    ] }}>
                    <List label="Files" rows={[
                        { id: 'f1', lead: <Icon name="folder" />, primary: 'Designs', secondary: 'Modified 18 Nov' },
                        { id: 'f2', lead: <Icon name="file" />, primary: 'Partner agenda.pdf', secondary: 'Modified 19 Nov', meta: '180 KB' },
                        { id: 'f3', lead: <Icon name="image" />, primary: 'Office.jpg', secondary: 'Modified 12 Nov', meta: '2.3 MB' },
                    ]} />
                </ScreenShell>
            </div>
        );
    }
    return (
        <div style={{ height: '100vh' }}>
            <ScreenShell title="Chat" search={{ label: 'Search chats', onOpen: () => undefined }} globals={globals} onRefresh={async () => undefined}
                filter={{ ...CHAT_FILTER, value: filter, onChange: setFilter }}
                primary={{ label: 'New chat', icon: 'plus', onPress: () => undefined }}>
                <List label="Conversations" rows={[
                    { id: 'c1', lead: <Avatar name="Anna Kowalska" presence="online" size={40} />, primary: 'Anna Kowalska', secondary: 'See you on Thursday then.', meta: '10:05', unread: true, count: 2 },
                    { id: 'c2', lead: <Avatar name="Product team" size={40} />, primary: 'Product team', secondary: 'Olga: the call panel is ready for review', meta: '09:58', unread: true, count: 1 },
                    { id: 'c3', lead: <Avatar name="Former User" deleted size={40} />, primary: 'Former User', secondary: 'Thanks!', meta: 'Yesterday' },
                    { id: 'c4', lead: <Avatar name="Valentina Zagnetova via LinkedIn" presence="busy" size={40} />, primary: 'Valentina Zagnetova', secondary: 'Wants to connect', meta: 'Mon' },
                ]} />
            </ScreenShell>
        </div>
    );
}

/** The file viewer's states, with sample content: what draws a file is the adapter's, so a plain page stands in here. */
function ViewerPage({ sub }: { readonly sub: string | undefined }): ReactNode {
    const action = (label: string, name: 'download' | 'print' | 'open-separately') => ({ label, icon: <Icon name={name} size={18} />, onSelect: () => undefined });
    const actions = [action('Download', 'download'), action('Print', 'print'), action('Open separately', 'open-separately')];
    const pencil = <Icon name="pencil" size={18} />;
    const zoom = (
        <>
            <button type="button" className="cms-viewer__icon" aria-label="Zoom out">−</button>
            <span>100%</span>
            <button type="button" className="cms-viewer__icon" aria-label="Zoom in">+</button>
        </>
    );
    const page = <div style={{ height: '100%', overflow: 'auto', padding: 24 }}><div style={{ background: '#fff', color: '#1a2230', maxWidth: 760, minHeight: 900, margin: '0 auto', padding: 48 }}>A page of the file, drawn by its adapter.</div></div>;
    const close = { closeLabel: 'Close', onClose: () => undefined, moreLabel: 'More' };
    if (sub === 'edit') {
        return <FileViewer {...close} name="lease-agreement-warsaw.docx" badge="DOC" editing={{ status: 'Saved 12:41', doneLabel: 'Done', onDone: () => undefined, onDirtyClose: () => undefined }}>{page}</FileViewer>;
    }
    if (sub === 'none') {
        return <FileViewer {...close} name="archive-october.zip" badge="ZIP" actions={actions.slice(0, 1)} bar={<span>Preview not available</span>}><EmptyState title="No preview for this file" /></FileViewer>;
    }
    if (sub === 'set') {
        const siblings = { position: '2 of 4', index: 1, total: 4, previousLabel: 'Previous file', nextLabel: 'Next file', onPrevious: () => undefined, onNext: () => undefined };
        return <FileViewer {...close} name="invoice-october.xlsx" badge="XLS" actions={actions} siblings={siblings} bar={zoom} strip={<><span>quote-2026.pdf</span><b>invoice-october.xlsx</b><span>site-photo.jpg</span><span>archive-october.zip</span></>}>{page}</FileViewer>;
    }
    const thumbnails = [1, 2, 3].map((n) => <div key={n} style={{ height: 112, marginBottom: 12, background: '#fff' }} />);
    return <FileViewer {...close} name="coolms2-adr-029-and-a-name-long-enough-to-give-way-first.pdf" badge="PDF" actions={actions} edit={{ label: 'Edit', icon: pencil, onEdit: () => undefined }} thumbnails={thumbnails} bar={zoom}>{page}</FileViewer>;
}

/** The file picker over a sample drive: two spaces, folders and files, a budget, and a folder that is not the person's. */
function PickerPage({ sub }: { readonly sub: string | undefined }): ReactNode {
    const file = (id: string, name: string, size: number, mimeType = 'application/pdf'): FilePickerEntry => ({ id, name, kind: 'file', size, mimeType });
    const folders: Record<string, FilePickerEntry[]> = {
        '': [
            { id: 'f-1', name: 'Contracts', kind: 'folder' },
            { id: 'f-2', name: 'Site photos', kind: 'folder' },
            file('a-1', 'quote-2026.pdf', 182_000),
            file('a-2', 'invoice-october.xlsx', 46_000, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'),
            file('a-3', 'site-survey-full-resolution-scans.zip', 31_500_000, 'application/zip'),
            file('a-4', 'lease-agreement-warsaw-signed-by-both-parties.docx', 92_000, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
            file('a-5', 'notes.html', 4_000, 'text/html'),
        ],
    };
    const list = async (_space: string, path: string): Promise<FilePickerPage> => {
        if (sub === 'denied') throw new FilePickerDenied();
        return { entries: folders[path] ?? [] };
    };
    const size = (bytes: number) => (bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${String(Math.max(1, Math.round(bytes / 1000)))} KB`);
    const labels: FilePickerLabels = {
        title: 'Attach from Drive', close: 'Close', cancel: 'Cancel', confirm: (n) => (n === 1 ? 'Attach 1 file' : `Attach ${String(n)} files`), space: 'Space', path: 'Folder',
        up: 'Up', files: 'Files', selected: (n) => `${String(n)} selected`, clear: 'Clear', remove: (name) => `Remove ${name}`, total: (n, s) => `${String(n)} files, ${s}`,
        left: (l, limit) => `${l} of ${limit} left after these`, overBudget: 'Too big for this message', loading: 'Reading the folder', empty: 'Nothing in this folder',
        error: 'The folder could not be read', retry: 'Try again', denied: 'You cannot open this folder',
    };
    return (
        <FilePicker
            open
            spaces={[{ id: 'mine', name: 'My Drive' }, { id: 'shared', name: 'Shared documents' }]}
            list={list}
            disabledReason={(entry) => (entry.mimeType === 'text/html' ? 'Not sent as a file' : null)}
            budget={{ usedBytes: 1_200_000, limitBytes: 25_000_000, cost: (entry) => Math.ceil((entry.size ?? 0) * 4 / 3) }}
            formatSize={size}
            labels={labels}
            onConfirm={() => undefined}
            onCancel={() => undefined}
        />
    );
}

function Demo(): ReactNode {
    const [route, setRoute] = useState(routeOf(location.hash));
    const [dark, setDark] = useState(new URLSearchParams(location.search).get('theme') === 'dark');
    useEffect(() => {
        const on = () => setRoute(routeOf(location.hash));
        addEventListener('hashchange', on);
        return () => removeEventListener('hashchange', on);
    }, []);
    useEffect(() => {
        if (dark) document.documentElement.dataset['theme'] = 'dark';
        else delete document.documentElement.dataset['theme'];
    }, [dark]);
    return (
        <>
            {route.page === 'viewer' ? <ViewerPage sub={route.sub} /> : null}
            {route.page === 'state' ? <StatePage sub={route.sub} /> : null}
            {route.page === 'notifications' ? <NotificationsPage /> : null}
            {route.page === 'shell' ? <ShellPage sub={route.sub} /> : null}
            {route.page === 'headers' ? <HeadersPage /> : null}
            {route.page === 'period' ? <PeriodPage sub={route.sub} /> : null}
            {route.page === 'picker' ? <PickerPage sub={route.sub} /> : null}
            {route.page === 'viewer' || route.page === 'state' || route.page === 'picker' || route.page === 'notifications' || route.page === 'shell' || route.page === 'headers' || route.page === 'period' ? null : route.page === 'mail' ? <MailPage sub={route.sub} /> : route.page === 'chat' ? <ChatPage sub={route.sub} /> : route.page === 'calls' ? <CallsPage /> : <SignInPage />}
            <button type="button" className="cms-button ws-theme" aria-pressed={dark} onClick={() => setDark(d => !d)}>Dark</button>
        </>
    );
}

/**
 * The layout probe (tools/check-layout.mjs): with `?probe=layout`, once the page and its fonts are drawn, it writes
 * what overflows the viewport, what scrolls sideways, and, below the desktop width, every control smaller than the
 * touch target, as JSON in `#layout-probe` for the headless browser to read. Framed at an exact width by the check's
 * harness, it writes the answer into the page that frames it, which is the page the browser dumps.
 */
function probeLayout(): void {
    const width = window.innerWidth;
    // Touch sizes are a coarse pointer's, at any width: a desktop browser in a narrow window keeps desktop-size buttons.
    const touch = window.matchMedia('(pointer: coarse)').matches;
    const min = 44;
    const name = (el: Element) => {
        const id = el.id ? `#${el.id}` : '';
        const cls = typeof el.className === 'string' && el.className ? `.${el.className.trim().split(/\s+/).join('.')}` : '';
        const label = el.getAttribute('aria-label') ?? (el.textContent ?? '').trim().slice(0, 40);
        return `${el.tagName.toLowerCase()}${id}${cls}${label ? ` "${label}"` : ''}`;
    };
    const visible = (el: Element) => {
        const r = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
    };
    const overflow: string[] = [];
    const scrolls: string[] = [];
    for (const el of Array.from(document.body.querySelectorAll('*'))) {
        if (el.id === 'layout-probe' || !visible(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.right > width + 0.5 || r.left < -0.5) overflow.push(`${name(el)} [${Math.round(r.left)}..${Math.round(r.right)}]`);
        const style = getComputedStyle(el);
        // A row the contract makes scroll sideways declares it, data-scrolls-sideways; any other is a problem.
        if ((style.overflowX === 'auto' || style.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 1 && !el.hasAttribute('data-scrolls-sideways')) scrolls.push(name(el));
    }
    // A row of actions that never wraps holds every part it draws: none passes the row's own edge, inside the viewport or not.
    for (const rowEl of Array.from(document.querySelectorAll<HTMLElement>('.cms-section-header__row, .cms-pane-toolbar'))) {
        if (!visible(rowEl)) continue;
        const edge = rowEl.getBoundingClientRect();
        for (const part of Array.from(rowEl.querySelectorAll<HTMLElement>('button, h1, [data-meta]'))) {
            if (!visible(part) || part.closest('[aria-hidden="true"]') !== null) continue;
            const r = part.getBoundingClientRect();
            if (r.right > edge.right + 0.5 || r.left < edge.left - 0.5) overflow.push(`${name(part)} past its row [${Math.round(r.left)}..${Math.round(r.right)} in ${Math.round(edge.left)}..${Math.round(edge.right)}]`);
        }
    }
    // Under a fine pointer a row of actions keeps desktop-size buttons: an icon-only action at touch size is a fault.
    const touchSized: string[] = [];
    if (!touch) {
        for (const el of Array.from(document.querySelectorAll<HTMLElement>('.cms-section-header__secondary--bare, .cms-section-header__primary--bare, .cms-section-header__more, .cms-pane-toolbar__action--bare, .cms-pane-toolbar__more'))) {
            if (!visible(el) || el.closest('[aria-hidden="true"]') !== null) continue;
            const r = el.getBoundingClientRect();
            if (r.width >= min - 0.5 || r.height >= min - 0.5) touchSized.push(`${name(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
        }
    }
    const small: string[] = [];
    if (touch) {
        const controls = document.body.querySelectorAll('a[href], button, input, select, textarea, [role="button"], [role="radio"], [role="tab"]');
        for (const el of Array.from(controls)) {
            if (!visible(el) || el.closest('.ws-theme')) continue;
            const r = el.getBoundingClientRect();
            if (r.width < min - 0.5 || r.height < min - 0.5) small.push(`${name(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
        }
    }
    // A column's head stays while its list scrolls: its list, and every box around it that scrolls, taken to its end,
    // its head's top must not move (a column taller than its pane would let the pane scroll the head away).
    const heads: string[] = [];
    for (const column of Array.from(document.querySelectorAll<HTMLElement>('.cms-column'))) {
        const head = column.querySelector<HTMLElement>(':scope > .cms-column__head');
        const body = column.querySelector<HTMLElement>(':scope > .cms-column__body');
        if (head === null || body === null || !visible(column)) continue;
        // A list taller than any screen, for the measuring only: the rule holds whatever the list holds.
        const spacer = document.createElement('div');
        spacer.style.height = '4000px';
        body.appendChild(spacer);
        const before = head.getBoundingClientRect().top;
        const scrollers: HTMLElement[] = [body];
        for (let up = column.parentElement; up !== null && up !== document.body; up = up.parentElement) {
            if (/(auto|scroll)/.test(getComputedStyle(up).overflowY) && up.scrollHeight > up.clientHeight) scrollers.push(up);
        }
        for (const box of scrollers) box.scrollTop = box.scrollHeight;
        const after = head.getBoundingClientRect().top;
        for (const box of scrollers) box.scrollTop = 0;
        spacer.remove();
        if (Math.abs(after - before) > 0.5) heads.push(`${name(head)} ${Math.round(before)} -> ${Math.round(after)}`);
    }
    void flingsHold().then((flings) => {
        const host = window.top !== null && window.top !== window ? window.top.document : document;
        const out = host.createElement('pre');
        out.id = 'layout-probe';
        out.textContent = JSON.stringify({ width, styled: stylesIn(), scrollWidth: document.documentElement.scrollWidth, overflow, scrolls, small, heads, touchSized, flings });
        host.body.appendChild(out);
    });
}

/**
 * A screen's list flung to its end stays there: a list longer than its box by a little less than the bar's height (one
 * row, past the depth where the bar may step out), a touch on it, its end reached, and, once the shell has answered
 * the scroll, the list must still be at that end. The bar stepping out makes the box taller by its own height; were it
 * to step out here, the end would come nearer than the position and the browser would pull the list back to its top.
 */
async function flingsHold(): Promise<string[]> {
    const moved: string[] = [];
    for (const screen of Array.from(document.querySelectorAll<HTMLElement>('.cms-screen'))) {
        const bar = screen.querySelector<HTMLElement>(':scope > .cms-screen__bar');
        const content = screen.querySelector<HTMLElement>(':scope > .cms-screen__content');
        if (bar === null || content === null || bar.offsetHeight === 0) continue;
        const spacer = document.createElement('div');
        // Each child keeps its own height whatever the content's layout: a flex column would shrink the list to make
        // room, and the content would not scroll.
        const children = Array.from(content.children) as HTMLElement[];
        const shrinks = children.map((child) => child.style.flexShrink);
        for (const child of [...children, spacer]) child.style.flexShrink = '0';
        // A list already longer than that stays as it is; a shorter one is made that long: the spacer first takes the
        // whole box, then gives back what passes the wanted overflow.
        const wanted = bar.offsetHeight - 4;
        if (content.scrollHeight - content.clientHeight < wanted) {
            content.appendChild(spacer);
            spacer.style.height = `${String(content.clientHeight)}px`;
            spacer.style.height = `${String(Math.max(0, content.clientHeight - (content.scrollHeight - content.clientHeight - wanted)))}px`;
        }
        const end = content.scrollHeight - content.clientHeight;
        content.dispatchEvent(new Event('touchmove'));
        content.scrollTop = end;
        content.dispatchEvent(new Event('scroll'));
        await new Promise((resolve) => setTimeout(resolve, 300));
        const held = content.scrollTop;
        if (Math.abs(held - end) > 0.5) moved.push(`.cms-screen__content of "${(bar.textContent ?? '').trim().slice(0, 30)}" ${String(Math.round(end))} -> ${String(Math.round(held))}`);
        content.scrollTop = 0;
        content.dispatchEvent(new Event('scroll'));
        spacer.remove();
        children.forEach((child, at) => { child.style.flexShrink = shrinks[at] ?? ''; });
        await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return moved;
}

createRoot(document.getElementById('root')!).render(<StrictMode><Demo /></StrictMode>);

/** Every stylesheet of the page is in: each <link rel="stylesheet"> has its sheet. A reading taken before is no reading. */
function stylesIn(): boolean {
    const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'));
    return links.every((link) => link.sheet !== null);
}

if (new URLSearchParams(location.search).get('probe') === 'layout') {
    // After the window's load (every stylesheet in), then the fonts, then a timer, not an animation frame: a headless
    // browser's virtual time runs timers. Under virtual time a timer alone could run before a stylesheet was in, and
    // the page was then measured unstyled; the answer says whether the styles were in.
    const start = () => void document.fonts.ready.then(() => setTimeout(probeLayout, 500));
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
}
