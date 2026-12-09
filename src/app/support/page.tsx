"use client";

import React, { useState, useMemo } from "react";
import {
  FaAngleLeft,
  FaQuestionCircle,
  FaFacebook,
  FaInstagram,
  FaEnvelope,
  FaClock,
  FaSearch,
  FaChevronDown,
  FaCrown,
  FaHeart,
  FaGlobeAmericas,
  FaHeadset,
} from "react-icons/fa";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { SupportForm } from "../../components/support/SupportForm";

import type { RootState } from "@/store/store";

// ── Types ─────────────────────────────────────────────────────────────────

type FAQItem = { question: string; answer: string };
type FAQSection = { icon: string; title: string; items: FAQItem[] };
type CategoryKey = "general" | "fans" | "creators";

// ── FAQ data ──────────────────────────────────────────────────────────────

const FAQ_DATA: Record<CategoryKey, FAQSection[]> = {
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
            "🔒 No. For security reasons, Gold is non-transferable and linked only to your account.",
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
      icon: "🚫",
      title: "Safety & Rules",
      items: [
       {
  question: "Can I post explicit content?",
  answer: "Not in public areas ❌. Visible nipples or genitals are strictly prohibited on the homepage, ritual page, and portfolio photos. Explicit content is only allowed inside Exclusive content sections and PPV (Pay-Per-View) content. Posting explicit content in public areas = permanent ban. No warnings, no second chances.",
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
          answer: "❌ No. If the creator cancels, you'll get your payment refunded.",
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
      icon: "❓",
      title: "Fan Meet / Fan Date Expiration",
      items: [
        {
          question: "What happens if the meet or date doesn't happen within 18 days?",
          answer:
            "🕒 If 18 days pass and the fan didn't mark it as complete, the system automatically refunds the fan's payment on day 20.",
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
            "🪪 Fill out the Creator Application Form with your details:\n\n• Full name, date of birth, email, and location\n• A photo of you holding a handwritten note\n• A clear photo of your valid ID\n\nOnce submitted, your application will be reviewed by our team.",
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
            "You have up to 18 days to reschedule. The fan's payment stays secured during this time, so you don't lose the booking or feel pressured to rush back before you're ready.",
        },
        {
          question: "Can a fan cancel a request I already accepted?",
          answer:
            "❌ No. Once a creator accepts a request, it is final. If a fan does not show up, or asks to cancel, contact Support immediately and we will review and release your payment immediately. If Support is not contacted within 18 days from the booking request date, the payment will be automatically refunded to the fan.",
        },
         {
          question: "What If a fan refuses to mark a meet/date as complete, doesn't show up or asks to cancel?",
          answer: "Simply contact mmeko support and we will release your payment immediately. We always have your back.",
        },
        {
          question: "How many days do I have to contact Mmeko Support if a fan refuses to mark a meet/date as complete, doesn’t show up, or asks to cancel?",
          answer:
            "You have 18 days from the booking request date to contact Mmeko Support. If Support is not contacted within 18 days, the fan will automatically receive a refund on day 20.",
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
         question: "Do Creators keep 100% of their money?",
          answer: "Yes 💯. Creators always keep 100% of their earnings.",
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
            "Creator rankings on Mmeko are based entirely on merit. We do not offer paid placement, boosted rankings, or any form of paid promotion. Your position in the rankings is determined by real activity and engagement on the platform.",
        },
        {
          question: "What factors affect a creator's ranking?",
          answer:
            "Two main factors influence ranking:\n1. Portfolio views from registered users — the more registered users who view your portfolio, the stronger your ranking signal becomes.\n2. Current online status — creators who are online are given priority in the rankings so that fans can find people who are active and available at that moment.",
        },
        {
          question: "How important is being online?",
          answer:
            "Being online has a significant effect. A creator who is currently online will rank higher than a creator who has more portfolio views but is offline. The system is designed to surface active creators first.",
        },
        {
          question: "Can I pay to improve my ranking?",
          answer:
            "No. Rankings cannot be bought or influenced by payment. Mmeko does not offer paid ranking boosts of any kind.",
        },
        {
          question: "Why does a creator with fewer views sometimes appear above me?",
          answer:
            "If that creator is online and you are not, the system will place them higher. Online status is prioritized so fans are more likely to see creators who are available right now.",
        },
        {
          question: "How can I improve my ranking?",
          answer:
            "• Go online when you are available\n• Share your booking page with fans so more registered users view your portfolio\n• Keep your portfolio complete, updated, and professional\n• Stay active on the platform over time",
        },
     {
          question: "Does ranking affect my ability to receive bookings?",
          answer:
            "Higher ranking can increase your visibility to fans browsing the platform, which may lead to more portfolio views and booking requests. However, your success still depends on your own outreach, rates, and how you use your booking page.",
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

const CATEGORY_META: Record<CategoryKey, { label: string; icon: React.ReactNode; blurb: string }> = {
  general: { label: "General", icon: <FaGlobeAmericas />, blurb: "Account basics, Gold, safety & rules" },
  fans: { label: "For Fans", icon: <FaHeart />, blurb: "Booking, rates, Fan Meet, Fan Date & Fan Call" },
  creators: { label: "For Creators", icon: <FaCrown />, blurb: "Applying, protection, PPV, payouts" },
};

// ── Accordion item ───────────────────────────────────────────────────────

const FAQRow: React.FC<{ item: FAQItem; isOpen: boolean; onToggle: () => void }> = ({
  item,
  isOpen,
  onToggle,
}) => (
  <div className="border border-white/[0.06] rounded-xl bg-[#0d1120] overflow-hidden transition-colors hover:border-white/[0.12]">
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between gap-4 text-left px-5 py-4"
    >
      <span className="font-medium text-[15px] text-white">{item.question}</span>
      <FaChevronDown
        className={`shrink-0 w-3.5 h-3.5 text-gray-500 transition-transform duration-300 ${
          isOpen ? "rotate-180 text-[#9b59f5]" : ""
        }`}
      />
    </button>
    <div
      className={`grid transition-all duration-300 ease-in-out ${
        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className="overflow-hidden">
        <p className="px-5 pb-5 text-sm leading-relaxed text-gray-400 whitespace-pre-line">
          {item.answer}
        </p>
      </div>
    </div>
  </div>
);

// ── Page ──────────────────────────────────────────────────────────────────

const SupportPage: React.FC = () => {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<CategoryKey>("general");
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const reduxUserid = useSelector((state: RootState) => state.register.userID);
  const profileUsername = useSelector((state: RootState) => state.profile?.username);

  const getCurrentUserId = () => {
    let currentUserId = reduxUserid;
    if (!currentUserId) {
      try {
        const stored = localStorage.getItem("login");
        if (stored) {
          const data = JSON.parse(stored);
          currentUserId = data?.userID || data?.userid || data?.id || "";
        }
      } catch (error) {
        console.error("Error getting userid from localStorage:", error);
      }
    }
    return currentUserId;
  };

  const handleFormSubmit = async (data: { category: string; email: string; message: string }) => {
    setIsSubmitting(true);

    const fullMessage = `📧 Support Request Details:
Category: ${data.category}
Email: ${data.email}
Message: ${data.message}
Timestamp: ${new Date().toLocaleString()}`;

    localStorage.setItem("supportMessage", fullMessage);
    window.location.href = "/message/supportchat";

    setIsSubmitting(false);
  };

  // Flattened search across every category, tagged with its origin tab
  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null;

    const results: { category: CategoryKey; sectionTitle: string; icon: string; item: FAQItem }[] = [];
    (Object.keys(FAQ_DATA) as CategoryKey[]).forEach((cat) => {
      FAQ_DATA[cat].forEach((section) => {
        section.items.forEach((item) => {
          if (
            item.question.toLowerCase().includes(q) ||
            item.answer.toLowerCase().includes(q)
          ) {
            results.push({ category: cat, sectionTitle: section.title, icon: section.icon, item });
          }
        });
      });
    });
    return results;
  }, [search]);

  const activeSections = FAQ_DATA[activeTab];

  return (
    <div className="min-h-screen mb-24 bg-[#080b14] text-white">
      <div className="w-full max-w-5xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-[#111624] rounded-full transition-colors"
          >
            <FaAngleLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              Support Center
            </h1>
            <p className="text-gray-500 text-sm">Answers, protection details, and help — organized for you</p>
          </div>
        </div>

        {/* Hero banner */}
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-[#161226] via-[#12162a] to-[#0d1120] px-6 py-8 mb-8">
          <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#6c63ff]/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-[#9b59f5]/10 blur-3xl pointer-events-none" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#a89cff] mb-3">
              <FaHeadset className="w-3.5 h-3.5" />
              We&apos;re here 24/7
            </div>
            <h2 className="text-xl md:text-2xl font-semibold mb-4">
              How can we help you today?
            </h2>
            <div className="relative max-w-xl">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search FAQs — e.g. withdrawal, refund, PPV..."
                className="w-full bg-[#0a0d18] border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm placeholder:text-gray-600 focus:outline-none focus:border-[#6c63ff]/60 focus:ring-1 focus:ring-[#6c63ff]/40 transition-colors"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1 order-2 lg:order-1">
            <div className="bg-[#111624] border border-white/[0.06] rounded-xl p-6 mb-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FaEnvelope className="w-4 h-4 text-[#9b59f5]" />
                Contact Us
              </h2>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <FaInstagram className="w-4 h-4 text-gray-500" />
                  mmeko_platform
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <FaFacebook className="w-4 h-4 text-gray-500" />
                  mmeko_platform
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-300">
                  <FaClock className="w-4 h-4 text-gray-500" />
                  24/7 Support · replies within an hour
                </div>
              </div>
            </div>

            <div className="bg-[#111624] border border-white/[0.06] rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FaQuestionCircle className="w-4 h-4 text-[#2dd4bf]" />
                Quick Actions
              </h2>
              <div className="space-y-2.5">
                <button
                  onClick={() => {
                    const currentUserId = getCurrentUserId();
                    if (currentUserId || profileUsername) {
                      router.push(profileUsername ? `/${profileUsername}` : `/${currentUserId}`);
                    } else {
                      router.push("/");
                    }
                  }}
                  className="w-full text-left px-4 py-3 bg-[#0d1120] border border-white/[0.06] rounded-lg hover:border-[#6c63ff]/40 hover:bg-[#0f1424] transition-colors text-sm"
                >
                  View My Profile
                </button>
                <button
                  onClick={() => router.push("/settings")}
                  className="w-full text-left px-4 py-3 bg-[#0d1120] border border-white/[0.06] rounded-lg hover:border-[#6c63ff]/40 hover:bg-[#0f1424] transition-colors text-sm"
                >
                  Account Settings
                </button>
                <button
                  onClick={() => router.push("/message/supportchat")}
                  className="w-full text-left px-4 py-3 bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
                >
                  Chat with Mmeko Support
                </button>
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="lg:col-span-2 order-1 lg:order-2">
            {/* Search results view */}
            {searchResults ? (
              <div className="bg-[#111624] border border-white/[0.06] rounded-xl p-6 mb-6">
                <h2 className="text-lg font-semibold mb-1">
                  {searchResults.length} result{searchResults.length !== 1 ? "s" : ""} for &quot;{search}&quot;
                </h2>
                <p className="text-gray-500 text-sm mb-5">Clear the search to browse by category instead.</p>
                {searchResults.length === 0 ? (
                  <p className="text-gray-500 text-sm py-6 text-center">
                    No matches. Try a different word, or open a support ticket below.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {searchResults.map((r, i) => {
                      const key = `search-${i}`;
                      return (
                        <div key={key}>
                          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5 ml-1">
                            <span>{CATEGORY_META[r.category].icon}</span>
                            {CATEGORY_META[r.category].label} · {r.sectionTitle}
                          </div>
                          <FAQRow
                            item={r.item}
                            isOpen={openKey === key}
                            onToggle={() => setOpenKey(openKey === key ? null : key)}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Category tabs */}
                <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar">
                  {(Object.keys(FAQ_DATA) as CategoryKey[]).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setActiveTab(cat);
                        setOpenKey(null);
                      }}
                      className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border transition-all ${
                        activeTab === cat
                          ? "bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] border-transparent text-white shadow-lg shadow-[#6c63ff]/20"
                          : "bg-[#111624] border-white/[0.06] text-gray-400 hover:text-gray-200 hover:border-white/[0.12]"
                      }`}
                    >
                      {CATEGORY_META[cat].icon}
                      {CATEGORY_META[cat].label}
                    </button>
                  ))}
                </div>
                <p className="text-gray-500 text-sm mb-6 px-1">{CATEGORY_META[activeTab].blurb}</p>

                {/* FAQ sections */}
                <div className="space-y-8">
                  {activeSections.map((section, sIdx) => (
                    <div key={sIdx}>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-lg">{section.icon}</span>
                        <h3 className="text-base font-semibold text-[#a89cff]">{section.title}</h3>
                      </div>
                      <div className="space-y-2.5">
                        {section.items.map((item, iIdx) => {
                          const key = `${activeTab}-${sIdx}-${iIdx}`;
                          return (
                            <FAQRow
                              key={key}
                              item={item}
                              isOpen={openKey === key}
                              onToggle={() => setOpenKey(openKey === key ? null : key)}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Support Form */}
            <div className="mt-8">
              <SupportForm onSubmit={handleFormSubmit} isSubmitting={isSubmitting} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportPage;