import { buildFocus, disciplines, player, profileLinks } from "../../../../data/profile";
import styles from "./styles.module.css";
import ProfileDetails from "../profile-details";
import ProfileHero from "../profile-hero";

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
