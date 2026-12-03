export const player = {
    name: "Ashish Ranjan",
    title: "Full-stack Developer",
    location: "Bengaluru, India",
    bio: "I build practical web experiences with React and create secure APIs with Node.js, Express, and MongoDB.",
};

export const disciplines = [
    { number: "01", name: "Frontend", tools: ["React", "JavaScript"] },
    { number: "02", name: "Backend", tools: ["Node.js", "Express"] },
    { number: "03", name: "Data", tools: ["MongoDB"] },
];

export const buildFocus = [
    {
        number: "I",
        title: "Web experiences",
        description: "Responsive React interfaces designed for real people and screens.",
    },
    {
        number: "II",
        title: "Reliable APIs",
        description: "Useful backend services with clear routes and secure data flows.",
    },
];

export const projectRepository =
    "https://github.com/a2rp/reactjs/tree/main/projects/01-personal-profile-card";
export const websiteUrl = "https://www.ashishranjan.net/";

export const profileLinks = [
    { label: "Explore my website", href: websiteUrl, primary: true },
    {
        label: "View source code",
        href: projectRepository,
        primary: false,
    },
];
