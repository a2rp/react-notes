import Footer from "./components/general/footer";
import Header from "./components/general/header";
import MultiFieldForm from "./components/projectSpecific/multiFieldForm";

const App = () => {
    return (
        <div id="top">
            <Header
                name="React Multi-Field Form"
                shortName="MFF"
                logoSrc="/logo.png"
                repositoryUrl="https://github.com/a2rp/reactjs/tree/main/projects/09-react-multi-field-form"
            />
            <main>
                <section aria-labelledby="page-title">
                    <p>React practice / 09</p>
                    <h1 id="page-title">Keep every request field in sync.</h1>
                    <p>
                        Fill in each field, then review the details together before saving your
                        request.
                    </p>
                </section>
                <MultiFieldForm />
            </main>
            <Footer
                name="React Multi-Field Form"
                developerName="Ashish Ranjan"
                websiteUrl="https://www.ashishranjan.net"
            />
        </div>
    );
};

export default App;
