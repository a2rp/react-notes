import { useState } from "react";
import styled from "styled-components";

const moods = [
    {
        id: "focus",
        name: "Deep Focus",
        detail: "A quiet palette for one important task.",
        note: "One thing at a time.",
        accent: "#d9fb70",
        surface: "#152018",
        summary: "Find a steady rhythm for the work that matters.",
        tasks: ["Plan one important task", "Silence the extra noise", "Take a short reset"],
    },
    {
        id: "studio",
        name: "Studio Time",
        detail: "Warm energy for making and exploring.",
        note: "Make room for good ideas.",
        accent: "#ffb16b",
        surface: "#291a11",
        summary: "Let ideas take shape in a bright, open space.",
        tasks: ["Collect a few references", "Sketch a first direction", "Save a new possibility"],
    },
    {
        id: "team",
        name: "Team Flow",
        detail: "Clear contrast for planning together.",
        note: "Progress, shared clearly.",
        accent: "#73e0c7",
        surface: "#10251f",
        summary: "Keep shared plans visible and easy to follow.",
        tasks: ["Review the project goals", "Share the next step", "Leave a clear handoff"],
    },
];

const Picker = styled.section`
    width: min(100%, 76rem);
    color: #f4f7ef;
`;

const Intro = styled.div`
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 2rem;
    margin-bottom: clamp(2rem, 4vw, 3.25rem);

    @media (max-width: 48rem) {
        align-items: flex-start;
        flex-direction: column;
        gap: 1.25rem;
    }
`;

const Eyebrow = styled.p`
    margin: 0 0 0.85rem;
    color: #d9fb70;
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
`;

const Title = styled.h1`
    max-width: 12ch;
    font-size: clamp(2.5rem, 6.2vw, 5.2rem);
    font-weight: 650;
    letter-spacing: -0.065em;
    line-height: 0.98;
    text-wrap: balance;
`;

const IntroText = styled.p`
    max-width: 38rem;
    margin-top: 1.1rem;
    color: rgba(231, 239, 226, 0.72);
    font-size: clamp(1rem, 1.5vw, 1.12rem);
    line-height: 1.7;
`;

const LessonMark = styled.div`
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    gap: 0.65rem;
    padding: 0.65rem 0.85rem;
    border: 1px solid rgba(217, 251, 112, 0.3);
    border-radius: 999px;
    color: #e9f3d5;
    background: rgba(12, 22, 15, 0.5);
    font-family: var(--font-mono);
    font-size: 0.68rem;
    letter-spacing: 0.09em;
    text-transform: uppercase;
`;

const LessonDot = styled.span`
    width: 0.48rem;
    height: 0.48rem;
    border-radius: 50%;
    background: #d9fb70;
    box-shadow: 0 0 1rem rgba(217, 251, 112, 0.7);
`;

const Layout = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(18rem, 0.9fr);
    gap: clamp(1.25rem, 3vw, 2.5rem);

    @media (max-width: 58rem) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

const OptionsHeading = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 0.9rem;
`;

const OptionsLabel = styled.p`
    color: rgba(231, 239, 226, 0.62);
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
`;

const OptionsCount = styled.span`
    color: rgba(231, 239, 226, 0.42);
    font-family: var(--font-mono);
    font-size: 0.65rem;
    letter-spacing: 0.1em;
`;

const MoodList = styled.div`
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.75rem;

    @media (max-width: 42rem) {
        grid-template-columns: minmax(0, 1fr);
    }
`;

const MoodCard = styled.button`
    display: flex;
    min-width: 0;
    min-height: 15rem;
    flex-direction: column;
    align-items: flex-start;
    padding: clamp(1rem, 2vw, 1.35rem);
    border: 1px solid ${({ $selected, $accent }) =>
        $selected ? $accent : "rgba(226, 238, 220, 0.15)"};
    border-radius: 1.15rem;
    color: #f4f7ef;
    background: ${({ $selected, $surface }) =>
        $selected ? $surface : "rgba(7, 13, 10, 0.55)"};
    box-shadow: ${({ $selected }) =>
        $selected
            ? "0 18px 46px rgba(0, 0, 0, 0.25), inset 0 1px rgba(255, 255, 255, 0.08)"
            : "inset 0 1px rgba(255, 255, 255, 0.04)"};
    cursor: pointer;
    text-align: left;
    transition:
        border-color 180ms ease,
        background-color 180ms ease,
        box-shadow 180ms ease,
        transform 180ms ease;

    &:hover {
        border-color: ${({ $accent }) => $accent};
        transform: translateY(-3px);
    }

    &:focus-visible {
        outline: 3px solid ${({ $accent }) => $accent};
        outline-offset: 3px;
    }

    @media (max-width: 42rem) {
        min-height: 0;
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }
`;

const MoodTop = styled.span`
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
`;

const MoodIndex = styled.span`
    color: rgba(231, 239, 226, 0.53);
    font-family: var(--font-mono);
    font-size: 0.65rem;
    letter-spacing: 0.1em;
`;

const AccentMark = styled.span`
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 50%;
    background: ${({ $accent }) => $accent};
    box-shadow: 0 0 1rem ${({ $accent }) => $accent};
`;

const MoodCopy = styled.span`
    display: grid;
    gap: 0.55rem;
    margin-block: auto;
    padding-block: 1.4rem;
`;

const MoodName = styled.span`
    color: #f4f7ef;
    font-size: clamp(1.1rem, 1.6vw, 1.35rem);
    font-weight: 700;
    letter-spacing: -0.035em;
`;

const MoodDescription = styled.span`
    color: rgba(231, 239, 226, 0.67);
    font-size: 0.86rem;
    line-height: 1.55;
`;

const MoodFoot = styled.span`
    width: 100%;
    padding-top: 0.8rem;
    border-top: 1px solid rgba(231, 239, 226, 0.12);
    color: ${({ $selected, $accent }) =>
        $selected ? $accent : "rgba(231, 239, 226, 0.55)"};
    font-family: var(--font-mono);
    font-size: 0.62rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
`;

const SelectionStatus = styled.p`
    margin-top: 1.1rem;
    color: rgba(231, 239, 226, 0.62);
    font-size: 0.85rem;

    strong {
        color: #f4f7ef;
    }
`;

const Preview = styled.article`
    position: relative;
    display: flex;
    min-height: 21rem;
    flex-direction: column;
    overflow: hidden;
    padding: clamp(1.25rem, 3vw, 2rem);
    border: 1px solid rgba(231, 239, 226, 0.16);
    border-radius: 1.35rem;
    background:
        radial-gradient(ellipse at 86% 0%, ${({ $accent }) => $accent}25, transparent 56%),
        ${({ $surface }) => $surface};
    box-shadow: 0 22px 58px rgba(0, 0, 0, 0.22);
    isolation: isolate;

    &::before {
        position: absolute;
        z-index: -1;
        inset: 0;
        background: linear-gradient(145deg, rgba(255, 255, 255, 0.055), transparent 48%);
        content: "";
        pointer-events: none;
    }

    @media (max-width: 58rem) {
        min-height: 19rem;
    }
`;

const PreviewHeader = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid rgba(231, 239, 226, 0.13);
`;

const PreviewLabel = styled.p`
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    color: rgba(231, 239, 226, 0.67);
    font-family: var(--font-mono);
    font-size: 0.64rem;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
`;

const PreviewDot = styled.span`
    width: 0.45rem;
    height: 0.45rem;
    border-radius: 50%;
    background: ${({ $accent }) => $accent};
    box-shadow: 0 0 0.9rem ${({ $accent }) => $accent};
`;

const PreviewWorkspace = styled.span`
    color: rgba(231, 239, 226, 0.45);
    font-family: var(--font-mono);
    font-size: 0.62rem;
    letter-spacing: 0.08em;
`;

const PreviewCopy = styled.div`
    padding-block: 1.65rem 1.25rem;
`;

const PreviewTitle = styled.h2`
    max-width: 15ch;
    font-size: clamp(1.65rem, 3.2vw, 2.35rem);
    letter-spacing: -0.055em;
    line-height: 1.05;
`;

const PreviewDescription = styled.p`
    max-width: 31rem;
    margin-top: 0.65rem;
    color: rgba(231, 239, 226, 0.7);
    font-size: 0.9rem;
    line-height: 1.55;
`;

const TaskList = styled.ul`
    display: grid;
    gap: 0.55rem;
    margin: auto 0 0;
    padding: 0;
    list-style: none;
`;

const TaskRow = styled.li`
    display: flex;
    align-items: center;
    gap: 0.7rem;
    min-width: 0;
    padding: 0.72rem 0.8rem;
    border: 1px solid rgba(231, 239, 226, 0.1);
    border-radius: 0.7rem;
    background: rgba(4, 10, 7, 0.34);
`;

