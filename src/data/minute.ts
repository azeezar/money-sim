/** The daily money minute: one quick question with a short answer. Plain words, no tricks. */
export interface Minute {
  q: string;
  o: string[];
  /** Index of the right option. */
  a: number;
  why: string;
}

export const MINUTES: Minute[] = [
  { q: 'Is a phone contract a need or a want?', o: ['Need', 'Want', 'Bit of both'], a: 2, why: 'A basic phone is close to a need. The newest model on a big contract is mostly a want.' },
  { q: 'Your bank texts asking for your PIN. Do you reply?', o: ['Yes', 'No'], a: 1, why: 'A real bank never asks for your PIN or passwords. That text is a scam.' },
  { q: 'Prices rise by 3% this year. Your cash earns 1%. Is your money worth more or less?', o: ['More', 'Less'], a: 1, why: 'It buys less than before, because prices rose faster than your interest.' },
  { q: 'Which usually grows faster over 20 years?', o: ['Cash savings', 'A spread of shares'], a: 1, why: 'Over long periods shares have usually grown more, but they go up and down far more on the way.' },
  { q: 'What is an emergency fund for?', o: ['Holidays', 'Surprise costs', 'Buying shares'], a: 1, why: 'It covers surprises, like a boiler repair, so you don’t need to borrow.' },
  { q: 'Interest on interest is called…', o: ['Compound interest', 'Simple interest'], a: 0, why: 'Compound interest: your interest starts earning interest too, so growth speeds up over time.' },
  { q: 'Spreading money across many investments is called…', o: ['Diversifying', 'Gambling'], a: 0, why: 'Diversifying means one bad investment hurts less.' },
  { q: 'Do fees of 1% a year matter over 30 years?', o: ['A lot', 'Not really'], a: 0, why: 'Small yearly fees add up. Over decades they can eat a big slice of growth.' },
  { q: 'Is “guaranteed 20% a month” a good sign?', o: ['Yes', 'No'], a: 1, why: 'Guaranteed high returns are a classic scam warning sign.' },
  { q: 'Paying yourself first means…', o: ['Saving before you spend', 'Spending before you save'], a: 0, why: 'Move your saving out on payday, then spend what is left.' },
  { q: 'Can an investment’s value fall below what you paid?', o: ['Yes', 'No'], a: 0, why: 'Yes. Investments can fall as well as rise, and you can get back less than you put in.' },
  { q: 'A budget is mainly a…', o: ['Plan for your money', 'Ban on fun'], a: 0, why: 'A budget is a plan. Wants can have their own line in it.' },
  { q: 'Buy now, pay later is a kind of…', o: ['Borrowing', 'Saving'], a: 0, why: 'It is borrowing. Missed payments can cost fees and hurt your credit record.' },
  { q: 'Checking your spending once a week helps you…', o: ['Spot leaks early', 'Nothing much'], a: 0, why: 'Small regular spends are easy to miss. A weekly look catches them.' },
];

/** The same minute all day, a different one each day. */
export const minuteFor = (day: string): Minute => MINUTES[[...day].reduce((n, c) => n + c.charCodeAt(0), 0) % MINUTES.length];

/** Short tips the mascot gives on the weekly recap. */
export const TIPS = [
  'A little saved every week beats a lot saved once.',
  'Before you buy, ask: need or want?',
  'Check your spending once a week to spot small leaks.',
  'Keep surprise costs in an emergency fund, not on a card.',
  'Long-term investing rewards patience more than timing.',
  'Low fees leave more of the growth for you.',
];
