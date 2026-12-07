/**
 * The knowledge check: two matched forms of 10 questions. Question n in form A and form B test the same idea
 * at about the same difficulty, so before and after scores can be compared. The correct option is listed FIRST;
 * the screen shuffles the order. Draft content: have it reviewed before it is used in a study.
 */
export type Topic = 'interest' | 'inflation' | 'diversification' | 'risk' | 'isa' | 'budgeting';
export type Form = 'A' | 'B';

export interface CheckQ {
  topic: Topic;
  q: string;
  o: string[];
}

export const TOPIC_NAMES: Record<Topic, string> = {
  interest: 'Interest',
  inflation: 'Inflation',
  diversification: 'Diversification',
  risk: 'Risk',
  isa: 'ISAs',
  budgeting: 'Budgeting',
};

const A: CheckQ[] = [
  { topic: 'interest', q: 'You put £100 in savings paying 5% a year and leave the interest in. After two years you have:', o: ['More than £110', 'Exactly £110', 'Less than £110', 'It is impossible to tell'] },
  { topic: 'interest', q: 'You owe £1,000 on a card at 20% a year and pay only the interest each month. After a year you owe:', o: ['£1,000', '£800', '£1,200', 'Nothing'] },
  { topic: 'inflation', q: 'Your savings earn 1% a year while prices rise 3% a year. After a year your money buys:', o: ['Less than it does today', 'More than it does today', 'Exactly the same', 'It is impossible to tell'] },
  { topic: 'inflation', q: 'Inflation of 4% means that:', o: ['Prices are, on average, 4% higher than a year ago', 'Wages have risen by 4%', 'Savings accounts pay 4%', 'The stock market rose by 4%'] },
  { topic: 'diversification', q: 'Which is usually riskier?', o: ['Shares in one company', 'A fund holding hundreds of companies', 'They always carry the same risk', 'Neither carries any risk'] },
  { topic: 'diversification', q: 'A fund that tracks the whole stock market is an example of:', o: ['Diversification', 'Leverage', 'Day trading', 'Market timing'] },
  { topic: 'risk', q: 'Generally, investments with higher expected returns:', o: ['Come with bigger ups and downs', 'Are safer', 'Are guaranteed by the government', 'Have no fees'] },
  { topic: 'isa', q: 'In a UK Stocks and Shares ISA, growth and income are:', o: ['Free of UK income tax and capital gains tax', 'Taxed at 20%', 'Only tax-free once you are over 65', 'Guaranteed never to fall'] },
  { topic: 'budgeting', q: 'In the 50/30/20 budgeting guide, the 20% is for:', o: ['Saving and paying off debt', 'Wants, like eating out', 'Needs, like rent', 'Tax'] },
  { topic: 'budgeting', q: 'A common target for an emergency fund is:', o: ['3 to 6 months of essential spending', 'One week of spending', 'Two years of salary', 'Nothing, because a credit card will do'] },
];

const B: CheckQ[] = [
  { topic: 'interest', q: 'You put £200 in savings paying 10% a year and leave the interest in. After two years you have:', o: ['More than £240', 'Exactly £240', 'Less than £240', 'It is impossible to tell'] },
  { topic: 'interest', q: 'You borrow £2,000 at 10% a year and pay only the interest each month. After a year you owe:', o: ['£2,000', '£1,800', '£2,200', 'Nothing'] },
  { topic: 'inflation', q: 'Your savings earn 2% a year while prices rise 5% a year. After a year your money buys:', o: ['Less than it does today', 'More than it does today', 'Exactly the same', 'It is impossible to tell'] },
  { topic: 'inflation', q: 'While inflation is high, cash kept at home:', o: ['Buys less as time passes', 'Buys more as time passes', 'Keeps exactly the same value', 'Grows in line with prices'] },
  { topic: 'diversification', q: 'Spreading your money across many different investments usually:', o: ['Lowers the risk of a big loss from any one of them', 'Guarantees a profit', 'Removes all risk', 'Makes losses bigger'] },
  { topic: 'diversification', q: 'Putting all your savings into shares of the company you work for is:', o: ['Concentrated: your job and savings depend on one company', 'Well diversified', 'Risk-free', 'Protected by the government'] },
  { topic: 'risk', q: 'An offer promising 30% a year with no risk is most likely:', o: ['A scam, or not what it seems', 'A normal savings account', 'A government bond', 'Typical for shares'] },
  { topic: 'isa', q: 'The yearly ISA allowance (£20,000 in 2026/27) is:', o: ['The most you can pay into ISAs in a tax year', 'The most interest an ISA can earn', 'The fee for opening an ISA', 'The least you must pay in'] },
  { topic: 'budgeting', q: 'Which of these is a need rather than a want?', o: ['Rent', 'A streaming subscription', 'A takeaway', 'New trainers'] },
  { topic: 'budgeting', q: 'The best place for an emergency fund is usually:', o: ['An easy-access savings account', 'Shares in one company', 'Cryptocurrency', 'A five-year fixed-term bond'] },
];

export const FORMS: Record<Form, CheckQ[]> = { A, B };

export const CONFIDENCE_Q = 'How confident do you feel making decisions about saving and investing?';
export const CONFIDENCE_LABELS = ['Not at all', 'A little', 'Somewhat', 'Quite', 'Very'];