const TaskCheck = styled.span`
    display: grid;
    flex: 0 0 auto;
    width: 1rem;
    height: 1rem;
    place-items: center;
    border: 1px solid ${({ $complete, $accent }) =>
        $complete ? $accent : "rgba(231, 239, 226, 0.28)"};
    border-radius: 0.28rem;
    color: #0a100c;
    background: ${({ $complete, $accent }) =>
        $complete ? $accent : "transparent"};
    font-size: 0.7rem;
    font-weight: 800;
`;

const TaskName = styled.span`
    min-width: 0;
    overflow: hidden;
    color: rgba(244, 247, 239, 0.9);
    font-size: 0.82rem;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

const TaskMeta = styled.span`
    flex: 0 0 auto;
    margin-left: auto;
    color: rgba(231, 239, 226, 0.44);
    font-family: var(--font-mono);
    font-size: 0.57rem;
    letter-spacing: 0.08em;
`;

const WorkspaceMoodPicker = () => {
    const [selectedId, setSelectedId] = useState(moods[0].id);
    const selectedMood = moods.find((mood) => mood.id === selectedId) ?? moods[0];

    return (
        <Picker aria-labelledby="mood-picker-title">
            <Intro>
                <div>
                    <Eyebrow>OpenBench / Workspace modes</Eyebrow>
                    <Title id="mood-picker-title">
                        Set the mood. Shape the workspace.
                    </Title>
                    <IntroText>
                        Choose a workspace mood and see its styles update with the selected
                        option. Each card is a styled component reading transient props.
                    </IntroText>
                </div>
                <LessonMark>
                    <LessonDot aria-hidden="true" />
                    Styled in JavaScript
                </LessonMark>
            </Intro>

            <Layout>
                <div>
                    <OptionsHeading>
                        <OptionsLabel>01 / Choose a mood</OptionsLabel>
                        <OptionsCount>03 PALETTES</OptionsCount>
                    </OptionsHeading>
                    <MoodList role="group" aria-label="Workspace moods">
                        {moods.map((mood, index) => {
                            const isSelected = mood.id === selectedId;

                            return (
                                <MoodCard
                                    key={mood.id}
                                    type="button"
                                    $selected={isSelected}
                                    $accent={mood.accent}
                                    $surface={mood.surface}
                                    aria-pressed={isSelected}
                                    onClick={() => setSelectedId(mood.id)}
                                >
                                    <MoodTop>
                                        <MoodIndex>
                                            {String(index + 1).padStart(2, "0")} / MODE
                                        </MoodIndex>
                                        <AccentMark $accent={mood.accent} aria-hidden="true" />
                                    </MoodTop>
                                    <MoodCopy>
                                        <MoodName>{mood.name}</MoodName>
                                        <MoodDescription>{mood.detail}</MoodDescription>
                                    </MoodCopy>
                                    <MoodFoot $selected={isSelected} $accent={mood.accent}>
                                        {isSelected ? "Selected" : "Choose mood"}
                                    </MoodFoot>
                                </MoodCard>
                            );
                        })}
                    </MoodList>
                    <SelectionStatus role="status" aria-live="polite">
                        Selected mood: <strong>{selectedMood.name}</strong>. {selectedMood.note}
                    </SelectionStatus>
                </div>

                <Preview
                    $accent={selectedMood.accent}
                    $surface={selectedMood.surface}
                    aria-label={selectedMood.name + " workspace preview"}
                >
                    <PreviewHeader>
                        <PreviewLabel>
                            <PreviewDot $accent={selectedMood.accent} aria-hidden="true" />
                            Live preview
                        </PreviewLabel>
                        <PreviewWorkspace>OPENBENCH / TODAY</PreviewWorkspace>
                    </PreviewHeader>
                    <PreviewCopy>
                        <PreviewTitle>A little more room to think.</PreviewTitle>
                        <PreviewDescription>{selectedMood.summary}</PreviewDescription>
                    </PreviewCopy>
                    <TaskList aria-label="Example workspace tasks">
                        {selectedMood.tasks.map((task, index) => (
                            <TaskRow key={task}>
                                <TaskCheck $complete={index === 0} $accent={selectedMood.accent} aria-hidden="true">
                                    {index === 0 ? "✓" : ""}
                                </TaskCheck>
                                <TaskName>{task}</TaskName>
                                <TaskMeta>{index === 0 ? "DONE" : index === 1 ? "NEXT" : "LATER"}</TaskMeta>
                            </TaskRow>
                        ))}
                    </TaskList>
                </Preview>
            </Layout>
        </Picker>
    );
};

export default WorkspaceMoodPicker;

