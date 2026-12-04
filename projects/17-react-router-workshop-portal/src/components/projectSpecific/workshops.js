export const workshops = [
    {
        id: "clearer-forms",
        topic: "design",
        topicLabel: "DESIGN",
        title: "Make forms easier to finish",
        description: "Shape a friendly form with clear steps and useful feedback.",
        duration: "45 min",
        level: "Beginner",
        takeaway: "A complete contact form with clear labels, helpful errors, and a useful success state.",
        agenda: ["Choose the fields that matter", "Guide people through each input", "Show clear feedback after submit"],
    },
    {
        id: "test-a-flow",
        topic: "testing",
        topicLabel: "TESTING",
        title: "Test the interface as a user",
        description: "Walk through a real user journey and find the points that need attention.",
        duration: "50 min",
        level: "Beginner",
        takeaway: "A short checklist for reviewing and improving an interactive React flow.",
        agenda: ["Set a user goal", "Follow the interface step by step", "Record and prioritize friction"],
    },
    {
        id: "plan-your-routes",
        topic: "routing",
        topicLabel: "ROUTING",
        title: "Plan a clear page flow",
        description: "Connect pages with useful URLs, active links, and a detail route.",
        duration: "35 min",
        level: "Beginner",
        takeaway: "A route map with a list page, a parameterized detail page, and a helpful fallback.",
        agenda: ["Map the pages to URLs", "Add links that preserve browser history", "Read an ID from a route parameter"],
    },
];

export const workshopTopics = [
    { value: "all", label: "All topics" },
    { value: "design", label: "Design" },
    { value: "testing", label: "Testing" },
    { value: "routing", label: "Routing" },
];
