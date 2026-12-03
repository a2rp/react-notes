import { useEffect, useRef } from "react";
import {
    FaCodepen,
    FaFacebookF,
    FaGithub,
    FaLinkedinIn,
    FaMugHot,
    FaPatreon,
    FaYoutube,
} from "react-icons/fa6";
import { FiArrowUpRight, FiExternalLink, FiGlobe, FiHeart, FiMail, FiX } from "react-icons/fi";
import styles from "./styles.module.css";

const linkIcons = {
    github: FaGithub,
    linkedin: FaLinkedinIn,
    facebook: FaFacebookF,
    youtube: FaYoutube,
    codepen: FaCodepen,
    email: FiMail,
    support: FiHeart,
    coffee: FaMugHot,
    patreon: FaPatreon,
    website: FiGlobe,
};

const ExternalLink = ({ label, detail, href, icon, onNavigate }) => {
    const isEmail = href.startsWith("mailto:");
    const Icon = linkIcons[icon] ?? FiExternalLink;

    return (
        <a
            className={styles.link}
            href={href}
            target={isEmail ? undefined : "_blank"}
            rel={isEmail ? undefined : "noreferrer"}
            onClick={onNavigate}
        >
            <span className={styles.linkIcon} aria-hidden="true">
                <Icon />
            </span>
            <span className={styles.linkCopy}>
                <span className={styles.linkLabel}>{label}</span>
                <span className={styles.linkDetail}>{detail}</span>
            </span>
            <span className={styles.externalLabel}>
                <span>OPEN</span>
                <FiArrowUpRight aria-hidden="true" />
            </span>
        </a>
    );
};

const LinkGroup = ({ title, links, onNavigate }) => (
    <section className={styles.linkGroup} aria-label={title}>
        <h3>{title}</h3>
        <ul>
            {links.map(({ label, detail, href, icon }) => (
                <li key={href}>
                    <ExternalLink
                        label={label}
                        detail={detail}
                        href={href}
                        icon={icon}
                        onNavigate={onNavigate}
                    />
                </li>
            ))}
        </ul>
    </section>
);

const ProfileMenu = ({
    isOpen,
    onClose,
    triggerRef,
    profile,
    websiteUrl,
    repositoryUrl,
    onlineLinks,
    supportLinks,
}) => {
    const panelRef = useRef(null);
    const closeButtonRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return undefined;

        const menuTrigger = triggerRef?.current;
        const previousActiveElement = document.activeElement;
        const body = document.body;
        const previousOverflow = body.style.overflow;
        const previousPaddingRight = body.style.paddingRight;
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        const currentPaddingRight =
            Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;

        body.style.overflow = "hidden";
        if (scrollbarWidth > 0) {
            body.style.paddingRight = `${currentPaddingRight + scrollbarWidth}px`;
        }
        closeButtonRef.current?.focus();

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                onClose();
                return;
            }

            if (event.key !== "Tab") return;

            const focusableElements = panelRef.current?.querySelectorAll(
                'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
            );
            if (!focusableElements?.length) return;

            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            } else if (!event.shiftKey && document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            body.style.overflow = previousOverflow;
            body.style.paddingRight = previousPaddingRight;
            window.removeEventListener("keydown", handleKeyDown);
            if (menuTrigger) {
                menuTrigger.focus();
            } else if (previousActiveElement instanceof HTMLElement) {
                previousActiveElement.focus();
            }
        };
    }, [isOpen, onClose, triggerRef]);

    return (
        <div
            className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ""}`}
            aria-hidden={!isOpen}
            inert={!isOpen}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <aside
                className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ""}`}
                id="profile-menu-drawer"
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="profile-menu-title"
                tabIndex={-1}
            >
                <div className={styles.drawerHeader}>
                    <div>
                        <p className={styles.eyebrow}>PROFILE DIRECTORY</p>
                        <h2 id="profile-menu-title">Explore and connect</h2>
                    </div>
                    <button
                        className={styles.closeButton}
                        ref={closeButtonRef}
                        type="button"
                        aria-label="Close profile menu"
                        onClick={onClose}
                    >
                        <FiX aria-hidden="true" />
                    </button>
                </div>

                <div className={styles.drawerBody}>
                    <section className={styles.profileCard} aria-label="Profile information">
                        <img src="/logo.png" alt="" width="56" height="56" />
                        <div>
                            <h3>{profile.name}</h3>
                            <p>{profile.title} <span aria-hidden="true">·</span> {profile.location}</p>
                        </div>
                        <p className={styles.bio}>{profile.bio}</p>
                    </section>

                    <section className={styles.quickLinks} aria-label="Featured links">
                        <a href={websiteUrl} target="_blank" rel="noreferrer" onClick={onClose}>
                            <span className={styles.quickLinkIcon} aria-hidden="true"><FiGlobe /></span>
                            <span className={styles.quickLinkCopy}>
                                <span>Portfolio website</span>
                                <span>{websiteUrl.replace(/^https:\/\//, "").replace(/\/$/, "")}</span>
                            </span>
                            <FiArrowUpRight className={styles.quickLinkArrow} aria-hidden="true" />
                        </a>
                        <a href={repositoryUrl} target="_blank" rel="noreferrer" onClick={onClose}>
                            <span className={styles.quickLinkIcon} aria-hidden="true"><FaGithub /></span>
                            <span className={styles.quickLinkCopy}>
                                <span>Project source</span>
                                <span>GitHub repository</span>
                            </span>
                            <FiArrowUpRight className={styles.quickLinkArrow} aria-hidden="true" />
                        </a>
                    </section>

                    <LinkGroup title="Around the web" links={onlineLinks} onNavigate={onClose} />
                    <LinkGroup title="Support my work" links={supportLinks} onNavigate={onClose} />
                </div>

                <p className={styles.drawerFooter}>Choose a link to open its destination.</p>
            </aside>
        </div>
    );
};

export default ProfileMenu;
