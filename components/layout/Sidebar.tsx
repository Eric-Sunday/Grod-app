"use client";

import React, { useState } from "react";
import type { AppMode } from "@/types";

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  mode?: AppMode;
}

export interface SidebarProps {
  activeMode: AppMode;
  onModeChange: (mode: AppMode) => void;
  activePage?: string;
  onPageChange?: (page: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

function HomeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function PillIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.5 20H4a2 2 0 0 1-2-2V5c0-1.1.9-2 2-2h3.93a2 2 0 0 1 1.66.9l.82 1.2a2 2 0 0 0 1.66.9H20a2 2 0 0 1 2 2v2" />
      <circle cx="17" cy="17" r="5" />
      <path d="m14.7 14.7 4.6 4.6" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="12 8 12 12 14 14" />
      <path d="M3.05 11a9 9 0 1 1 .5 4m-.5 5v-5h5" />
    </svg>
  );
}

function HelpIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function PanelLeftCloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <line x1="9" y1="3" x2="9" y2="21" />
      <path d="m14 9-3 3 3 3" />
    </svg>
  );
}

function PanelLeftOpenIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <line x1="9" y1="3" x2="9" y2="21" />
      <path d="m13 15 3-3-3-3" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", icon: <HomeIcon /> },
  { id: "medications", label: "Medications", icon: <PillIcon /> },
  { id: "reminders", label: "Reminders", icon: <BellIcon /> },
  { id: "health-profile", label: "Health Profile", icon: <UserIcon /> },
  { id: "history", label: "History", icon: <HistoryIcon /> },
];

