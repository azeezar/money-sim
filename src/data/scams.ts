/**
 * Scam Spotter messages. Every company, person, number and web address here is invented, and none is a real brand.
 * `signs` explains the answer; `kidSigns` says the same more gently for under-18s.
 */
export interface ScamCard {
  id: string;
  kind: 'Text' | 'Email' | 'Advert' | 'Phone call' | 'Message';
  from: string;
  body: string;
  scam: boolean;
  signs: string[];
  kidSigns?: string[];
}

export const SCAMS: ScamCard[] = [
  {
    id: 'parcel-fee', kind: 'Text', from: '+44 7700 900412', scam: true,
    body: 'ParcelPoint: your parcel is on hold due to an unpaid £1.45 delivery fee. Pay within 24 hours or it will be returned: parcelpoint-redeliver.help/pay',
    signs: ['A tiny fee is a hook to get your card details.', 'A deadline to rush you.', 'The web address is not the company’s own site.', 'It came from an ordinary mobile number.'],
    kidSigns: ['Asking for a small payment by link is a common trick.', 'It tries to make you hurry.', 'The web address looks a bit off.'],
  },
  {
    id: 'safe-account', kind: 'Phone call', from: 'Northway Bank Fraud Team (number looks right)', scam: true,
    body: '“We’ve spotted suspicious payments on your account. To protect your money, move it today to a safe account we’ve set up for you. Don’t tell staff in the branch, they may be involved.”',
    signs: ['A real bank will never ask you to move money to a “safe account”.', 'Being told to keep it secret is a big warning sign.', 'Caller ID can be faked. Hang up and call the number on the back of your card.'],
    kidSigns: ['Banks never ask you to move money to keep it safe.', 'Being asked to keep a secret is a warning sign.', 'If unsure, hang up and ask a trusted adult.'],
  },
  {
    id: 'guaranteed', kind: 'Advert', from: 'Sponsored post', scam: true,
    body: 'Turn £250 into £2,500 in 30 days! Guaranteed returns, zero risk. Only 7 places left, join now.',
    signs: ['No real investment can promise high returns with no risk.', '10 times your money in a month is far too good to be true.', '“Only 7 places left” is pressure to stop you thinking.'],
    kidSigns: ['Nobody can promise your money will grow for sure.', 'If it sounds too good to be true, it usually is.', 'It tries to rush you.'],
  },
  {
    id: 'crypto-coach', kind: 'Message', from: 'CryptoCoach_Max', scam: true,
    body: 'Hi! My group made 40% last week on a brand-new coin. Send me £100 in crypto and I’ll trade it for you. Spaces are filling fast.',
    signs: ['A stranger messaging you first with a money tip.', 'Sending crypto to someone’s own wallet can’t be undone.', 'Big past gains say nothing about the future.'],
    kidSigns: ['A stranger messaged first, offering money tips.', 'Money sent this way usually can’t be got back.', 'Tell a trusted adult about messages like this.'],
  },
  {
    id: 'prize', kind: 'Email', from: 'prizes@shopsmart-winners.co', scam: true,
    body: 'Congratulations! You’ve won a £500 ShopSmart voucher. Just enter your card details to cover £2.99 delivery.',
    signs: ['You can’t win a prize you never entered.', 'Asking for card details to “cover delivery”.', 'The sender’s address isn’t a normal shop address.'],
    kidSigns: ['You can’t win something you didn’t enter.', 'A prize should never need card details.'],
  },
  {
    id: 'new-number', kind: 'Text', from: 'Unknown number', scam: true,
    body: 'Hi Mum, I dropped my phone in the sink, this is my new number. Can you pay this bill for me today? I’ll pay you back tomorrow x',
    signs: ['A “new number” plus an urgent money request.', 'Check by calling their old number or asking something only they would know.'],
    kidSigns: ['Someone saying they have a new number and need money quickly is a known trick.', 'Check with the real person another way first.'],
  },
  {
    id: 'free-gems', kind: 'Message', from: 'GameRewards', scam: true,
    body: 'FREE 10,000 gems for loyal players! Log in with your game account here to claim: free-gems-now.win',
    signs: ['Free in-game currency is a common bait.', 'It asks you to log in through a strange link, to steal your account.'],
    kidSigns: ['Free gems or coins are a common trick.', 'Only ever log in through the game itself, never a link.'],
  },
  {
    id: 'tax-refund', kind: 'Email', from: 'Tax Office <refunds@tax-office-uk.info>', scam: true,
    body: 'You are due a tax refund of £326.40. Claim within 48 hours by entering your bank details at the link below.',
    signs: ['Tax offices don’t email refunds with links for your bank details.', 'A short deadline to rush you.', 'The web address isn’t a government one.'],
    kidSigns: ['Real offices don’t ask for bank details by email.', 'It tries to rush you.'],
  },
  {
    id: 'job', kind: 'Text', from: 'Recruiter Anna', scam: true,
    body: 'Hi, we saw your profile! Earn £300 a day from home just liking videos. Message us on chat to start today, small sign-up fee.',
    signs: ['Lots of money for almost no work.', 'Paying to start a job is a warning sign.', 'They found you, not the other way round.'],
    kidSigns: ['Lots of money for very little work is a warning sign.', 'Real jobs don’t ask you to pay to start.'],
  },
  {
    id: 'bank-alert', kind: 'Text', from: 'Northway Bank', scam: false,
    body: 'Northway Bank: you paid £12.50 to Corner Café. Not you? Open your banking app or call the number on the back of your card.',
    signs: ['No link and no request for details.', 'It tells you to use a number or app you already have.', 'It matches something you actually bought.'],
  },
  {
    id: 'delivery', kind: 'Text', from: 'ParcelPoint', scam: false,
    body: 'ParcelPoint: your GreenLeaf Books order arrives tomorrow, 9am to 1pm. Track it in the ParcelPoint app.',
    signs: ['It’s about an order you were expecting.', 'No payment asked for and no strange link.', 'It points to the app you already use.'],
  },
  {
    id: 'receipt', kind: 'Email', from: 'GreenLeaf Books <orders@greenleafbooks.example>', scam: false,
    body: 'Thanks for your order #48213. Total £8.99. You can see your order by signing in to your account as usual.',
    signs: ['It matches an order you made.', 'It asks you to sign in the usual way, not through a special link.', 'No pressure and nothing to pay.'],
  },
  {
    id: 'dentist', kind: 'Text', from: 'Bright Smile Dental', scam: false,
    body: 'Reminder: your check-up is on Tuesday at 10:30. Reply C to confirm or call the surgery to change it.',
    signs: ['A booking you know about.', 'No money, links or personal details asked for.'],
  },
  {
    id: 'savings', kind: 'Advert', from: 'Hillside Building Society', scam: false,
    body: 'Easy-access saver: 3.1% a year, variable, so the rate can change. Savings are protected up to the legal limit.',
    signs: ['An ordinary interest rate, not a huge promise.', 'It says plainly that the rate can change.', 'No pressure or countdown.'],
  },
];
