/**
 * The knowledge check, on two paths. Starter (sign-up answer "new") covers everyday basics in gentle words; Confident
 * ("some" or "good") covers the same ground one step harder. Each path has two matched forms: question n in form A and
 * form B test the same idea, so a person's before and after scores can be compared. Scores on different paths cannot.
 * The correct option is listed FIRST; the screen shuffles the order and adds "Not sure" (stored as NOT_SURE, scored as
 * wrong). Plain wording: one idea per question, about 15 words at most, 4 short options.
 * Draft content: have it reviewed before it is used in a study.
 */
export type Topic = 'saving' | 'interest' | 'inflation' | 'needs' | 'emergency' | 'scams' | 'diversification' | 'risk' | 'isa' | 'fees' | 'budgeting';
export type Form = 'A' | 'B';
export type Path = 'starter' | 'confident';

export interface CheckQ {
  topic: Topic;
  q: string;
  o: string[];
}

export const TOPIC_NAMES: Record<Topic, string> = {
  saving: 'Saving',
  interest: 'Interest',
  inflation: 'Inflation',
  needs: 'Needs and wants',
  emergency: 'Emergency fund',
  scams: 'Scams',
  diversification: 'Diversification',
  risk: 'Risk and return',
  isa: 'ISAs',
  fees: 'Fees',
  budgeting: 'Budgeting',
};
export const PATH_NAMES: Record<Path, string> = { starter: 'Starter', confident: 'Confident' };

const STARTER_A: CheckQ[] = [
  { topic: 'saving', q: 'Saving means:', o: ['Keeping money to use later', 'Spending it all now', 'Borrowing money', 'Paying a bill'] },
  { topic: 'saving', q: 'Which is the safest place to keep savings?', o: ['A savings account', 'Under the bed', 'In your wallet', 'With a stranger'] },
  { topic: 'interest', q: 'Interest on your savings is:', o: ['Extra money the bank pays you', 'A fee you pay', 'A kind of tax', 'A bank card'] },
  { topic: 'interest', q: '£100 earns £5 interest. Now you have:', o: ['£105', '£100', '£95', '£150'] },
  { topic: 'inflation', q: 'When prices go up over time, it is called:', o: ['Inflation', 'Interest', 'Saving', 'Budgeting'] },
  { topic: 'inflation', q: 'If prices go up, £10 buys:', o: ['Less than before', 'More than before', 'The same', 'Double'] },
  { topic: 'needs', q: 'Which of these is a need?', o: ['Food', 'Sweets', 'A new game', 'Cinema tickets'] },
  { topic: 'needs', q: 'A want is something:', o: ['Nice to have, not essential', 'You cannot live without', 'You must buy by law', 'The bank chooses'] },
  { topic: 'emergency', q: 'An emergency fund is money for:', o: ['Surprise costs, like repairs', 'Holidays', 'Weekly shopping', 'Presents'] },
  { topic: 'scams', q: 'A text asks for your bank details to claim a prize. It is:', o: ['Probably a scam', 'A real prize', 'From your bank', 'Safe to answer'] },
];

const STARTER_B: CheckQ[] = [
  { topic: 'saving', q: 'Putting a little money aside each month helps you:', o: ['Reach a goal', 'Spend more today', 'Pay more tax', 'Lose money'] },
  { topic: 'saving', q: 'Money in a bank savings account is usually:', o: ['Safe and earning interest', 'Gone after a year', 'Spent by the bank', 'Always shrinking'] },
  { topic: 'interest', q: 'If your savings earn interest, your money:', o: ['Grows', 'Shrinks', 'Stays the same', 'Disappears'] },
  { topic: 'interest', q: '£50 earns £2 interest. Now you have:', o: ['£52', '£50', '£48', '£100'] },
  { topic: 'inflation', q: 'Inflation means things usually cost:', o: ['More over time', 'Less over time', 'The same forever', 'Nothing'] },
  { topic: 'inflation', q: 'If prices rise, the same money buys:', o: ['Less', 'More', 'The same', 'Double'] },
  { topic: 'needs', q: 'Which of these do you really need?', o: ['A warm coat', 'A designer bag', 'A new phone case', 'A takeaway'] },
  { topic: 'needs', q: 'Something you could live without is a:', o: ['Want', 'Need', 'Bill', 'Debt'] },
  { topic: 'emergency', q: 'Money kept aside for surprise bills is called:', o: ['An emergency fund', 'A wage', 'A loan', 'A tax'] },
  { topic: 'scams', q: 'Someone online promises to double your money fast. It is:', o: ['Probably a scam', 'A safe deal', 'A savings account', 'Guaranteed'] },
];

