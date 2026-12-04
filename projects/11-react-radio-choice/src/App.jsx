import Footer from "./components/general/footer";
import Header from "./components/general/header";
import RadioChoice from "./components/projectSpecific/radioChoice";

const App = () => {
    return (
        <div id="top">
            <Header
                name="React Radio Choice"
                shortName="RRC"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/11-react-radio-choice"
            />
            <main>
                <section aria-labelledby="page-title">
                    <p>React practice / 11</p>
                    <h1 id="page-title">Choose a workshop time</h1>
                    <p>Select the session that works best for you.</p>
                </section>
                <RadioChoice />
            </main>
            <Footer
                name="React Radio Choice"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
