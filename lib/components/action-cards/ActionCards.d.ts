

/** What a card's picture shows: the teams whose commits come in, the deals whose close dates move, or the accounts whose drafts go out */
export type ActionCardPicture = {
    kind: 'commit';
    teams: string[];
} | {
    kind: 'dates';
    moves: {
        name: string;
        was: string;
        to: string;
    }[];
} | {
    kind: 'follow';
    accounts: string[];
};
export interface ActionCard {
    id: string;
    /** Like "Submit the Q4 commit" */
    title: string;
    /** The muted line under it, like "5 reps to go, due Friday." */
    detail: string;
    /** The button's label, like "Review commit" */
    action: string;
    onAction?: () => void;
    picture: ActionCardPicture;
}
export interface ActionCardsProps {
    /** The cards, three across from 900px wide. Defaults to the Sales CRM forecast's three */
    cards?: ActionCard[];
    className?: string;
}
export declare const ACTION_CARDS: ActionCard[];
/** What is waiting on a person, as a row of cards, each with its button and a small looping picture of what it opens, from
    the Sales CRM template's forecast. A mouse resting on the cards holds the pictures; with reduced motion they stay still */
export declare function ActionCards(props: ActionCardsProps): import("@solidjs/web").JSX.Element;
