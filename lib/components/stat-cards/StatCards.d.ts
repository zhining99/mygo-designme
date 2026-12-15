import { type JSX } from 'solid-js';
import { type IconName } from '../../lib/icons.js';


export interface StatCardsValue {
    /** The number in large type, which rolls to it */
    value: number;
    /** Change against the period before, in percent. Its chip is green when the change is good news and red when it isn't
        (see `lowerIsBetter`) */
    change: number;
    /** The sparkline, oldest first */
    points: number[];
}
export interface StatCardsStat {
    /** Identifies the card. Defaults to its label */
    key?: string;
    icon: IconName;
    /** Like "Agent runs" */
    label: string;
    /** One entry per period, in the same order as `periods` */
    values: StatCardsValue[];
    /** Before the number, like "$" */
    prefix?: string;
    /** After the number, like "h" */
    suffix?: string;
    /** The sparkline's colour, any CSS colour. Defaults to the chart palette: the accent for the first card, then violet, green and orange */
    color?: string;
    /** For a number that is better when it falls, like spend: its chip turns green as it falls and red as it rises */
    lowerIsBetter?: boolean;
}
export interface StatCardsPeriod {
    /** The switch label, like "30 days" */
    label: string;
    /** What the change is measured against, like "vs previous 30 days": shown when you point at the change chip, and read
        after the number by screen readers */
    compare?: string;
}
export interface StatCardsProps {
    /** What the numbers are about, like "Workspace": on the left of the head, on one line with the period switch */
    title?: JSX.Element;
    stats: StatCardsStat[];
    periods: StatCardsPeriod[];
    /** The period on show, by index. Leave it out to let the switch pick it */
    period?: number;
    defaultPeriod?: number;
    onPeriodChange?: (period: number) => void;
    /** The values at the bottom and top of every sparkline. Defaults to each card's own lowest and highest point */
    sparkRange?: [number, number];
    className?: string;
}
/** A row of numbers with their change and a sparkline. Switch the period and they roll to the new values. */
export declare function StatCards(props: StatCardsProps): import("@solidjs/web").JSX.Element;
