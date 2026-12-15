

/** ok is green, bad is red, muted is grey */
export type TerminalTone = 'ok' | 'bad' | 'muted';
/** A line of output, or { text, tone } to colour it */
export type TerminalLine = string | {
    text: string;
    tone?: TerminalTone;
};
export interface TerminalCommand {
    kind?: 'command';
    /** Like "npm run build" */
    command: string;
    /** What it printed so far. Longer than `tail` + 1 lines, all but the last `tail` fold behind "Show N more lines" */
    output?: TerminalLine[];
    /** running shows a spinner; ok a check; failed its exit code in red; stopped a Stopped tag */
    status: 'running' | 'ok' | 'failed' | 'stopped';
    /** Shown when it failed, as "Exit 1" */
    exitCode?: number;
    /** How long it has taken, like "6.1 s" */
    duration?: string;
}
/** A line from the agent between commands, like what went wrong and what it will do about it */
export interface TerminalNote {
    kind: 'note';
    text: string;
}
/** A file the agent edits between commands */
export interface TerminalEdit {
    kind: 'edit';
    file: string;
    /** Lines added and removed, shown once it is done */
    added?: number;
    removed?: number;
    /** The changed lines, each starting with "-" (removed, in red) or "+" (added, in green), shown under it once it is done */
    diff?: string[];
    status?: 'running' | 'done' | 'stopped';
}
export type TerminalEntry = TerminalCommand | TerminalNote | TerminalEdit;
export type TerminalStatus = 'running' | 'passed' | 'failed' | 'stopped';
export interface TerminalStreamProps {
    /** The working directory, shown in the header, like "~/acme/web" */
    cwd: string;
    /** Commands, notes and edits, oldest first */
    entries: TerminalEntry[];
    /** The run as a whole. Left out, it is running while any entry runs, then failed if the last command failed, else passed */
    status?: TerminalStatus;
    /** How long the run has taken, like "0:18". Shown beside Running in the header while it runs */
    elapsed?: string;
    /** The line at the foot once the run is over. Defaults to "Ran 3 commands", counting each command once however many times
        it ran (how it went is the header's tag, and a finished line has no clock); false hides it */
    summary?: string | false;
    /** How many lines a folded output keeps showing */
    tail?: number;
    /** Adds the Stop button while the run is going */
    onStop?: () => void;
    /** Called with the whole run as text when it is copied */
    onCopy?: (text: string) => void;
    labels?: {
        running?: string;
        passed?: string;
        failed?: string;
        stopped?: string;
        stop?: string;
        copy?: string;
        copied?: string;
        more?: (n: number) => string;
        fewer?: string;
        edit?: string;
    };
    className?: string;
}
/** The shell commands an agent runs, as a compact terminal: the working directory and how the run is going in the header,
    each command with its output streaming in under it and an exit code or a check with how long it took, and a summary
    at the foot once it is over. Long output folds to its last lines. The terminal grows with its output, eased, up to 420px
    (set `max-height` on it and on its `.dm-grow` to change that); then its output scrolls, staying on the newest line unless
    the reader has scrolled up. The output is code, in mono; everything around it is in the interface's type. */
export declare function TerminalStream(props: TerminalStreamProps): import("@solidjs/web").JSX.Element;
