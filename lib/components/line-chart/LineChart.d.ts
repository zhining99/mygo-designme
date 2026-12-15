

export interface LineChartSeries {
    /** Names the series in the readout, like "Today" */
    label: string;
    /** One value per point, oldest first. The main series may stop at `now` */
    values: number[];
}
export interface LineChartView {
    /** Names each point in the readout's head and the screen reader table, like "2pm" or "Thursday" */
    points: string[];
    /** Shorter names for the axis and the chip under the point read, like "Thu". Defaults to `points` */
    ticks?: string[];
    /** Index of the latest point: the solid line ends there with a ring and "Now" under it, and the projection carries on to the
        last point. Defaults to the last point */
    now?: number;
    /** The main series: a solid line in the accent with a fill that fades to nothing at the bottom */
    main: LineChartSeries;
    /** The series to compare against, like yesterday: a dotted line in the chart palette's second colour across every point */
    compare?: LineChartSeries;
    /** The rest of the main series after `now`, so the chart runs to the period's end: a dotted line in the main colour over a fill at
        half strength, one value per point from `now` to the last. Left out, the value at `now` is carried forward along the
        comparison's shape (held level without one); false draws none */
    projected?: number[] | false;
    /** How many points a gridline may fall every, smallest first; the chart takes the first that keeps them about 40px apart. Defaults to [1, 2, 3, 4, 6, 12] */
    grid?: number[];
}
export interface LineChartOption {
    key: string;
    /** On the picker and in its menu, like "Website" */
    label: string;
    /** A letter or two on the option's mark, like "W". Defaults to the label's first letter */
    mark?: string;
    /** The mark's fill and its letter's colour. Default to the avatar colours, in order */
    color?: string;
    ink?: string;
}
export type LineChartLine = 'main' | 'projected' | 'compare';
export interface LineChartProps {
    /** The quiet title at the head's start, like "Active editors" */
    title: string;
    /** What the picker beside the title chooses between, like projects. Leave it out for no picker */
    sources?: LineChartOption[];
    /** Key of the picked source. Leave it out to let the picker change it */
    source?: string;
    defaultSource?: string;
    onSourceChange?: (key: string) => void;
    /** Names the picker for screen readers, like "Project" */
    sourceLabel?: string;
    /** The range switch's options, like Day, Week and Month. Leave it out for no switch */
    ranges?: {
        key: string;
        label: string;
    }[];
    range?: string;
    defaultRange?: string;
    onRangeChange?: (key: string) => void;
    /** What to draw: one view, or a function that gives the view for the picked source and range */
    data: LineChartView | ((pick: {
        source: string;
        range: string;
    }) => LineChartView);
    /** Under the latest point. Defaults to "Now" */
    nowLabel?: string;
    /** Names the projection in the legend and the readout. Defaults to "Projected" */
    projectedLabel?: string;
    /** Heads the first column of the screen reader table, like "Hour" */
    pointName?: string;
    /** Which lines show. Leave it out to let the legend under the plot turn each on and off; one always stays on */
    visible?: LineChartLine[];
    defaultVisible?: LineChartLine[];
    onVisibleChange?: (lines: LineChartLine[]) => void;
    /** Writes a value in the readout. Defaults to whole numbers like 1,240 */
    format?: (n: number) => string;
    /** Writes the values on the left. Defaults to short numbers like 1.5k */
    formatAxis?: (n: number) => string;
    className?: string;
}
/** One metric over a period against the period before: straight segments, a saturated line with a fading fill up to a ring at
    now, a dotted projection to the period's end, a dotted comparison, and a readout card that follows the pointer or the arrow keys. */
export declare function LineChart(props: LineChartProps): import("@solidjs/web").JSX.Element;
