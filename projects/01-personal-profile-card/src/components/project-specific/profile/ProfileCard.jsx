import { buildFocus, disciplines, player, profileLinks } from "../../../data/profile";
import styles from "./Profile.module.css";
import ProfileDetails from "./ProfileDetails";
import ProfileHero from "./ProfileHero";

const ProfileCard = () => {
    return (
        <article className={styles.playerCard} aria-labelledby="player-name">
            <ProfileHero player={player} links={profileLinks} />
            <ProfileDetails
                player={player}
                disciplines={disciplines}
                buildFocus={buildFocus}
            />
        </article>
    );
};

export default ProfileCard;
