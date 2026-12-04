import Footer from "./components/general/footer";
import Header from "./components/general/header";
import TaskList from "./components/projectSpecific/taskList";
import styles from "./App.module.css";

const App = () => {
    return (
        <div className={styles.page} id="top">
            <Header
                name="React Task List"
                shortName="RTL"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/07-react-task-list"
            />
            <main className={styles.main}>
                <section className={styles.intro} aria-labelledby="page-title">
                    <p className={styles.eyebrow}>React practice / 07</p>
                    <h1 className={styles.title} id="page-title">
                        Keep the workshop on track.
                    </h1>
                    <p className={styles.description}>
                        Plan small steps, mark progress, and see what is next at a glance.
                    </p>
                </section>

                <TaskList />

                <section className={styles.learning} aria-labelledby="learning-title">
                    <div className={styles.learningIntro}>
                        <p className={styles.eyebrow}>What you can learn</p>
                        <h2 className={styles.learningTitle} id="learning-title">
                            Three ideas working together.
                        </h2>
                    </div>
                    <div className={styles.learningCards}>
                        <article className={styles.learningCard}>
                            <span className={styles.cardNumber}>01</span>
                            <div>
                                <h3>Render an array</h3>
                                <p>Give each task a stable key as you render it.</p>
                            </div>
                        </article>
                        <article className={styles.learningCard}>
                            <span className={styles.cardNumber}>02</span>
                            <div>
                                <h3>Update state</h3>
                                <p>Change one task and let React update the list.</p>
                            </div>
                        </article>
                        <article className={styles.learningCard}>
                            <span className={styles.cardNumber}>03</span>
                            <div>
                                <h3>Render by condition</h3>
                                <p>Show a helpful message when a filter has no matches.</p>
                            </div>
                        </article>
                    </div>
                </section>
            </main>
            <Footer
                name="React Task List"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
