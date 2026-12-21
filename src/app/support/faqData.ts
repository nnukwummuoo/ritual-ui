export type FAQItem = { question: string; answer: string };
export type FAQSection = { icon: string; title: string; items: FAQItem[] };
export type CategoryKey = "general" | "fans" | "creators";

export const CATEGORY_KEYS: CategoryKey[] = ["general", "fans", "creators"];

export const CATEGORY_LABELS: Record<CategoryKey, { label: string; heading: string; blurb: string }> = {
  general: {
    label: "General",
    heading: "General FAQ",
    blurb: "Account basics, Gold, safety and rules on Mmeko.",
  },
  fans: {
    label: "For Fans",
    heading: "FAQ for Fans",
    blurb: "Booking, rates, Fan Meet, Fan Date and Fan Call on Mmeko.",
  },
  creators: {
    label: "For Creators",
    heading: "FAQ for Creators",
    blurb: "Applying, protection, PPV and payouts for creators on Mmeko.",
  },
};

// ⬇ paste FAQ_DATA right below this line

export const FAQ_DATA: Record<CategoryKey, FAQSection[]> = {
  general: [
    {
      icon: "🔑",
      title: "Getting Started",
      items: [
        {
          question: "How do I create an account?",
          answer:
            "Sign up with a username and password. You will also be given a unique 12-secret-phrase for recovery.",
        },
        {
          question: "What is the 12-secret-phrase?",
          answer:
            "It's your backup key. If you forget your password or lose access, you can use the 12-secret-phrase to recover your account. For an extra way back in, add biometric login in Settings → Account.",
        },
        {
          question: "What if I lose my 12-secret-phrase?",
          answer:
            "If you can still sign in with biometric login (for example a passkey synced to your Google or Apple account), you can keep using your account and view or save your phrase again from Settings. If you have lost your password, your phrase and every other way to sign in, your account cannot be recovered. Keep it safe. You can create a new account and contact Support: after you verify you own the old account, eligible earnings (creators) or your remaining Gold balance (fans) can be transferred to you. Purchased Gold cannot be withdrawn as cash.",
       },
      ],
    },
    {
      icon: "🪪",
      title: "Account Types",
      items: [
        {
          question: "Can a fan account earn money or switch to a creator account?",
          answer:
            "No. A fan account is for booking and supporting creators. It can't earn Gold, and once an account is verified as a fan it can't be switched to a creator account. If you want to earn on Mmeko, you need a separate creator account, and you must apply and get verified as a creator.",
        },
        {
          question: "Can a creator account switch to a fan account?",
          answer:
            "No. Once an account is verified as a creator, it can't be switched to a fan account, and it can't be used to book other creators as a fan. If you want to book creators as a fan, create a separate account and complete fan verification there.",
        },
        {
          question: "Which account type should I choose?",
          answer:
            "Choose based on what you want to do: book creators and spend Gold (fan), or offer Fan Calls, Fan Meets, Fan Dates and content and earn Gold (creator). Decide before you verify, because the choice can't be changed afterwards.",
        },
      ],
    },
    {
      icon: "💰",
      title: "Gold & Payments",
      items: [
        {
          question: "What is Gold?",
          answer:
            "⭐ Gold is the in-app currency used for all paid features such as PPVs, Exclusive Contents, Fan Call, Fan Meet, and Fan Experience.\n1 Gold = $0.04 USD.",
        },
        {
          question: "How do I buy Gold?",
          answer:
            "🪙 You can buy Gold using USDT (BEP20 - Binance Smart Chain).\nYour Gold balance will appear instantly after payment is confirmed.",
        },
        {
          question: "Is Gold refundable?",
          answer:
            "🚫 No. All Gold purchases are non-refundable, as they are converted digital credits used within the platform.",
        },
        {
         question: "Can I transfer Gold to another user?",
          answer:
            "🔒 Gold is linked to your account and can't be transferred between regular accounts. The only exception is a Gold gift: a fan can send Gold to a verified creator from the chat. Gold gifts are final once sent.",
        },
        {
          question: "Can I send Gold to a creator?",
          answer:
            "🪙 Yes, if you have a fan account. Open your chat with the creator, tap the gold coin at the top, enter an amount and send. It shows in the chat as a Gold message and is taken from your Gold balance right away.\n\nGold gifts are final and can't be refunded or recalled. A gift doesn't entitle you to a meeting, content or a reply. If you don't have enough Gold, you'll see a \"Get more Gold\" button.",
        },
        {
          question: "What happens if I don't use my Gold?",
          answer: "💎 Your Gold never expires. You can use it anytime for calls, meets, or dates.",
        },
        {
          question: "Why is there a small gas fee during payment?",
          answer:
            "⚙ Gas fees are blockchain network fees, not platform charges.\nWe only collect the exact amount your wallet sends.",
        },
        {
          question: "What if my payment fails but funds are deducted?",
          answer:
            "📨 Contact Support immediately with your transaction hash (TXID).\nWe'll verify and credit your account manually.",
        },
      ],
    },
    {
      icon: "🪙",
      title: "Rituals & Gold Gifts",
      items: [
        {
question: "What is a Ritual?",
          answer:
            "A Ritual is a creator's daily story, told in 15 panels with subtitles. Creators share the before, during and after of a fan meet or date, post reaction photos, or go behind the scenes: anything real, anything yours. Rituals live for 30 days and are archived to the creator's profile forever, keeping fans coming back every day.",
        },
        {
          question: "What does a Ritual need before it can be posted?",
          answer:
            "Exactly 15 panels, a subtitle on every panel and a title of up to 30 characters. Adding a song is optional. Only verified creators can post Rituals.",
        },
        {
          question: "What can a creator share in a Ritual?",
          answer:
            "Fan meets: how your fan meet or date went, where you met, how it felt and what you talked about. Reactions: photos with subtitles that capture fan reactions, your reactions, the venue and the vibe.",
        },
        {
          question: "How do I gift Gold to a creator?",
          answer:
            "You can send Gold directly on a creator's Rituals to support their creative content and show appreciation. Tap the gold coin next to the like and comment buttons, choose an amount and send. The Gold comes from your purchased Gold balance.",
        },
        {
          question: "Can I send Gold without anyone seeing my name?",
          answer:
            "Yes. Tick \"Gift anonymously\" before you send. Your name and photo are hidden from everyone, including the creator, and you show up as \"Anonymous gifter\".",
        },
        {
          question: "Who can see who sent Gold on a Ritual?",
          answer:
            "Everyone can see the top gifters and the full list of gifters, with their photo and first name. Only the creator who posted the Ritual can see how much each person sent. Anonymous gifters never show their identity.",
        },
        {
          question: "Where does the Gold go?",
          answer:
            "Straight to the creator's earnings. Creators can later request a payout, converted to USD and paid to their USDT or USDC wallet.",
        },
        {
          question: "Can creators send Gold on Rituals?",
          answer:
            "No. Gold gifts come from fans. If you are a creator and tap the gold coin, you'll see a short note explaining this.",
        },
        {
          question: "Where do I see my Gold gifts?",
          answer:
            "In your Gold history. Fans see \"Gold gift sent to … on a ritual\" and creators see \"Gold gift received from … on your ritual\". Creators also get a notification, and anonymous gifts show as \"Someone\".",
        },
        {
          question: "Can I take back a Gold gift?",
          answer:
            "Gold gifts are sent instantly and can't be taken back, so double-check the amount before you send.",
        },
        {
          question: "Who can post Rituals?",
          answer:
            "Only verified creators can post Rituals. Fans can watch, like, comment and send Gold.",
        },
        {
          question: "What happens to a Ritual after 30 days?",
          answer:
            "It leaves the home feed and the Rituals page and is archived on the creator's profile forever, where it can still be viewed.",
        },
      ],
    },
    {
      icon: "🚫",
      title: "Safety & Rules",
      items: [
       {
  question: "Can I post explicit content?",
  answer: "Not in public areas ❌. Visible nipples or genitals are strictly prohibited on the homepage, ritual page, and portfolio photos. Explicit content is only allowed inside Exclusive content sections, direct messages, and PPV (Pay-Per-View) content. Posting explicit content in public areas = permanent ban. No warnings, no second chances.",
},
        {
          question: "What if a fan/creator breaks the rules?",
         answer: "Use the Report button. Our team will review immediately and take action.",
        },
        {
          question: "When can an account be suspended or banned?",
          answer: "We only suspend or ban accounts when there is a clear violation of our Terms, suspected fraud, or behavior that puts the platform or other users at risk. Legitimate earnings already earned remain subject to our normal payout process.",
        },
      ],
    },
    {
      icon: "🛠",
      title: "Account & Access",
      items: [
        {
          question: "How do I log in?",
          answer: "Use your username and password.",
        },
        {
          question: "How do I recover my account?",
          answer:
            "Enter your 12-secret-phrase. It will reset your access and let you set a new password.",
        },
        {
          question: "Can I change my 12-secret-phrase?",
          answer: "No. It is fixed. Protect it carefully.",
        },
      ],
    },
    {
      icon: "⚠",
      title: "Reminder",
      items: [
        {
          question: "Username + Password = Daily Access.",
          answer: "12-Secret-Phrase = Your only backup key.",
        },
      ],
    },
    {
      icon: "💬",
      title: "Contact Support",
      items: [
        {
          question: "For disputes, bugs, or urgent help:",
          answer: "📩 Open a Support Ticket inside the app.\n🕒 Response Time: within 24 hours.",
        },
      ],
    },
  ],

  fans: [
    {
      icon: "🤝",
      title: "Fan Meet & Fan Date",
      items: [
        {
          question: "What are Fan Meet and Fan Date for?",
          answer:
            "🤝 Fan Meet – A short, casual meeting where you can greet your favorite creator, chat, and even take a selfie. It's about making a quick personal connection - limited to 30 minutes maximum for safety and fairness.\n\n🍽 Fan Date – A slightly more relaxed session where you spend time together in a safe public place — like grabbing coffee, eating, or walking — capped at 1 hour for safety and fairness.",
        },
      ],
    },
    {
      icon: "🚌",
      title: "Rate",
      items: [
        {
          question: "Why do I have to pay?",
          answer:
            "💡 Creators give their time to meet fans. To keep it fair and safe, fans cover their travel costs so creators don't lose money when showing up.",
        },
        {
          question: "How is the meet-up rate decided?",
          answer:
            "🚌 Meet-up prices are set by each creator individually. Creators have full control over their rates, and fans simply send a paid request based on the price listed. There are no negotiations through the platform — the price shown is the price for the booking.",
        },
        {
          question: "Do I still pay if the creator cancels?",
          answer: "❌ No. If a creator cancels a booking, including one they already accepted, your payment is automatically refunded to you in full.",
        },
        {
          question: "Do I get a refund if I cancel?",
          answer:
          "✅ Yes, if you cancel before the creator accepts your request → full refund.\n⚠ No, you can't cancel after the creator accepts your request → payment is non-refundable.",
        },
        {
          question: "Can I choose where we meet?",
          answer:
            "📍 Some creators add a preferred meet-up location to their portfolio. In most cases you can keep it or use the \"Change location\" button to suggest your own public place when you send your request.\n\n🔒 If a creator marks their location as Fixed, you'll see a \"Fixed Location\" badge and can only book at that spot. Either way, the venue must be a public place.",
        },
        {
          question: "Is this safe?",
          answer:
            "🛡 Yes. Fan Meet is capped at 30 minutes and Fan Date at 1 hour, and must take place in a public location.",
        },
      ],
    },
   {
      icon: "⭐",
      title: "Reviews",
      items: [
        {
          question: "Who can leave a review?",
          answer:
            "Only people who completed a booking together. Once a booking is completed, a fan can review the creator and a creator can review the fan on the review screen. Nobody can leave a review unless they completed a booking with that person, so every review comes from a real meet-up.",
        },
        {
          question: "Can creators review fans?",
          answer:
            "Yes. After a booking is completed, the creator can leave a review for the fan on the review screen. VIP members can see the reviews creators have left on them.",
        },
        {
          question: "Who can see reviews?",
          answer:
            "Everyone can see a creator's star average. VIP members can also see the full review count and read the individual reviews.",
        },
        
      ],
    },
   {
      icon: "👑",
      title: "VIP for Fans",
      items: [ 
        {
          question: "What does VIP give me as a fan?",
          answer:
        "👑 A golden lion badge, a lion entrance effect in VIP chats and profiles, priority chats, creator insights (reply speed, completion rate and reviews), the reviews creators have left on you, the Most Booked and Fastest Replies filters on the Creators page, and a 1-on-1 support concierge with dispute protection.",
        },
        {
          question: "How much is VIP?",
          answer:
            "150 Gold for 30 days. Auto-renewal is on by default, and you can turn it off any time. Your VIP stays active until the end of the period you paid for.",
        },
       {
          question: "Can I see the reviews creators leave about me?",
          answer:
            "Yes, with VIP. You can read the reviews creators have left on your profile, so you always know where you stand and how to keep your booking reputation strong. Without VIP these reviews are hidden.",
        },
        {
          question: "Can I see a creator's reviews and reply stats before I book?",
          answer:
            "Yes, with VIP. You can read what other fans say about a creator and see how often and how fast they reply and how reliably they show up for bookings.",
        },
        {
          question: "Which filters are VIP-only?",
          answer:
            "On the Creators page, \"Most Booked\" and \"Fastest Replies\" are for VIP members. They use the same booking and reply records as the ranking. All other filters are free for everyone.",
        },
        {
          question: "What do the lion badge and priority messaging do?",
          answer:
            "The golden lion badge shows next to your name on your profile, messages, comments and requests. Priority messaging moves your chats to the top of a creator's inbox, and the lion effect plays when you enter VIP chats and profiles. None of this changes whether a creator accepts you.",
        },
        {
          question: "Does VIP help me get accepted by creators?",
          answer:
            "No. Creators accept or decline requests at their own discretion. VIP doesn't change that.",
        },
      ],
    },
    {
      icon: "🔄",
     title: "Fan Meet / Fan Date Expiration",
      items: [
        {
          question: "What is the Card Expiration Rule?",
          answer:
            "⏳ Fan Meet and Fan Date bookings should take place within 14 days. To give everyone time to finish, the booking card stays active for 20 days after the creator accepts, as a completion grace period.\nIf the booking has not been marked complete, and the creator has not contacted Support by day 18, the card expires automatically on day 20 and the fan is refunded in full.",
        },
        {
          question: "Why does Mmeko hold my payment for up to 20 days?",
          answer:
            "🔒 Your payment is held safely (escrow) until the meet or date is done, so neither side is left exposed. Fan Meet and Fan Date bookings should normally take place within 14 days of the creator accepting. The extra days are a grace period that gives people time to reschedule after an emergency or illness, reach Support if something goes wrong, and mark the booking complete.\nOnce you tap \"Mark as Complete\", the creator is paid instantly. If nothing is marked complete and no complaint is filed, the card expires on day 20 and you are refunded in full automatically.\nFan Calls are different: nothing is held, since you're billed per minute during the call.",
        },
        {
          question: "What happens if the meet or date doesn't happen within 18 days?",
          answer:
            "🕒 If 18 days pass after the creator accepts and the fan didn't mark it as complete, the system automatically refunds the fan's payment on day 20.",
        },
      ],
    },
    {
      icon: "📞",
      title: "Fan Call",
      items: [
        {
          question: "What is Fan Call?",
         answer: "📞 Fan Call is a live call where fans pay per minute, and both sides track it in real time.",
        },
        {
          question: "Do I need to mark a Fan Call as complete?",
          answer:
            "✅ Yes. When the call is over, tap \"Mark as complete\" on your request card. You're already charged per minute during the call, so nothing more is deducted. Marking it complete confirms the call, counts it towards the creator's record and lets you both leave a review.",
        },
      ],
    },
    {
      icon: "❓",
      title: "Fan Call Expiration",
      items: [
        {
          question: "What happens if my Fan Call request isn't answered or started?",
          answer:
            "🕒 If your Fan Call doesn't start within 10 days after acceptance, it expires automatically.\nNo money is deducted, and you can always send a new request later.",
        },
        {
          question: "Will I lose any gold or balance if it expires?",
          answer: "💰 No. Fan Call payments are only deducted during the live call, not before.",
        },
        {
          question: "Why is there a 10-day limit?",
          answer: "⏳ This helps fans and creators stay active and ensures requests don't pile up or get forgotten.",
        },
      ],
    },
    {
      icon: "❓",
      title: "Attendance & No-Show Policy",
      items: [
         {
          question: "What if I didn't show up?",
          answer:
            "❌  Cancellations are not allowed after acceptance. If you don't show up, or request a cancellation, your payment is forfeited to the creator.",
        },
        {
          question: "What if a creator doesn't show up for a Fan Meet or Fan Date?",
          answer:
            "⚠ If a creator fails to appear or cancels last-minute, the fan will receive a full refund of the payment.\nRepeated no-shows by creators may result in account suspension or removal from the Fan Meet/Fan Date program.",
        },
 {
          question: "How do both sides stay protected?",
          answer:
            "🛡 The platform tracks confirmations, time logs, booking history and chat history.\nWe recommend both sides keep all communication and arrangements within the Mmeko platform. This ensures a clear paper trail, protects creators and fans, and makes dispute resolution simple and transparent.",
        },
      ],
    },
    {
      icon: "🛂",
      title: "Universal Passport",
      items: [
        {
          question: "What is the Universal Passport?",
          answer:
            "The Universal Passport is Mmeko's one-time verification system for fans.\n\nYou verify your account once by uploading a government ID and a selfie holding that ID. After that, you can book any creator on Mmeko without repeating the full verification process every time.\n\nThis means:\n• You only go through ID verification once\n• Your verified status works across all creators on the platform\n• Creators can trust who's booking them\n• You avoid having to resubmit screening details for every new booking\n\nIt's designed to make booking smoother for you while giving creators the security they need.",
        },
        {
          question: "Who can see my ID and selfie?",
          answer:
            "Only the creator you send a booking request to, and only so they know who they are meeting. Your ID and selfie are never public and are not shown to other fans or other creators.\n\nOnce the booking is over (completed, declined, cancelled, expired or refunded), the creator's access to those documents is automatically removed. A creator you book later sees them only for that new booking.",
        },
      ],
    },
    {
      icon: "🔐",
      title: "Lost Account Access",
      items: [
        {
          question: "What if I lose access to my account?",
          answer:
            "We cannot recover access to a lost account. If you lose access, you must create a new account, complete fan verification using a valid government-issued ID and selfie, and contact Support. Once we verify to our satisfaction that you owned the previous account, we may transfer any eligible, undisputed Gold balance to your new account, subject to our verification checks and platform rules. Purchased Gold has no cash value and cannot be redeemed or withdrawn for cash. We may deny a request if ownership cannot be confirmed or if we suspect fraud or policy violations.",
        },
        {
          question: "Is there a time limit to get my Gold back?",
          answer:
            "Yes. You must create a new account, complete fan verification using a valid government-issued ID and selfie, and contact Support within twelve (12) months of losing access to your previous account (or from your last recorded account activity, if the exact date cannot be determined) to request a transfer of any eligible, undisputed Gold balance to your new account. After twelve (12) months of inactivity, accounts are automatically and permanently deleted, and transfer requests can no longer be processed.",
        },
      ],
    },
  ],

  creators: [
    {
      icon: "✨",
      title: "How to Become a Creator",
      items: [
        {
          question: "Step 1: Apply",
          answer:
            "🪪 Fill out the Creator Application Form with your details:\n\n• Full name, date of birth, email, and location\n• A photo of you holding a handwritten note\n• A clear photo of your valid ID\n\nOnce submitted, your application will be reviewed by our team.\n\nNote: accounts that are already verified as a fan can't apply to become a creator. Use a separate account for that.",
        },
        {
          question: "Step 2: Get Approved",
          answer:
            "✅ Our team checks every application to make sure all creators are real and verified.\nOnce approved, you'll receive a success notification and your \"Become a Creator\" button will automatically change to \"Create Portfolio.\"",
        },
        {
          question: "Step 3: Create Your Portfolio",
          answer:
            "🎨 Your portfolio is what fans will see on your public profile.\nAfter creating it, your button changes to \"My Portfolio.\"\nIf you delete it, it switches back to \"Create Portfolio.\"",
        },
        {
          question: "Step 4: Start Earning",
          answer:
            "💡 Once your portfolio is live, you can start receiving Fan Meets, Fan Dates, and Fan Calls — and earn Gold that you can withdraw in USDT or USDC (BEP20).",
        },
        {
          question: "Important Note",
          answer:
            "🔒 Verification is done to keep the platform safe, fair, and authentic for both creators and fans.\nIncomplete or unclear applications may be rejected, so double-check your details before submitting.",
        },
      ],
    },
    {
      icon: "🛡",
      title: "Your Protection",
      items: [
        {
          question: "What happens if a fan claims they had a bad experience or that you left early?",
          answer:
            "Mmeko does not judge the quality or content of the date; we only verify that the meet occurred. Here's exactly how you're protected:\n\n• The Paper Trail: Keep your communication on the Mmeko platform. Let the fan know when you're leaving home, when you arrive, and when you're at the meeting point.\n• No \"He Said, She Said\": If a fan attempts a dispute, Mmeko reviews the platform chat history — not the fan's version of events. Their word means nothing when the chat logs prove you arrived and were present.\n• Guaranteed Payouts: A fan cannot reduce or withhold your payment based on what happened during the date. Either the meet occurred, or it didn't.",
        },
        { 
          question: "Clear Payment Release Rules (15 Minutes Rule)",
          answer:
            "If the fan goes silent at the meeting point:\nMessage them that you have arrived. If they don’t respond within 15 minutes, leave and contact Support. We will release your payment immediately.\n\nAfter the date:\nClick the “Mark as Complete” button and leave. The fan will be reminded to release the funds. If you still haven’t received payment after 15 minutes, contact Support and we will release it to you immediately.\n\nYou never need to chase or argue with the fan. The chat record is enough.",
        },
        {
          question: "What if the fan stops responding? (24 Hour Rule)",
          answer: 
          "If a fan books you and then goes silent before you meet, you are still protected. Keep all communication inside the Mmeko chat. If they don’t reply within 24 hours, contact Support and we will release the payment to you.\n\nThe reason is simple: if a fan is not responding, there is no real arrangement. You shouldn’t have to keep waiting or travel when they have gone silent. Your protection is in the chat record." 
        },
        {
          question: "What if I get sick or have an emergency and can't make a booking?",
          answer:
            "You have up to 18 days from the day the creator accepts to reschedule. The fan's payment stays secured during this time, so you don't lose the booking or feel pressured to rush back before you're ready.",
        },
        {
          question: "Can a fan cancel a request I already accepted?",
          answer:
            "❌ No. Once a creator accepts a request, it is final. If a fan does not show up, or asks to cancel, contact Support immediately and we will review and release your payment immediately. If Support is not contacted within 18 days from the day the creator accepts, the payment will be automatically refunded to the fan.",
        },
        {
          question: "Can I cancel a booking I already accepted?",
          answer:
            "Yes. You can cancel an accepted booking directly on Mmeko. When you do, the fan's payment is automatically refunded to them, and you earn nothing from that booking. Please only accept bookings you can complete, because cancelling after accepting lowers your ranking.",
        },
        {
          question: "What If a fan refuses to mark a meet/date as complete, doesn't show up or asks to cancel?",
          answer: "Simply contact mmeko support and we will release your payment immediately. We always have your back.",
        },
        {
          question: "How many days do I have to contact Mmeko Support if a fan refuses to mark a meet/date as complete, doesn’t show up, or asks to cancel?",
          answer:
            "You have 18 days from the day the creator accepts to contact Mmeko Support. If Support is not contacted within 18 days, the fan will automatically receive a refund on day 20.",
        },
        {
          question: "Does Mmeko truly automatically send you a fan\'s government ID and selfie confirmation?",
          answer:
            'Fans verify their Mmeko account first by uploading a government ID and a selfie holding that ID. The moment they click "Request" on your booking page, Mmeko automatically deducts full payment and sends you their verified ID and selfie confirmation - all before you accept or confirm anything. When you receive a booking request, you simply click "View details" and you will see the fan\'s ID and a selfie holding that ID. No chasing, No manual screening. This ensures a smoother, more professional experience for both sides right from the start.',
        },
        {
          question: "Why do fans trust Mmeko?",
          answer: "Hesitant fans prefer Mmeko because their payment is protected until the booking is complete. Instead of handing money to a stranger, Mmeko holds it securely, giving them confidence to pay upfront.",
        },
         {
          question: "How do both sides stay protected?",
         answer: "🛡 The platform tracks confirmations, time logs, booking history and chat history.\nWe recommend both sides keep all communication and arrangements within the Mmeko platform. This ensures a clear paper trail, protects creators and fans, and makes dispute resolution simple and transparent.",
        },
        {
          question: "Can I set a fixed meet-up location?",
          answer:
            "📍 Yes. When you create or edit your portfolio (Fan Meet and Fan Date only), add a preferred meet-up location. It's optional.\n\n🔒 Turn on \"Fixed location\" if you only accept meetups there. Fans will see a \"Fixed Location\" badge and can't change it when they send a request. If it's off, fans can suggest their own public place, and you'll see a note on the request when they do. Fixed or not, the location must be a public place such as a café, restaurant or mall.",
        },
        {
          question: "Is this safe?",
          answer:
            "🛡 Yes. Fan Meet is capped at 30 minutes and Fan Date at 1 hour, and must take place in a public location.",
        },
      ],
    },
    {
      icon: "📺",
      title: "How PPV Works",
      items: [
        {
          question: "How PPV Works",
          answer:
            "PPV (Pay‑Per‑View) is available to every verified creator — no request or approval needed. To use it:\n\n1. Get verified as a creator — once verified, go to Settings.\n2. Open Pay Per View, then tap Go to PPV Settings.\n3. Turn PPV on, set your price in Gold (the default is 100 Gold) and save. 1 Gold = $0.04.\n4. From then on, when replying to a fan, you can lock any reply by clicking the padlock icon in the typing container.\n\nThis allows you to send blurred or locked replies that fans can unlock by paying your set PPV price. You keep 100% of what fans pay.",
        },
      ],
    },
    {
      icon: "💳",
      title: "Payments & Earnings",
      items: [
        {
          question: "How do Fan Meet / Fan Date payments work?",
          answer:
            "Fans pay upfront. The money is held in a pending account until the fan taps \"Mark as Complete.\" Once confirmed, the payment is instantly released to the Creator.",
        },
        {
          question: "How does Fan Call payment work?",
          answer:
          "Fans are charged per minute, and the money is transferred live to the Creator's account during the call.",
        },
        {
          question: "Why should I ask my fan to mark a Fan Call as complete?",
          answer:
            "After every call, ask your fan to tap \"Mark as complete\" on their request card (you can also tap it on yours to remind them). A completed call counts towards your completion rate and helps you rank higher, and it lets fans review you. A call that expires without being marked complete lowers your score. You're paid minute by minute, so it doesn't change your earnings.",
        },
         {
         question: "Do Creators keep 100% of their money?",
         answer: "Yes 💯. Creators always keep 100% of their earnings.",
        },
        {
          question: "Can fans send me Gold in chat?",
          answer:
            "🪙 Yes. Fans with a fan account can send you a Gold gift from your chat. It appears as a Gold message, you get a notification, and the full amount is added to your earnings with no fees. You can withdraw it like any other earnings.\n\nCreator accounts can't send Gold gifts, so if you'd like to be gifted, you can ask a fan to send you some. A gift doesn't oblige you to provide any service, and you're never required to meet or reply in return.",
        },
        {
          question: "Can my profile show up on Google?",
          answer:
            "Yes. Verified creator profile and portfolio pages (username, name, public photos, bio and general location) are public and can appear in Google and other search engines. This helps fans find you.\n\nNever listed: fan accounts, private chats, bookings, ID and selfie photos, and exclusive content.\n\nWant to opt out? Go to Settings > Privacy & safety and turn on \"Hide from search engines\". It can take days or weeks for search engines to remove your pages, and people with your link can still open your profile.",
        },
        {
          question: "Do I really get instant crypto payouts with Mmeko?",
          answer: "Yes. Once a booking is marked complete, you can request a payout and your full earnings are released instantly via crypto. There are no commissions, no subscription fees, and no delays — you receive 100% of your payment right away.",
        },
        {
          question: "How does mmeko make money if creators keep 100%?",
          answer:
            "Mmeko earns revenue through a processing fee when fans purchase Gold, the in-app currency used to request meetups, unlock messages, and buy content. Creators keep 100% of what they earn, with no subscriptions or hidden commissions. This model keeps things simple, transparent, and creator-first.",
        },
        {
          question: "How do creators earn from Gold?",
          answer:
            "👑 When fans spend Gold on Fan Calls, Fan Meets, Fan Dates, PPVs, or Exclusive Contents the full value goes directly to the creator's earnings dashboard.\nCreators can withdraw anytime in USDT or USDC (BEP20) to their connected wallet.",
        },
      ],
    },
   {
      icon: "📈",
     title: "Creator Ranking",
      items: [
        {
          question: "How does creator ranking work on Mmeko?",
          answer:
            "Creator rankings on Mmeko are based entirely on merit. We do not offer paid placement, boosted rankings, or any form of paid promotion. Your position blends how reliably you complete bookings, how quickly you reply to fans, real portfolio views from registered users, profile quality and whether you are online.",
        },
        {
          question: "What factors affect a creator's ranking?",
          answer:
            "1. Booking reliability: completing the bookings you accept.\n2. Replies: how often and how quickly you answer fans.\n3. Portfolio views from registered users (with diminishing returns).\n4. Profile quality: photos, description and availability.\n5. Online status: a boost while you are online.\nNew creators also get a temporary boost during their first weeks.",
        },
        {
          question: "How important is being online?",
          answer:
            "Being online gives you a boost, but it does not override everything else. A creator who is online no longer automatically beats an offline creator who replies faster and completes more bookings.",
        },
        {
          question: "Can I pay to improve my ranking?",
          answer:
            "No. Rankings cannot be bought or influenced by payment. Mmeko does not offer paid ranking boosts of any kind.",
        },
        {
          question: "Why does a creator with fewer views sometimes appear above me?",
          answer:
            "Views are only one signal. That creator may reply faster, complete more of their bookings, have a fuller profile, be online right now, or be new. We also rotate creators with very similar scores slightly each day so everyone gets seen.",
        },
        {
          question: "How are new creators ranked?",
          answer:
            "New creators get a temporary visibility boost for roughly their first 30 days so fans can discover them. The boost fades daily, and it ends early if the creator cancels an accepted booking or lets one expire.",
        },
        {
          question: "What counts toward booking reliability?",
          answer:
            "Completed bookings raise it. Cancelling after you accepted, or letting an accepted booking expire, lowers it. Requests you decline, and requests a fan withdraws before you accept, never count against you. Booking reliability covers Fan Meet, Fan Date and Fan Call.",
        },
        {
          question: "How can I improve my ranking?",
          answer:
            "• Reply to fan messages quickly\n• Only accept bookings you can complete, and complete them\n• Go online when you are available\n• Share your booking page so more registered users view your portfolio\n• Keep your portfolio complete, updated, and professional",
        },
        {
          question: "What are the Replies, Completed and Reviews tags on a portfolio?",
          answer:
            "They show a creator's reply speed and response rate, completed bookings and completion rate, and fan reviews. The details are visible to VIP members, who also see the reviews creators leave on fans. New creators show as “New here” or “New to booking” until they have enough activity, and a completion percentage only appears after at least two completed bookings.",
        },
        {
          question: "Does ranking affect my ability to receive bookings?",
          answer:
            "Higher ranking can increase your visibility to fans browsing the platform, which may lead to more portfolio views and booking requests. However, your success still depends on your own outreach, rates, and how you use your booking page.",
        },
      ],
    },
    {
     icon: "✈️",
      title: "Tours (Travel Mode)",
      items: [
        {
          question: "How do tours work?",
          answer:
            "A tour is a trip you plan to a city, with start and end dates. Fans searching for creators in that city can find you while your tour is current or upcoming. Adding tours is part of VIP.",
        },
       {
          question: "What happens when my tour ends?",
          answer:
            "Old tour dates that have passed won't be seen by fans in that city. Once your tour's end date has passed, your portfolio no longer shows up for fans searching that city, unless you live there.",
        },
        {
          question: "Can I remove a tour?",
          answer:
            "Yes, any time, even if your VIP has ended. Adding a new tour needs an active VIP.",
        },
      ],
    },
    {
      icon: "👑",
      title: "VIP for Creators",
      items: [
        {
          question: "Does VIP boost my ranking?",
          answer:
            "No. VIP never changes how you rank. There is no paid boost, no ads and no paid placement on Mmeko. A VIP creator and a free creator with the same record rank exactly the same.",
        },
        {
          question: "What does VIP give me as a creator?",
          answer:
          "A \"Your stats\" card on your earnings page (response rate, completion rate and reviews), full access to the reviews on your own profile and other creators' reviews and reputation tags, the reviews creators have left on a fan before you accept their request, the Most Booked and Fastest Replies filters, Travel Mode (schedule tours), changing your location any time, a golden lion badge with an entrance effect, priority chats and a 1-on-1 support concierge with dispute protection.",
        },
       {
          question: "Can I see a fan's reviews before I accept a request?",
          answer:
            "Yes, with VIP. On a new request card, tap \"Reviews\" to see what other creators have said about that fan. If the fan has no reviews yet, it shows \"New to booking\". Without VIP, tapping it shows the upgrade page.",
        },
        {
          question: "Can I change my location any time?",
          answer:
            "With VIP, yes. Without VIP, you can change your country, state or city once every 30 days. VIP members have no limit.",
        },
        {
          question: "Which filters are VIP-only?",
          answer:
            "On the Creators page, \"Most Booked\" and \"Fastest Replies\" are for VIP members. All other filters are free.",
        },
        {
          question: "What is Travel Mode?",
          answer:
            "Travel Mode lets VIP creators schedule tours. Heading somewhere new? Put your tour on your portfolio so fans in that city know when you're coming. Anyone can remove a tour at any time, but adding new tours needs VIP.",
        },
        {
          question: "How much is VIP and can I cancel?",
          answer:
            "150 Gold for 30 days. You can switch off auto-renewal at any time and VIP stays active until the period you paid for ends.",
        },
        {
          question: "Where do I upgrade?",
          answer:
            "Tap Upgrade Account in the side menu. Verified creators see the creator VIP page.",
        },
        {
          question: "Can I pay for VIP with the Gold I earn?",
          answer:
            "No. VIP is paid from your purchased Gold balance, not from your earnings. Your earnings are converted to USD automatically and paid out to your USDT or USDC wallet when you request a payout. If you want VIP, add Gold to your balance first.",
        },
      ],
    },
    {
      icon: "🪙",
      title: "Gold",
      items: [
        {
          question: "What is Gold?",
          answer:
            "Gold is Mmeko's fixed internal currency used for bookings and purchases on the platform.\n\n1 Gold = $0.04 USD.\n\nIt does not go up or down in value. It is not a speculative cryptocurrency.\n\nWhen a fan pays with Gold, the amount is automatically converted to USD and shown on your earnings page. When you request a withdrawal, you are paid instantly in USDT. Creators always receive 100% of the booking amount.",
        },
        {
          question: "Why does Mmeko use Gold?",
          answer:
            "Gold standardizes payments across the platform and completely eliminates chargebacks.",
        },
        {
          question: "How does gold work?",
          answer:
            "Prices on Mmeko are set in Gold, the platform's currency.\n\n1 Gold = $0.04\n\nExample: If you want to charge $2 USD, enter 50 Gold.\n\nWhen a fan pays 50 Gold, it will show as $2 USD in your earnings. When you request a payout, you receive the full $2 USD.",
        },
      ],
    },
    {
      icon: "💬",
      title: "Withdrawal Fees",
      items: [
        {
          question: "Why is there a $1 deduction on my withdrawal?",
          answer:
            "🪙 This is a fixed network transaction fee that covers blockchain gas costs and keeps payouts fast.\nSince gas fees change depending on Binance Smart Chain activity, we apply a standard $1 processing fee for stability.",
        },
        {
          question: "Does the platform profit from this fee?",
          answer: "⚙ No. The fee only covers blockchain and processing expenses — not a platform charge.",
        },
      ],
    },
    {
      icon: "🔐",
      title: "Suspended & Lost Accounts",
      items: [
        {
          question: "Do I lose my earnings if my account is suspended or Banned?",
          answer:
            "No. A suspension or ban does not automatically cancel eligible, undisputed earnings you have already earned. After a compliance and dispute review, any confirmed balance will be paid out to your connected wallet following our standard payout schedule and rules. However, we may withhold or forfeit earnings linked to fraud, or severe Terms violations.",
        },
        {
          question: "What if I lose access to my account?",
          answer:
            "We cannot recover access to an account if you lose your password or recovery phrase. To claim unpaid earnings from an inaccessible account, you must create a new account, complete creator verification using a valid government-issued ID and selfie, and contact Support. Once we verify to our satisfaction that you owned the previous account, we may transfer or pay out eligible, undisputed earnings to your new account, subject to our standard payout rules and verification checks. We may deny a request if ownership cannot be confirmed or if we suspect fraud or policy violations.",
        },
        {
          question: "Is there a time limit to claim my earnings from a lost account?",   
          answer:
            "Yes. You must create a new account, complete creator verification using a valid government-issued ID and selfie, and contact Support within twelve (12) months of losing access to your previous account (or from your last recorded account activity, if the exact date cannot be determined) to request a transfer of any eligible, undisputed earnings to your new account. After twelve (12) months of inactivity, accounts are automatically and permanently deleted, and transfer requests can no longer be processed.",
        },
      ],
    },
  ],
};