export type IconName = 'minus' | 'plus' | 'x' | 'check' | 'chev-r' | 'chev-l' | 'chev-d' | 'chev-u' | 'unfold' | 'crumb' | 'up' | 'right' | 'search' | 'folder' | 'laptop' | 'cloud' | 'mic' | 'file' | 'file-text' | 'image' | 'clip' | 'at' | 'slash' | 'spark' | 'bolt' | 'pr' | 'merge' | 'branch' | 'warn' | 'info' | 'alert' | 'ok' | 'clock' | 'play' | 'pause' | 'stop' | 'refresh' | 'copy' | 'ext' | 'link' | 'eye' | 'lock' | 'shield' | 'user' | 'users' | 'bell' | 'cal' | 'gear' | 'sliders' | 'trash' | 'edit' | 'more' | 'up-thumb' | 'down-thumb' | 'term' | 'code' | 'globe' | 'db' | 'table' | 'chart' | 'bars' | 'layers' | 'grid' | 'list' | 'filter' | 'sort' | 'pin' | 'star' | 'bookmark' | 'send' | 'mail' | 'home' | 'cmd' | 'cpu' | 'coins' | 'gauge' | 'flag' | 'wand' | 'book' | 'down' | 'upload' | 'monitor' | 'grip' | 'figma' | 'react' | 'undo' | 'redo' | 'bold' | 'italic' | 'heading' | 'list-ol' | 'quote' | 'cursor' | 'hand' | 'lasso' | 'comment' | 'fit' | 'sticky' | 'pen' | 'eraser' | 'shape' | 'connector' | 'text' | 'history' | 'brain' | 'dollar' | 'heart' | 'smile' | 'hash' | 'panel' | 'max' | 'wave' | 'vol' | 'target' | 'rocket' | 'palette' | 'sun' | 'moon' | 'keyboard' | 'logout';
/** Line icons from designme.dev. size: 'xs' 12px, 's' 14px (default), 'm' 16px, 'l' 18px */
export declare function Icon(props: {
    name: IconName;
    size?: 'xs' | 's' | 'm' | 'l';
    className?: string;
    class?: string;
}): import("@solidjs/web").JSX.Element;
