import { buildFocus, disciplines, heroLinks, player } from "../../../data/profile";
import styles from "./styles.module.css";
import ProfileDetails from "../profileDetails";
import ProfileHero from "../profileHero";

const ProfileCard = () => {
    return (
        <article className={styles.playerCard} aria-labelledby="player-name">
            <ProfileHero player={player} links={heroLinks} />
            <ProfileDetails
                player={player}
                disciplines={disciplines}
                buildFocus={buildFocus}
            />
        </article>
    );
};

export default ProfileCard;
