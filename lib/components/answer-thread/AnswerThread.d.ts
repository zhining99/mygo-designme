

export interface AnswerTool {
    key: string;
    icon?: string;
    name: string;
    args: string;
    running?: boolean;
}
export interface AnswerThreadProps {
    prompt?: string;
    attachment?: string;
    model?: string;
    meta?: string;
    thoughts?: string[];
    thoughtFor?: number;
    tools?: AnswerTool[];
    decisions?: string[];
    answer?: string[];
    citation?: number;
    sources?: string[];
    elapsed?: number;
    thinkingOpen?: boolean;
    onCopy?: (text: string) => void;
    onRetry?: () => void;
    onRate?: (rating: string) => void;
}
export declare function AnswerThread(props: AnswerThreadProps): import("@solidjs/web").JSX.Element;