const CONFIDENT_A: CheckQ[] = [
  { topic: 'interest', q: '£100 at 10% a year, interest left in. After two years you have:', o: ['£121', '£120', '£110', '£200'] },
  { topic: 'interest', q: 'Earning interest on your interest is called:', o: ['Compound interest', 'Simple interest', 'Inflation', 'A fee'] },
  { topic: 'inflation', q: 'Savings earn 3% while prices rise 5%. Your real return is about:', o: ['−2%', '2%', '8%', '5%'] },
  { topic: 'inflation', q: 'A real return is your return after taking off:', o: ['Inflation', 'Tax', 'Fees', 'Spending'] },
  { topic: 'diversification', q: 'Which is usually riskier?', o: ['Shares in one company', 'A fund of many companies', 'Both the same', 'Neither'] },
  { topic: 'diversification', q: 'Spreading money across many investments mainly helps to:', o: ['Lower the risk of big losses', 'Guarantee a profit', 'Avoid all fees', 'Remove all risk'] },
  { topic: 'risk', q: 'Investments that can grow more usually:', o: ['Go up and down more', 'Never lose money', 'Are guaranteed', 'Have no fees'] },
  { topic: 'isa', q: 'Money in a UK ISA grows:', o: ['Free of tax', 'Taxed at 20%', 'Taxed at 40%', 'Only after age 65'] },
  { topic: 'fees', q: 'A fund charges 1% a year. Over many years, that fee:', o: ['Can take a big bite', 'Makes no difference', 'Is paid only once', 'Raises your returns'] },
  { topic: 'risk', q: 'Over many years, shares have usually grown:', o: ['More than cash, with bigger dips', 'Less than cash', 'Exactly like cash', 'Without any dips'] },
];

const CONFIDENT_B: CheckQ[] = [
  { topic: 'interest', q: '£200 at 10% a year, interest left in. After two years you have:', o: ['£242', '£240', '£220', '£400'] },
  { topic: 'interest', q: 'Compound interest means you earn interest on:', o: ['Your money and past interest', 'Only the money you paid in', 'Only your debts', 'Nothing at all'] },
  { topic: 'inflation', q: 'Savings earn 6% while prices rise 2%. Your real return is about:', o: ['4%', '8%', '2%', '6%'] },
  { topic: 'inflation', q: 'If savings grow slower than prices, their real value:', o: ['Falls', 'Rises', 'Stays the same', 'Doubles'] },
  { topic: 'diversification', q: 'Which spreads your risk the most?', o: ['A fund of many companies', 'Shares in one company', 'Shares in two companies', 'One crypto coin'] },
  { topic: 'diversification', q: 'Putting all your money into one company is:', o: ['Risky if it does badly', 'Very safe', 'Well spread out', 'Protected by law'] },
  { topic: 'risk', q: 'An offer of high returns with no risk is most likely:', o: ['A scam', 'A normal savings account', 'A good deal', 'Backed by the government'] },
  { topic: 'isa', q: 'The yearly ISA allowance is the most you can:', o: ['Pay in each tax year', 'Earn in interest', 'Pay in fees', 'Take out each month'] },
  { topic: 'fees', q: 'Two funds hold the same shares. The cheaper one usually:', o: ['Leaves you with more', 'Leaves you with less', 'Is riskier', 'Grows the same'] },
  { topic: 'risk', q: 'Money you need next month is usually best kept in:', o: ['Cash savings', 'Shares', 'Crypto', 'A ten-year fund'] },
];

/** The answer stored for "Not sure". It counts as wrong but is never shown as a failure. */
export const NOT_SURE = -1;

export const FORMS: Record<Path, Record<Form, CheckQ[]>> = {
  starter: { A: STARTER_A, B: STARTER_B },
  confident: { A: CONFIDENT_A, B: CONFIDENT_B },
};

/** Topics of the original wording (results saved before paths existed have no `path`). Only used to label old results. */
export const LEGACY_TOPICS: Topic[] = ['interest', 'interest', 'inflation', 'inflation', 'diversification', 'diversification', 'risk', 'isa', 'budgeting', 'budgeting'];

export const CONFIDENCE_Q = 'How confident do you feel making decisions about saving and investing?';
export const CONFIDENCE_LABELS = ['Not at all', 'A little', 'Somewhat', 'Quite', 'Very'];
