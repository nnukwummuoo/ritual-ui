// All blog content lives here. To add a post, add one object to POSTS.
// Block types: h2 (section heading), p (paragraph), ul / ol (lists), note (highlighted box), links (related pages)

export type Block =
  | { t: "h2"; v: string }
  | { t: "p"; v: string }
  | { t: "ul"; v: string[] }
  | { t: "ol"; v: string[] }
  | { t: "note"; v: string }
  | { t: "links"; v: { label: string; href: string }[] };

export type Category = "Safety & Trust" | "For Creators" | "For Fans" | "Account & Rules";
export type Audience = "creators" | "fans" | "everyone";

export interface Post {
  slug: string;
  title: string;
  description: string; // used for search results and social previews (keep under ~160 chars)
  excerpt: string;
  category: Category;
  audience: Audience;
  date: string; // ISO yyyy-mm-dd
  readMinutes: number;
  featured?: boolean;
  blocks: Block[];
}

export const CATEGORY_STYLE: Record<Category, { text: string; border: string; bg: string }> = {
  "Safety & Trust": { text: "#2dd4bf", border: "rgba(45,212,191,0.3)", bg: "rgba(45,212,191,0.08)" },
  "For Creators": { text: "#f5c451", border: "rgba(245,196,81,0.3)", bg: "rgba(245,196,81,0.08)" },
  "For Fans": { text: "#c9c4ff", border: "rgba(108,99,255,0.35)", bg: "rgba(108,99,255,0.12)" },
  "Account & Rules": { text: "#f0abfc", border: "rgba(240,171,252,0.3)", bg: "rgba(240,171,252,0.08)" },
};

