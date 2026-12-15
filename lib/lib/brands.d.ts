export type BrandName = 'google' | 'github' | 'figma' | 'slack' | 'notion' | 'linear' | 'gmail' | 'drive' | 'meet';
/** The official mark of a service the components name, 16px */
export declare function Brand(props: {
    name: BrandName;
    className?: string;
    class?: string;
}): import("@solidjs/web").JSX.Element;