function SidebarContent({
  activePage,
  onPageChange,
  isCollapsed = false,
  onToggleCollapse,
}: {
  activePage: string;
  onPageChange: (page: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}) {
  return (
    <div className="flex flex-col h-full select-none" style={{ padding: 0 }}>
      {/* Top Header / Branding + Toggle */}
      <div
        style={{
          padding: isCollapsed ? "20px 8px 16px" : "20px 16px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: isCollapsed ? "center" : "space-between",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          marginBottom: 16,
          minHeight: 68,
          transition: "padding 250ms ease",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            overflow: "hidden",
            cursor: isCollapsed && onToggleCollapse ? "pointer" : "default",
          }}
          onClick={isCollapsed ? onToggleCollapse : undefined}
          title={isCollapsed ? "Expand sidebar (Ask Grod)" : undefined}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 16px rgba(16,185,129,0.35)",
              flexShrink: 0,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="4" fill="white" opacity="0.95" />
              <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="1.5" opacity="0.45" />
              <path d="M12 3v18M3 12h18" stroke="white" strokeWidth="1" opacity="0.25" />
            </svg>
          </div>
          {!isCollapsed && (
            <div
              style={{
                opacity: 1,
                transition: "opacity 200ms ease",
                whiteSpace: "nowrap",
              }}
            >
              <span style={{ color: "#fff", fontWeight: 700, fontSize: 17, letterSpacing: "-0.02em" }}>
                Ask Grod
              </span>
            </div>
          )}
        </div>

        {/* Toggle Button on Desktop/Tablet (Expanded State) */}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            style={{
              display: isCollapsed ? "none" : "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.6)",
              cursor: "pointer",
              transition: "all 150ms ease",
              flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.09)";
              (e.currentTarget as HTMLElement).style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
              (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.6)";
            }}
          >
            <PanelLeftCloseIcon />
          </button>
        )}
      </div>

      {/* When collapsed, provide a prominent expand button just below the logo */}
      {isCollapsed && onToggleCollapse && (
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 36,
              height: 36,
              borderRadius: 8,
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.65)",
              cursor: "pointer",
              transition: "all 150ms ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.09)";
              (e.currentTarget as HTMLElement).style.color = "#10b981";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
              (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.65)";
            }}
          >
            <PanelLeftOpenIcon />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav
        style={{
          padding: isCollapsed ? "0 8px" : "0 12px",
          flex: 1,
          transition: "padding 250ms ease",
        }}
        aria-label="Main navigation"
      >
        {!isCollapsed && (
          <p
            style={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.28)",
              marginBottom: 8,
              paddingLeft: 8,
              whiteSpace: "nowrap",
            }}
          >
            Navigation
          </p>
        )}
        <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 4, margin: 0, padding: 0 }}>
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onPageChange(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  title={isCollapsed ? item.label : undefined}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: isCollapsed ? "center" : "flex-start",
                    gap: isCollapsed ? 0 : 12,
                    padding: isCollapsed ? "10px 0" : "10px 12px",
                    borderRadius: 10,
                    border: "none",
                    cursor: "pointer",
                    transition: "all 150ms ease",
                    background: isActive ? "rgba(16,185,129,0.12)" : "transparent",
                    color: isActive ? "#10b981" : "rgba(255,255,255,0.55)",
                    fontWeight: isActive ? 600 : 500,
                    fontSize: 14,
                    textAlign: "left",
                    outline: "none",
                    borderLeft: !isCollapsed && isActive ? "2px solid #10b981" : "2px solid transparent",
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
                      (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.85)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      (e.currentTarget as HTMLElement).style.background = "transparent";
                      (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.55)";
                    }
                  }}
                >
                  <span
                    style={{
                      flexShrink: 0,
                      opacity: isActive ? 1 : 0.7,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {item.icon}
                  </span>
                  {!isCollapsed && (
                    <span
                      style={{
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        transition: "opacity 150ms ease",
                      }}
                    >
                      {item.label}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom section: Help & Support (No Upgrade to Pro) */}
      <div
        style={{
          padding: isCollapsed ? "16px 8px 20px" : "16px 12px 20px",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          marginTop: "auto",
          transition: "padding 250ms ease",
        }}
      >
        <button
          type="button"
          title={isCollapsed ? "Help & Support" : undefined}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: isCollapsed ? "center" : "flex-start",
            gap: isCollapsed ? 0 : 10,
            padding: isCollapsed ? "10px 0" : "9px 12px",
            borderRadius: 10,
            background: "transparent",
            border: "none",
            color: "rgba(255,255,255,0.40)",
            fontSize: 13,
            fontWeight: 500,
            cursor: "pointer",
            transition: "all 150ms ease",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
            (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.75)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = "transparent";
            (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.40)";
          }}
        >
          <span style={{ display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <HelpIcon />
          </span>
          {!isCollapsed && (
            <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              Help & Support
            </span>
          )}
        </button>
      </div>
    </div>
  );
}

export function Sidebar({
  activeMode,
  onModeChange,
  activePage = "home",
  onPageChange = () => {},
  isCollapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        type="button"
        aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
        onClick={() => setMobileOpen(!mobileOpen)}
        style={{
          position: "fixed",
          top: 14,
          left: 16,
          zIndex: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 40,
          height: 40,
          borderRadius: 10,
          background: "rgba(13,17,23,0.95)",
          border: "1px solid rgba(255,255,255,0.10)",
          color: "rgba(255,255,255,0.75)",
          cursor: "pointer",
        }}
        className="lg:hidden"
      >
        {mobileOpen ? <XIcon /> : <MenuIcon />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            zIndex: 49,
            backdropFilter: "blur(2px)",
          }}
          className="lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar panel */}
      <aside
        aria-label="Sidebar navigation"
        style={{
          width: isCollapsed ? 72 : 240,
          minWidth: isCollapsed ? 72 : 240,
          height: "100vh",
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: 50,
          background: "#0a0f14",
          borderRight: "1px solid rgba(255,255,255,0.06)",
          overflowY: "auto",
          overflowX: "hidden",
          transition: "width 250ms cubic-bezier(0.4, 0, 0.2, 1), min-width 250ms cubic-bezier(0.4, 0, 0.2, 1), transform 300ms cubic-bezier(0.16, 1, 0.3, 1)",
          display: "flex",
          flexDirection: "column",
        }}
        className={mobileOpen ? "max-lg:w-[240px] max-lg:min-w-[240px]" : "max-lg:translate-x-[-100%] max-lg:w-[240px] max-lg:min-w-[240px]"}
      >
        <SidebarContent
          activePage={activePage}
          onPageChange={(page) => {
            onPageChange(page);
            setMobileOpen(false);
          }}
          isCollapsed={mobileOpen ? false : isCollapsed}
          onToggleCollapse={onToggleCollapse}
        />
      </aside>
    </>
  );
}