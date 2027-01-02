'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from "@/lib/context/auth-context";
import { useContentFilter } from "@/lib/context/content-filter-context";
import "../styles/app.css";
import Link from "next/link";
import {
  FaCamera,
  FaCog,
  FaCompass,
  FaHeart,
  FaQuestionCircle,
  FaUpload,
  FaUsersCog,
  FaTimes,
  FaBars,
  FaUserPlus,
} from "react-icons/fa";
import ContentFilterModal from "./ContentFilterModal";
import UploadChoiceModal from "./UploadChoiceModal";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

export default function MobileSidebar() {
  const sidebarRef = useRef<HTMLElement>(null);
  const { isOpen, toggle } = useAuth();
  const { isModalOpen, setIsModalOpen, filter, setFilter } = useContentFilter();
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const [showUploadModal, setShowUploadModal] = useState(false);
  const isCreatorVerified = useSelector((s: RootState) => s.profile.creator_verified) === true;

  const isActiveRoute = (route: string) =>
    route !== "#" && (route === "/" ? pathname === "/" : pathname.startsWith(route));

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isOpen && sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        toggle();
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, toggle]);

  const handleAllClick = () => {
    if (!isHomePage) return;
    if (isOpen) toggle();
    setIsModalOpen(true);
  };

  const handleFilterApply = (selectedFilter: typeof filter) => {
    setFilter(selectedFilter);
    setIsModalOpen(false);
  };

  const sideBarItems = [
    ...(isHomePage ? [{
      route: "#",
      name: "All",
      icon: <FaCompass size={20} />,
      isFilter: true,
    }] : []),
    { route: "/",              name: "For You",    icon: <FaHeart size={20} /> },
    { route: "/creators",      name: "Creators",   icon: <FaCamera size={20} /> },
    { route: "/discover",      name: "Discover",   icon: <FaCompass size={20} /> },
    ...(isCreatorVerified ? [{ route: "/upload", name: "Upload", icon: <FaUpload size={20} />, isUpload: true }] : []),
    { route: "/refer-and-earn",name: "Refer & Earn", icon: <FaUserPlus size={20} /> },
    { route: "/settings",      name: "Settings",   icon: <FaCog size={20} /> },
    { route: "/support",       name: "Support",    icon: <FaQuestionCircle size={20} /> },
    { route: "/guidelines",    name: "Guidelines", icon: <FaUsersCog size={20} /> },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-[999] md:hidden"
          onClick={toggle}
        />
      )}

      <section
        ref={sidebarRef}
        className={`sidebar bg-[#080b14] ${isOpen ? "sidebar-open" : "sidebar-closed"}`}
      >
        {/* Logo */}
        <Link href="/" className="sidebar-logo-link" onClick={() => { if (isOpen) toggle(); }}>
          <div className="sidebar-logo-icon">M</div>
          <span className="sidebar-logo-text">mmeko</span>
        </Link>

        {/* Mobile toggle button */}
        <button onClick={toggle} className="navBtn">
          {isOpen
            ? <FaTimes size={22} className="text-blue-500" />
            : <FaBars size={22} className="text-blue-500" />
          }
        </button>

        {/* Nav items */}
      <ul className="sidebar-nav-list">
          {sideBarItems.map((item) => {
            const active = isActiveRoute(item.route);
            const rowClass = `sidebar-nav-item${active ? " is-active" : ""}`;
            return (
              <li key={item.name} className="sidebar-nav-item-wrapper">
                {item.isFilter ? (
                  <button className={rowClass} onClick={handleAllClick}>
                    <span className="sidebar-nav-icon">{item.icon}</span>
                    <span className="sidebar-nav-label">{item.name}</span>
                  </button>
                ) : (item as any).isUpload ? (
                  <button
                    className="sidebar-nav-item is-cta"
                    onClick={() => { if (isOpen) toggle(); setShowUploadModal(true); }}
                  >
                    <span className="sidebar-nav-icon">{item.icon}</span>
                    <span className="sidebar-nav-label">{item.name}</span>
                  </button>
                ) : (
                  <Link
                    className={rowClass}
                    href={item.route}
                    onClick={() => { if (isOpen) toggle(); }}
                  >
                    <span className="sidebar-nav-icon">{item.icon}</span>
                    <span className="sidebar-nav-label">{item.name}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {isHomePage && (
        <ContentFilterModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onApply={handleFilterApply}
          currentFilter={filter}
        />
      )}

      <UploadChoiceModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
      />
    </>
  );
}