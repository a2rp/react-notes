import {
    buildFocus,
    disciplines,
    profile,
    profileLinks,
    supportLinks,
} from "../../../data/profile";
import styles from "./styles.module.css";
import ProfileDetails from "../profileDetails";
import ProfileHero from "../profileHero";

const ProfileCard = () => {
    return (
        <article className={styles.profileCard} aria-labelledby="profile-name">
            <ProfileHero
                profile={profile}
                profileLinks={profileLinks}
                supportLinks={supportLinks}
            />
            <ProfileDetails
                profile={profile}
                disciplines={disciplines}
                buildFocus={buildFocus}
            />
        </article>
    );
};

export default ProfileCard;
