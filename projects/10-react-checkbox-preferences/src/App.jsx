import CheckboxPreferences from "./components/projectSpecific/checkboxPreferences";
import Footer from "./components/general/footer";
import Header from "./components/general/header";

const App = () => {
    return (
        <div id="top">
            <Header
                name="React Checkbox Preferences"
                shortName="RCP"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/10-react-checkbox-preferences"
            />
            <main>
                <section aria-labelledby="page-title">
                    <p>React practice / 10</p>
                    <h1 id="page-title">Choose what you want to learn.</h1>
                    <p>
                        Pick the topics that interest you, accept the workshop terms, and review your
                        choices.
                    </p>
                </section>
                <CheckboxPreferences />
            </main>
            <Footer
                name="React Checkbox Preferences"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
