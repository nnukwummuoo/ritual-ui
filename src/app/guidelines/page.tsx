'use client'; 

import React from "react";
import { useRouter } from "next/navigation";
import { FaAngleLeft } from "react-icons/fa";

const Community = () => {
    const router = useRouter();

  return (
    <div className="mx-auto sm:w-11/12 md:w-10/12 lg:w-9/12 xl:w-12/12 mt-14 md:mt-8">
        <div className="flex flex-col w-full px-4 text-gray-400 md:px-0">
            <header className="flex items-center gap-4 mb-4">
                <FaAngleLeft
                color="white"
                size={30}
                onClick={() => router.back()}
                className="cursor-pointer"
                />
                <h4 className="text-lg font-bold text-white">Community Guidelines</h4>
            </header>

            <p className="mb-6 text-gray-500">Updated: 25th November, 2026</p>

            <section className="mb-6">
                <h2 className="text-2xl font-semibold text-gray-300">
                Welcome to Mmeko
                </h2>
                <p className="mt-2 text-gray-400">
                Mmeko is a professional booking platform where verified fans connect with creators
                for fan meets, fan calls, and fan dates. To keep our space safe, professional, and
                trustworthy for everyone, all users — creators and fans — must follow these community guidelines.
                </p>
            </section>

           <section className="mb-6">
  <h2 className="text-xl font-semibold text-gray-300">🚫 1. No Explicit Content in Public Areas</h2>
  <ul className="mt-2 text-gray-400 list-disc list-inside space-y-2">
    <li>No visible nipples or genitals on the homepage, ritual page, or portfolio photos.</li>
    <li>No simulated sexual acts or sex toys in a sexual context in public areas.</li>
    <li>Cleavage, bikinis, and non-sexual skin exposure are allowed. Content may be suggestive, but not explicit.</li>
    <li>Explicit content is only permitted in Exclusive content sections, direct messages, and PPVs.</li>
    <li>Posting explicit content in public areas will result in a permanent ban with no second chances.</li>
  </ul>
</section>

           <section className="mb-6">
                <h2 className="text-xl font-semibold text-gray-300">🤝 2. Meet & Greet Rules</h2>
                <ul className="mt-2 text-gray-400 list-disc list-inside space-y-2">
                <li>Fan Meet is structured and limited to a maximum of 30 minutes per booking.</li>
                <li>Fan Date is structured and limited to a maximum of 1 hour per booking.</li>
                <li>These time limits are fixed and cannot be extended.</li>
                <li>All meetups must take place in public venues — cafes, hotel lobbies, restaurants, malls, or other safe public locations.</li>
                <li>Private residences, hotel rooms, or non-public spaces are strictly prohibited for platform-arranged meetings.</li>
                <li>These rules exist to protect both creators and fans and ensure a professional, safe experience.</li>
                </ul>
            </section>

            <section className="mb-6">
                <h2 className="text-xl font-semibold text-gray-300">📋 3. Platform Communication Policy</h2>
                <ul className="mt-2 text-gray-400 list-disc list-inside space-y-2">
                <li>All communication between creators and fans must take place on the Mmeko platform.</li>
                <li>Creators are strongly encouraged to notify fans through the platform when leaving home, upon arrival, and when at the meeting spot.</li>
                <li>This on-platform communication serves as your proof of attendance and protects you in any dispute.</li>
                <li>Mmeko uses on-platform chat history as the primary evidence when reviewing support requests or disputes.</li>
                <li>Creators who maintain clear on-platform communication are fully protected regardless of how a fan feels about the experience.</li>
                </ul>
            </section>

            <section className="mb-6">
                <h2 className="text-xl font-semibold text-gray-300">⚖️ 4. Date Quality & Payment Fairness</h2>
                <ul className="mt-2 text-gray-400 list-disc list-inside space-y-2">
                <li>Mmeko does not judge the quality of a date or the personal experience of either party.</li>
                <li>Mmeko only verifies whether the meet or date occurred — nothing more.</li>
                <li>If on-platform chat history confirms a creator arrived and the meeting took place, payment is released to the creator in full — regardless of how the fan felt about the experience.</li>
                <li>Fans cannot withhold or dispute payment based on personal satisfaction or subjective experience.</li>
                <li>Payment decisions are based solely on whether the meeting occurred, as verified through on-platform communication.</li>
                </ul>
            </section>

            <section className="mb-6">
                <h2 className="text-xl font-semibold text-gray-300">🛡️ 5. No Prostitution or Escorting</h2>
                <ul className="mt-2 text-gray-400 list-disc list-inside space-y-2">
               <li>Prostitution and escorting are strictly forbidden. Do not offer, request or arrange sex in exchange for money or gifts.</li>
                <li>Bookings on Mmeko (Fan Dates, Fan Meets) must never include or promise sex as part of the agreement or payment.</li>
                </ul>
            </section>

            <section className="mb-6">
                <h2 className="text-xl font-semibold text-gray-300">🤝 6. Respect Boundaries</h2>
                <ul className="mt-2 text-gray-400 list-disc list-inside space-y-2">
                <li>Do not pressure anyone into meeting, chatting, or sharing private content.</li>
                <li>Harassment, threats, or coercion will result in immediate account suspension.</li>
                <li>All interactions must be consensual and respectful at all times.</li>
                </ul>
            </section>

            <section className="mb-6">
                <h2 className="text-xl font-semibold text-gray-300">📷 7. Content Guidelines</h2>
                <ul className="mt-2 text-gray-400 list-disc list-inside space-y-2">
                <li>Explicit content is only allowed inside Exclusive content and PPV, never in public areas. Child exploitation of any kind — real or implied — is never allowed and results in an immediate permanent ban.</li>
                <li>All uploaded content must be original or you must have full legal rights to share it.</li>
                <li>Stolen, copyrighted, or impersonated content will result in immediate removal and account ban.</li>
                </ul>
            </section>

            <section className="mb-6">
                <h2 className="text-xl font-semibold text-gray-300">🧑‍⚖️ 8. Protect Personal Safety</h2>
                <ul className="mt-2 text-gray-400 list-disc list-inside space-y-2">
                <li>Never share personal information such as your full address, phone number, or financial data publicly or in messages.</li>
                <li>Always meet in safe, public places for in-person fan events.</li>
                <li>Your real name and ID details submitted during verification are kept strictly private and are never visible to fans or the public.</li>
                </ul>
            </section>

            <section className="mb-6">
                <h2 className="text-xl font-semibold text-gray-300">🚨 9. Zero Tolerance for Illegal Activity</h2>
                <ul className="mt-2 text-gray-400 list-disc list-inside space-y-2">
                <li>No drugs, underage content, weapons, fraud, or illegal solicitation of any kind.</li>
                <li>Accounts involved in illegal activity will be permanently banned and reported to law enforcement.</li>
                </ul>
            </section>

            <section className="mb-6">
                <h2 className="text-xl font-semibold text-gray-300">🧾 10. Be Truthful</h2>
                <ul className="mt-2 text-gray-400 list-disc list-inside space-y-2">
                <li>Do not misrepresent your identity, age, or intentions.</li>
                <li>Catfishing or using stolen content will result in immediate removal.</li>
                <li>All creators must complete ID verification before creating a portfolio. Verified identity builds trust for everyone on the platform.</li>
                  <li>All fans must verify their mmeko account by uploading a government ID and a selfie holding that ID before they can book. Creators only receive booking requests from verified fans and can review the fan's ID and selfie before accepting. This ensures every meet starts with trust and safety.</li>
                </ul>
            </section>

            <section className="mb-6">
                <h2 className="text-xl font-semibold text-gray-300">💬 11. Use Messaging Responsibly</h2>
                <ul className="mt-2 text-gray-400 list-disc list-inside space-y-2">
                <li>No spamming, harassment or unsolicited promotion in DMs.</li>
               <li>Keep all booking-related communication on the platform to protect yourself and ensure faster dispute resolution.</li>
                </ul>
            </section>

            <section className="mb-6">
                <h2 className="text-xl font-semibold text-gray-300">⏱️ 12. Respect the 15-Minute and 24-Hour Rules</h2>
                <ul className="mt-2 text-gray-400 list-disc list-inside space-y-2">
                <li><strong>15-Minute Rule:</strong> If you arrive at the meeting point and the client is silent, message them on the platform that you've arrived. If there is no response within 15 minutes, you may leave and contact Support, who will release your payment immediately.</li>
                <li>After the date, creators click "Mark as Complete" and may leave. Fans are reminded to release payment, and if it isn't released within 15 minutes, creators can contact Support for immediate release.</li>
                <li><strong>24-Hour Rule:</strong> If a fan books and goes silent, meaning no reply within 24 hours, the creator can contact Support and the payment will be released to the creator.</li>
                <li>Fans: always reply to booking messages promptly. Going silent after booking means you forfeit the payment.</li>
                </ul>
            </section>

           
           <section className="mb-6">
                <h2 className="text-xl font-semibold text-gray-300">📈 13. Fair Rankings</h2>
                <p className="mt-2 text-gray-400">
            Creator rankings are based on merit. They blend how reliably a creator completes bookings, how often and how quickly they reply to fans, real portfolio views from registered users, profile quality and current online status. New creators also receive a temporary visibility boost during their first weeks. Rankings cannot be bought. Cancelling a booking after accepting it, or letting an accepted booking expire, lowers your ranking. Manipulating rankings, views or reply statistics, such as using fake accounts, bots, sending empty replies, or repeatedly viewing your own portfolio, is not allowed and may result in suspension or removal.
                </p>
            </section>

            <section className="mb-6">
                <h2 className="text-xl font-semibold text-gray-300">🛠️ Enforcement Policy</h2>
                <p className="mt-2 text-gray-400">
                We review all reported content seriously and act swiftly.
                </p>
                <p className="mt-2 text-gray-400">
  Severe violations — including explicit content in public areas (homepage, ritual page, or portfolio photos), underage content, threats, prostitution offers,
  or illegal activity — result in an instant permanent ban with no appeal.
</p>
            </section>

            <section className="mb-28">
                <p className="mt-2 text-gray-400">
                By using Mmeko, you agree to these guidelines. Our mission is to build a safe,
                professional, and rewarding space where creators and fans connect with dignity,
                trust, and respect on both sides.
                </p>
            </section>
        </div>
    </div>
  );
};

export default Community;