import {
    buildFocus,
    disciplines,
    player,
    profileLinks,
    supportLinks,
} from "../../../data/profile";
import styles from "./styles.module.css";
import ProfileDetails from "../profileDetails";
import ProfileHero from "../profileHero";

const ProfileCard = () => {
    return (
        <article className={styles.playerCard} aria-labelledby="player-name">
            <ProfileHero
                player={player}
                profileLinks={profileLinks}
                supportLinks={supportLinks}
            />
            <ProfileDetails
                player={player}
                disciplines={disciplines}
                buildFocus={buildFocus}
            />
        </article>
    );
};

export default ProfileCard;