export const POSTS: Post[] = [
  {
    slug: "how-mmeko-keeps-fan-meets-and-fan-dates-safe",
    title: "How Mmeko Keeps Fan Meets and Fan Dates Safe",
    description:
      "Verified creators and fans, public venues only, strict time limits and payments held until the meet is done. Here is how Mmeko protects both sides.",
    excerpt:
      "Verified creators and fans, public venues, strict time limits and payments held until the meet is done. A plain look at every layer of protection.",
    category: "Safety & Trust",
    audience: "everyone",
    date: "2026-12-05",
    readMinutes: 5,
    featured: true,
    blocks: [
      { t: "p", v: "Meeting someone you only know online should never feel like a gamble. Mmeko is built so that fans and creators can meet with clear rules, verified identities and a record of everything that happens on the platform. This guide walks through each layer of protection." },
      { t: "h2", v: "Everyone is verified" },
      { t: "p", v: "Creators must complete ID verification before they can create a portfolio. The application includes your details, a photo of you holding a handwritten note and a clear photo of your valid ID. Our team reviews every application, so every creator on Mmeko is a real, verified person." },
      { t: "p", v: "Fans verify too. Before booking, a fan uploads a government ID and a selfie holding that ID. This is done once through the Universal Passport. Creators only receive booking requests from verified fans and can review the fan’s ID and selfie before accepting. Real names and ID details are kept strictly private and are never shown to the public." },
      { t: "h2", v: "Short, structured and in public" },
      { t: "ul", v: [
        "A Fan Meet is limited to a maximum of 30 minutes.",
        "A Fan Date is limited to a maximum of 1 hour.",
        "These time limits are fixed and cannot be extended.",
        "Every platform-arranged meeting must take place in a public venue such as a cafe, hotel lobby, restaurant or mall.",
        "Private residences, hotel rooms and other non-public spaces are not allowed.",
      ] },
      { t: "h2", v: "Payment is held until the meet is complete" },
      { t: "p", v: "Fans pay upfront, but the money is not handed to the creator straight away. Mmeko holds it in a pending balance until the booking is marked complete. That protects fans from paying for a meet that never happens, and protects creators from doing the work and not being paid." },
      { t: "h2", v: "The chat is the paper trail" },
      { t: "p", v: "All communication between creators and fans must happen on Mmeko. Creators are encouraged to message when they leave home, when they arrive and when they are at the meeting spot. If there is ever a dispute, Mmeko reviews the on-platform chat history, the time logs and the booking history, not anyone’s version of events after the fact." },
      { t: "h2", v: "Mmeko checks that it happened, not how it felt" },
      { t: "p", v: "Mmeko does not judge the quality of a date or either person’s personal experience. We only verify whether the meet or date took place. If the chat history confirms the creator arrived and the meeting happened, payment is released to the creator in full." },
      { t: "h2", v: "If something goes wrong" },
      { t: "p", v: "Use the Report button on any profile or message and our team will review it. For disputes, bugs or urgent help, open a Support Ticket inside the app. We respond within 24 hours." },
      { t: "note", v: "Mmeko is responsible for the booking, verification and payment system. What happens after the booked session ends is outside the platform’s responsibility, so always use good judgment and stay in public places." },
      { t: "links", v: [
        { label: "Community Guidelines", href: "/guidelines" },
        { label: "Support & FAQ", href: "/support" },
      ] },
    ],
  },
  {
    slug: "how-booking-payments-are-protected-on-mmeko",
    title: "Where Your Money Goes During a Booking: How Mmeko Protects Payments",
    description:
      "Payments are held by Mmeko until the meet is marked complete. Learn about refunds, cancellations, the 18-day window and how Fan Calls are billed.",
    excerpt:
      "Payments are held by Mmeko until the meet is marked complete. Here is exactly what happens to the money, and what happens if plans change.",
    category: "Safety & Trust",
    audience: "everyone",
    date: "2026-12-04",
    readMinutes: 5,
    blocks: [
      { t: "p", v: "Paying a stranger upfront is what makes most people hesitate. On Mmeko, the money never goes to a stranger. It goes to a protected holding balance, and it only moves when the booking is done." },
      { t: "h2", v: "Step by step: Fan Meet and Fan Date" },
      { t: "ol", v: [
        "The fan sends a booking request and pays upfront in Gold.",
        "The creator has up to 24 hours to accept. The price shown on the creator’s profile is the price of the booking.",
        "Once accepted, the money is held in a pending balance.",
        "After the meet or date, the fan taps Mark as Complete.",
        "The payment is released to the creator instantly.",
      ] },
      { t: "h2", v: "What if plans change?" },
      { t: "ul", v: [
        "If the fan cancels before the creator accepts, the fan receives a full refund.",
        "Once the creator accepts, the booking is final for the fan. Fans cannot cancel and the payment is non-refundable.",
        "If the creator cancels (they can cancel an accepted booking on the platform) or does not show up, the fan receives a full refund automatically.",
        "Repeated creator no-shows can lead to suspension or removal from the Fan Meet and Fan Date program.",
      ] },
      { t: "h2", v: "What if nobody marks it complete?" },
      { t: "p", v: "Creators have 18 days from the day the creator accepts to contact Mmeko Support if a fan refuses to mark a meet complete, does not show up or asks to cancel. If Support is not contacted within 18 days, the fan is automatically refunded on day 20." },
      { t: "p", v: "If a creator is sick or has an emergency, the booking can be rescheduled within that window. The fan’s payment stays secured in the meantime." },
      { t: "h2", v: "How Fan Calls are billed" },
      { t: "p", v: "Fan Calls work differently. Fans are charged per minute and the money moves to the creator live during the call. Nothing is deducted before the call starts. If a Fan Call is not started within 10 days after it is accepted, it expires automatically, no money is deducted and the fan can send a new request any time." },
      { t: "p", v: "After the call, the fan taps Mark as Complete on their request card. No payment moves at that point, because you have already been paid minute by minute, but it confirms the call and lets both sides leave reviews. Fan Calls count towards creator rankings just like Fan Meets and Fan Dates." },
      { t: "h2", v: "Why Gold?" },
      { t: "p", v: "Every payment on Mmeko is made in Gold, the platform’s internal currency. Because payments are digital credits and not card payments, there are no chargebacks. Creators can trust that a completed booking stays paid." },
      { t: "links", v: [
        { label: "Gold explained for fans", href: "/blog/what-is-gold-on-mmeko-how-fans-pay" },
        { label: "The 15-minute and 24-hour rules", href: "/blog/the-15-minute-rule-and-24-hour-rule-explained" },
      ] },
    ],
  },
  {
    slug: "the-15-minute-rule-and-24-hour-rule-explained",
    title: "The 15-Minute Rule and the 24-Hour Rule, Explained",
    description:
      "What happens when a fan goes silent at the meeting point, or never replies after booking? The 15-minute and 24-hour rules explained for creators and fans.",
    excerpt:
      "What happens when someone goes silent at the meeting point, or never replies after booking? Two simple rules keep everyone protected.",
    category: "Safety & Trust",
    audience: "everyone",
    date: "2026-12-03",
    readMinutes: 4,
    blocks: [
      { t: "p", v: "Two short rules decide what happens when communication breaks down. They exist so that creators are never left waiting or travelling for nothing, and so that fans know exactly what is expected of them." },
      { t: "h2", v: "The 15-Minute Rule" },
      { t: "p", v: "At the meeting point: if a creator arrives and the fan is silent, the creator messages the fan on Mmeko to say they have arrived. If there is no response within 15 minutes, the creator may leave and contact Support, and the payment is released to the creator immediately." },
      { t: "p", v: "After the meet or date: the creator taps Mark as Complete and may leave. The fan is reminded to release the payment. If it has not been released after 15 minutes, the creator can contact Support and it will be released immediately." },
      { t: "h2", v: "The 24-Hour Rule" },
      { t: "p", v: "If a fan books a creator and then goes silent, meaning no reply within 24 hours, the creator can contact Support and the payment will be released to the creator." },
      { t: "p", v: "The reasoning is simple. If a fan is not responding, there is no real arrangement. Creators should not have to keep waiting or travel when the other person has disappeared. Their protection is the chat record." },
      { t: "h2", v: "What this means for fans" },
      { t: "ul", v: [
        "Reply to booking messages promptly.",
        "Be reachable when the creator arrives at the meeting point.",
        "After the meet, tap Mark as Complete. This is what releases the payment, whether the meet went well or not.",
        "Going silent after booking means you forfeit the payment.",
      ] },
      { t: "h2", v: "What this means for creators" },
      { t: "ul", v: [
        "Keep every message on Mmeko. The chat is your proof.",
        "Tell the fan when you leave home, when you arrive and when you are at the meeting spot.",
        "You never need to chase or argue with the fan. Contact Support and we will review the record.",
      ] },
      { t: "note", v: "Both rules depend on the on-platform chat history. Arrangements made off the platform cannot be used as evidence." },
      { t: "links", v: [
        { label: "Community Guidelines", href: "/guidelines" },
        { label: "Support & FAQ", href: "/support" },
      ] },
    ],
  },
  {
    slug: "universal-passport-one-time-fan-verification",
    title: "The Universal Passport: One-Time Fan Verification Explained",
    description:
      "Verify once with a government ID and selfie, then book any creator on Mmeko. Learn what the Universal Passport is and why it exists.",
    excerpt:
      "Verify once with a government ID and a selfie, then book any creator on Mmeko without repeating the process.",
    category: "For Fans",
    audience: "fans",
    date: "2026-12-02",
    readMinutes: 3,
    blocks: [
      { t: "p", v: "Creators agree to meet people in person, so they need to know who is booking them. The Universal Passport is how Mmeko makes that possible without making fans repeat the same steps for every booking." },
      { t: "h2", v: "What is the Universal Passport?" },
      { t: "p", v: "It is Mmeko’s one-time verification system for fans. You upload a government ID and a selfie of you holding that ID. Once it is verified, you can book any creator on Mmeko without going through the full process again." },
      { t: "h2", v: "What you get" },
      { t: "ul", v: [
        "You only go through ID verification once.",
        "Your verified status works across all creators on the platform.",
        "Creators can trust who is booking them, so your requests are taken seriously.",
        "You never have to resubmit screening details for every new booking.",
      ] },
      { t: "h2", v: "Who can see my ID?" },
      { t: "p", v: "Creators only receive booking requests from verified fans, and they can review the fan’s ID and selfie before accepting. Your ID details are never shown to the public." },
      { t: "h2", v: "Why does Mmeko require it?" },
      { t: "p", v: "Verification keeps the platform safe, fair and authentic for everyone. Creators are verified with their own ID before they can create a portfolio, and the Universal Passport is the fan side of the same promise: every meet starts with trust." },
      { t: "links", v: [
        { label: "How Mmeko keeps meets safe", href: "/blog/how-mmeko-keeps-fan-meets-and-fan-dates-safe" },
        { label: "Browse creators", href: "/creators" },
      ] },
    ],
  },
  {
    slug: "how-to-become-a-verified-creator-on-mmeko",
    title: "How to Become a Verified Creator on Mmeko: Step by Step",
    description:
      "Apply, get approved, create your portfolio and start earning. A step-by-step guide to becoming a verified creator on Mmeko.",
    excerpt:
      "Apply, get approved, create your portfolio and start earning. Everything you need to know before you submit your application.",
    category: "For Creators",
    audience: "creators",
    date: "2026-12-01",
    readMinutes: 4,
    blocks: [
      { t: "p", v: "Becoming a creator on Mmeko takes four steps. Verification is what makes the platform trustworthy for fans, so it is worth getting right the first time." },
      { t: "h2", v: "Step 1: Apply" },
      { t: "p", v: "Fill out the Creator Application Form with your full name, date of birth, email and location. You will also upload a photo of you holding a handwritten note and a clear photo of your valid ID." },
      { t: "h2", v: "Step 2: Get approved" },
      { t: "p", v: "Our team checks every application to make sure all creators are real and verified. When you are approved you receive a notification and your Become a Creator button changes to Create Portfolio." },
      { t: "h2", v: "Step 3: Create your portfolio" },
      { t: "p", v: "Your portfolio is what fans see on your public profile. Keep it complete, up to date and professional. After you create it, your button changes to My Portfolio. If you delete it, it switches back to Create Portfolio." },
      { t: "h2", v: "Step 4: Start earning" },
      { t: "p", v: "Once your portfolio is live you can receive Fan Meets, Fan Dates and Fan Calls, and earn Gold. You can also use Pay-Per-View replies and Exclusive content. Earnings can be withdrawn in USDT or USDC (BEP20)." },
      { t: "h2", v: "Tips for a smooth approval" },
      { t: "ul", v: [
        "Double-check every detail before submitting. Incomplete or unclear applications may be rejected.",
        "Make sure your ID photo is sharp, uncropped and readable.",
        "Use your own real information. Misrepresenting your identity leads to removal.",
      ] },
      { t: "note", v: "Your real name and ID details are kept strictly private and are never visible to fans or the public." },
      { t: "links", v: [
        { label: "Start your application", href: "/be-a-creator" },
        { label: "How creators get paid", href: "/blog/how-creators-get-paid-on-mmeko" },
      ] },
    ],
  },
  {
    slug: "how-creators-get-paid-on-mmeko",
    title: "How Creators Get Paid on Mmeko: Gold, Payouts and Fees",
    description:
      "Creators keep 100% of their earnings on Mmeko. Learn how Gold converts to USD, how payouts work and what the network fee is.",
    excerpt:
      "Creators keep 100% of what they earn. Here is how Gold converts to dollars, how payouts work and what the network fee covers.",
    category: "For Creators",
    audience: "creators",
    date: "2026-11-30",
    readMinutes: 5,
    blocks: [
      { t: "p", v: "Mmeko has no subscriptions and no commission on your earnings. This article explains how pricing, earnings and withdrawals work from end to end." },
      { t: "h2", v: "Gold is a fixed-value currency" },
      { t: "p", v: "Prices on Mmeko are set in Gold, the platform’s internal currency. 1 Gold equals $0.04 USD. It does not go up or down in value and it is not a speculative cryptocurrency. For example, if you want to charge $2, you set the price to 50 Gold." },
      { t: "p", v: "When a fan pays 50 Gold, your earnings page shows $2. When you request a payout, you receive the full $2." },
      { t: "h2", v: "You keep 100%" },
      { t: "p", v: "When fans spend Gold on Fan Calls, Fan Meets, Fan Dates, Pay-Per-View replies or Exclusive content, the full value goes to your earnings dashboard. Mmeko does not take a cut." },
      { t: "h2", v: "How does Mmeko make money, then?" },
      { t: "p", v: "Mmeko earns through a processing fee when fans purchase Gold. Creators are never charged commissions or subscription fees." },
      { t: "h2", v: "When you are paid" },
      { t: "ul", v: [
        "Fan Meet and Fan Date: the payment is held until the fan taps Mark as Complete, then released to you instantly.",
        "Fan Call: fans are charged per minute and the money moves to you live during the call.",
        "Pay-Per-View and Exclusive content: you earn when a fan unlocks it.",
      ] },
      { t: "h2", v: "Withdrawing" },
      { t: "p", v: "Once a booking is complete, you can request a payout whenever you like. Withdrawals are paid instantly in USDT or USDC (BEP20) to your connected wallet." },
      { t: "h2", v: "What is the $1 deduction?" },
      { t: "p", v: "Each withdrawal has a fixed $1 network transaction fee. It covers blockchain gas costs on the Binance Smart Chain and keeps payouts fast. Because gas fees change, a standard $1 fee is applied for stability. It is not a platform charge." },
      { t: "links", v: [
        { label: "How booking payments are protected", href: "/blog/how-booking-payments-are-protected-on-mmeko" },
        { label: "Support & FAQ", href: "/support" },
      ] },
    ],
  },
  {
    slug: "how-creator-rankings-work-on-mmeko",
    title: "How Creator Rankings Work on Mmeko (and Why You Can’t Buy Them)",
    description:
      "Mmeko rankings blend booking reliability, reply speed, portfolio views, profile quality and online status. No paid boosts, ever. Here is how to improve yours.",
    excerpt:
      "Rankings reward creators who show up: complete bookings, reply fast and keep a strong profile. They can’t be bought, and new creators get a head start.",
    category: "For Creators",
    audience: "creators",
    date: "2026-12-12",
    readMinutes: 5,
    blocks: [
      { t: "p", v: "Creator rankings on Mmeko are based on merit. There is no paid placement, no boosted rankings and no paid promotion of any kind. Your position comes from how you actually show up on the platform: how reliably you complete bookings, how quickly you reply, how often registered users view your portfolio and whether you are online." },
      { t: "h2", v: "What decides your ranking" },
      { t: "ol", v: [
        "Booking reliability. Completing the bookings you accept raises your ranking. Cancelling after you have accepted, or letting an accepted booking expire, lowers it. If you do cancel an accepted booking, the fan is refunded automatically. Requests you decline and bookings a fan withdraws before you accept never count against you.",
        "Replies. How often you answer fans who message you, and how quickly. A reply within a day counts as responding, and faster replies help more.",
        "Portfolio views from registered users. More views help, but with diminishing returns, so a very popular portfolio cannot pull away forever.",
        "Profile quality. Several photos, a clear description and your availability filled in.",
        "Online status. Being online gives you a boost, but it no longer beats everything else.",
      ] },
      { t: "h2", v: "New creators get a head start" },
      { t: "p", v: "New creators receive a temporary visibility boost for roughly their first 30 days so fans can discover them. The boost fades day by day, and it ends early if a creator cancels an accepted booking or lets one expire." },
      { t: "h2", v: "Why a creator with fewer views may appear above you" },
      { t: "p", v: "Ranking blends several signals, so views are only one part. A creator with fewer views can rank higher because they reply faster, complete more of their bookings, have a fuller profile, are online right now or are new. Creators with very similar scores are also rotated slightly each day so everyone gets seen." },
      { t: "h2", v: "How to improve your ranking" },
      { t: "ul", v: [
        "Reply to fan messages quickly, ideally within the hour.",
       "Only accept bookings you can complete, and complete them.",
        "After a Fan Call, ask your fan to tap Mark as Complete. A call that expires without it lowers your score.",
        "Go online whenever you are available.",
        "Share your booking page so more registered users view your portfolio.",
        "Keep your portfolio complete, updated and professional.",
      ] },
      { t: "h2", v: "Who can see my reply and completion stats?" },
      { t: "p", v: "Your portfolio shows Replies, Completed and Reviews. The details, such as how fast you reply, your response rate, your completed bookings and your completion rate, are visible to VIP members. New creators show as “New here” or “New to booking” until they have enough activity, and a completion percentage only appears once you have at least two completed bookings. Booking completion covers Fan Meet, Fan Date and Fan Call." },
      { t: "h2", v: "Does ranking decide how many bookings I get?" },
      { t: "p", v: "A higher ranking increases your visibility to fans browsing the platform, which can lead to more views and booking requests. Your success still depends on your own outreach, your rates and how you use your booking page." },
      { t: "note", v: "Rankings cannot be bought or influenced by payment. Manipulating views, replies or bookings, for example with fake accounts, is not allowed and can lead to suspension." },
      { t: "links", v: [
        { label: "Browse creators", href: "/creators" },
        { label: "Support & FAQ", href: "/support" },
      ] },
    ],
  },
  {
    slug: "what-is-gold-on-mmeko-how-fans-pay",
    title: "What Is Gold? How Fans Pay on Mmeko",
    description:
      "Gold is Mmeko’s in-app currency: 1 Gold = $0.04. Learn how to buy Gold with USDT, what it unlocks and the refund and transfer rules.",
    excerpt:
      "Gold is the in-app currency used for calls, meets, dates and content. Here is how to buy it and what to know before you do.",
    category: "For Fans",
    audience: "fans",
    date: "2026-11-28",
    readMinutes: 4,
    blocks: [
      { t: "p", v: "Everything paid on Mmeko is paid in Gold. It keeps pricing consistent across the platform and removes chargebacks, which protects creators and keeps the system simple for fans." },
      { t: "h2", v: "What Gold is used for" },
      { t: "p", v: "Gold pays for Fan Calls, Fan Meets, Fan Dates, Pay-Per-View replies and Exclusive content. 1 Gold equals $0.04 USD, and that value is fixed." },
      { t: "h2", v: "How to buy Gold" },
      { t: "p", v: "You buy Gold with USDT on the BEP20 network (Binance Smart Chain). Your Gold balance appears instantly after the payment is confirmed. Mmeko earns a processing fee on Gold purchases, which is how the platform stays free for creators." },
      { t: "h2", v: "Good to know before you buy" },
      { t: "ul", v: [
        "Gold purchases are non-refundable, because Gold is a digital credit used inside the platform.",
        "Gold cannot be transferred to another user. It is linked only to your account.",
        "Gold never expires. Use it whenever you like for calls, meets or dates.",
        "The small gas fee you see in your wallet is a blockchain network fee, not a Mmeko charge.",
      ] },
      { t: "h2", v: "My payment failed but the funds left my wallet" },
      { t: "p", v: "Contact Support right away with your transaction hash (TXID). We will verify the payment and credit your account manually." },
      { t: "links", v: [
        { label: "How booking payments are protected", href: "/blog/how-booking-payments-are-protected-on-mmeko" },
        { label: "Support & FAQ", href: "/support" },
      ] },
    ],
  },
  {
    slug: "keep-your-mmeko-account-safe-recovery-phrase-and-biometric-login",
    title: "Keep Your Account Safe: Recovery Phrase and Biometric Login",
    description:
      "Your 12-secret-phrase, biometric login and passkeys: how to protect your Mmeko account and what to do if you lose access.",
    excerpt:
      "Your recovery phrase and biometric login are the keys to your account. Here is how they work and what to do if you lose access.",
    category: "Account & Rules",
    audience: "everyone",
    date: "2026-11-27",
    readMinutes: 4,
    blocks: [
      { t: "p", v: "Your Mmeko account is protected by your username and password, plus two backup options: a recovery phrase and biometric login. Understanding them now can save you a lot of trouble later." },
      { t: "h2", v: "Daily access: username and password" },
      { t: "p", v: "You sign in with your username and password. When you create an account, you are also given a unique 12-secret-phrase." },
      { t: "h2", v: "Your 12-secret-phrase" },
      { t: "p", v: "The phrase is your backup key. If you forget your password, you can enter the phrase to reset your access and set a new password. It is fixed and cannot be changed, so store it somewhere safe and private. Never share it with anyone." },
      { t: "h2", v: "Biometric login" },
      { t: "p", v: "You can add biometric login, for example a fingerprint or face unlock saved as a passkey. If your passkey is synced to your Google or Apple account, you can keep using your account on a new phone, and view or save your phrase again from Settings." },
      { t: "h2", v: "If you lose everything" },
      { t: "p", v: "If you have lost your password, your phrase and every other way to sign in, your account cannot be recovered. You can create a new account and contact Support. After you verify that you own the old account, eligible earnings (creators) or your remaining Gold balance (fans) can be transferred to your new account. Purchased Gold cannot be withdrawn as cash." },
      { t: "p", v: "You have 6 months to create a new account, verify it and contact Support to request a transfer. After 6 months, transfer requests may be declined." },
      { t: "h2", v: "A quick checklist" },
      { t: "ul", v: [
        "Write down your 12-secret-phrase and keep it offline.",
        "Turn on biometric login and make sure your passkey is saved to your Google or Apple account.",
        "Use a strong password you do not use anywhere else.",
        "Never share your phrase, even with someone claiming to be Mmeko staff.",
      ] },
      { t: "links", v: [
        { label: "Support & FAQ", href: "/support" },
        { label: "Terms and Conditions", href: "/T_%26_C" },
      ] },
    ],
  },
  {
    slug: "mmeko-community-guidelines-in-plain-english",
    title: "Mmeko’s Community Guidelines in Plain English",
    description:
      "What is allowed on Mmeko and what is not: public content rules, meeting rules, respect, honesty and zero tolerance for illegal activity.",
    excerpt:
      "What is allowed, what is not, and what happens if the rules are broken. The community guidelines, without the legal language.",
    category: "Account & Rules",
    audience: "everyone",
    date: "2026-11-26",
    readMinutes: 5,
    blocks: [
      { t: "p", v: "Mmeko works because both sides can rely on the same rules. Here are the main ones in simple terms. The full text is on the Community Guidelines page." },
      { t: "h2", v: "Content rules" },
      { t: "ul", v: [
        "No visible nipples or genitals on the homepage, Ritual page or portfolio photos. Cleavage, bikinis and non-sexual skin exposure are fine, and content can be suggestive but not explicit.",
        "Explicit content is only allowed inside Exclusive content and Pay-Per-View (PPV).",
        "Posting explicit content in public areas results in a permanent ban.",
        "Child exploitation of any kind, real or implied, is never allowed.",
        "Only upload content that is yours or that you have full rights to share. Stolen or impersonated content is removed and the account banned.",
      ] },
      { t: "h2", v: "Meeting rules" },
      { t: "ul", v: [
        "Fan Meets last up to 30 minutes and Fan Dates up to 1 hour.",
        "All platform-arranged meetings take place in public venues.",
        "Keep all booking communication on Mmeko.",
      ] },
      { t: "h2", v: "No prostitution or escorting" },
      { t: "p", v: "Prostitution and escorting are strictly forbidden. Do not offer, request or arrange sex in exchange for money or gifts. Bookings on Mmeko must never include or promise sex as part of the agreement or payment." },
      { t: "h2", v: "Respect and honesty" },
      { t: "ul", v: [
        "Do not pressure anyone into meeting, chatting or sharing private content.",
        "Harassment, threats and coercion lead to immediate suspension.",
        "Do not misrepresent your identity, age or intentions.",
        "No spam or unsolicited promotion in messages.",
      ] },
      { t: "h2", v: "Zero tolerance for illegal activity" },
      { t: "p", v: "Drugs, underage content, weapons, fraud and illegal solicitation lead to a permanent ban, and may be reported to law enforcement." },
      { t: "h2", v: "When are accounts suspended or banned?" },
      { t: "p", v: "We only suspend or ban accounts when there is a clear violation of our Terms, suspected fraud or behaviour that puts the platform or other users at risk. Legitimate earnings already earned remain subject to our normal payout process." },
      { t: "links", v: [
        { label: "Full Community Guidelines", href: "/guidelines" },
        { label: "Terms and Conditions", href: "/T_%26_C" },
      ] },
    ],
  },
  {
    slug: "pay-per-view-replies-how-creators-lock-messages",
    title: "Pay-Per-View Replies: How Creators Lock Messages and Get Paid",
    description:
      "Pay-Per-View lets verified creators lock replies that fans unlock for a price. Learn how to turn on PPV and set your price in Gold.",
    excerpt:
      "Lock any reply behind a price you set. Verified creators can turn on Pay-Per-View in a few taps, with no approval needed.",
    category: "For Creators",
    audience: "creators",
    date: "2026-11-25",
    readMinutes: 3,
    blocks: [
      { t: "p", v: "Pay-Per-View (PPV) lets you send blurred or locked replies that fans unlock by paying your price. You keep 100% of what fans pay." },
      { t: "h2", v: "Who can use it?" },
      { t: "p", v: "PPV is available to every verified creator. There is no request and no approval process." },
      { t: "h2", v: "How to set it up" },
      { t: "ol", v: [
        "Get verified as a creator.",
        "Go to Settings and open Pay Per View, then tap Go to PPV Settings.",
        "Turn PPV on, set your price in Gold (the default is 100 Gold) and save.",
        "When replying to a fan, tap the padlock icon in the typing container to lock that reply.",
      ] },
      { t: "h2", v: "Pricing in Gold" },
      { t: "p", v: "1 Gold equals $0.04. A default price of 100 Gold is $4. When a fan unlocks the reply, the full amount appears in your earnings and can be withdrawn in USDT or USDC (BEP20)." },
      { t: "h2", v: "PPV and Exclusive content" },
      { t: "p", v: "Explicit content is only allowed inside PPV and Exclusive content, never in public areas such as the homepage, Ritual page or portfolio photos. Keep your public profile within the guidelines and use PPV and Exclusive for anything more private." },
      { t: "links", v: [
        { label: "How creators get paid", href: "/blog/how-creators-get-paid-on-mmeko" },
        { label: "Community Guidelines", href: "/guidelines" },
      ] },
    ],
  },
];

export const SITE = "https://mmeko.com";

export function getPost(slug: string): Post | undefined {
  return POSTS.find((p) => p.slug === slug);
}

export function sortedPosts(): Post[] {
  return [...POSTS].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function relatedPosts(post: Post, n = 3): Post[] {
  const same = sortedPosts().filter((p) => p.slug !== post.slug && p.category === post.category);
  const rest = sortedPosts().filter((p) => p.slug !== post.slug && p.category !== post.category);
  return [...same, ...rest].slice(0, n);
}

export function slugifyHeading(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}