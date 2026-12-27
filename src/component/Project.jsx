import Header from "./Header";
import Footer from "./Footer";
import { FaGithub } from "react-icons/fa";
import pic1 from '../assets/project 1.png';
import pic2 from '../assets/project 2.png';
import pic3 from '../assets/project 3.png';
import pic4 from '../assets/project 4.png';
import pic5 from '../assets/cr.gif';
import miraPic from '../assets/mira.webp';
import pokedexPic from '../assets/pokedex.webp';
import personPic from '../assets/person-management.webp';

function Project() {
    // Leave out `link` for projects without a live demo.
    const projects = [
        {
            id: 1,
            title: "Mira",
            image: miraPic,
            link: "https://www.mirahub.me/",
            github: "https://github.com/MohamedImran7868/Mira",
            description: "Final-year project: a web chatbot where students can talk about how they feel. It detects the emotion in each message and replies with a LLaMA language model.",
            tags: ["React","Supabase","Flask","PostgreSQL","AI Chatbot"],
            details: {
                features: [
                    "Emotion Detection - A RoBERTa classifier reads the mood of each message",
                    "Streaming Replies - Responses appear as the model writes them",
                    "Accounts - Sign up, profile and password reset through Supabase",
                    "Admin Dashboard - Manage users, feedback and resources"
                ]
            }
        },
        {
            id: 2,
            title: "FYPWise",
            image: pic1,
            link: "https://imran7868.ct.ws/FYPWise-web/",
            github: "https://github.com/FYPWise/FYPWise-web",
            description: "A group project managing students' FYP through a website.",
            tags: ["HTML/CSS","JavaScript","MySQL","InfinityFree","MVC built pattern","Web App"],
            details: {
                inputs: [
                    "Student: 1211101935 (123)",
                    "Lecturer: L001 (123)"
                ]
            }
        },
        {
            id: 3,
            title: "PokeDex",
            image: pokedexPic,
            github: "https://github.com/MohamedImran7868/PokeDex",
            description: "A Pokédex for browsing, searching and filtering Pokémon from PokéAPI, with favourites and custom collections.",
            tags: ["React","TypeScript","Redux Toolkit","Emotion","API Integration"],
            details: {
                features: [
                    "Search and Filter - Find Pokémon by name, number, type or generation",
                    "Detail Pages - Stats, abilities and evolution chain",
                    "Collections - Group Pokémon and drag to reorder",
                    "Languages - English, Malay, Tamil and Chinese"
                ]
            }
        },
        {
            id: 4,
            title: "Person Management",
            image: personPic,
            github: "https://github.com/MohamedImran7868/person-management",
            backend: "https://github.com/MohamedImran7868/person-management-backend",
            description: "A full-stack app to add, search, edit and delete person records, with a React front end and a Spring Boot REST API.",
            tags: ["React","Java","Spring Boot","MongoDB","REST API"],
            details: {}
        },
        {
            id: 5,
            title: "Notes",
            image: pic2,
            github: "https://github.com/MohamedImran7868/Notes",
            description: "A clean and intuitive note-taking application built with React Native and Expo.",
            tags: ["React Native","Expo","Mobile App", "Productivity"],
            details: {
                features: [
                    "Add New Notes - Quickly create notes with titles and content",
                    "Edit Existing Notes - Modify your notes anytime",
                    "Database - Notes saved in MariaDB (hosted by Appwrite)",
                    "Clean UI - Minimalist interface focused on your content",
                    "Authentication - Requires Login or signup"
                ]
            }
        },
        {
            id: 6,
            title: "Quote Machine",
            image: pic3,
            link: "https://imran7868.playcode.io/",
            github: "https://github.com/MohamedImran7868/Quote-Machine",
            description: "Generates quotes and allows retweeting via Twitter button.",
            tags: ["React","Web App"],
            details: {}
        },
        {
            id: 7,
            title: "Pokemon Stat Search",
            image: pic4,
            link: "https://imran-pokemon-fetch-api.tiiny.site/",
            github: "https://github.com/MohamedImran7868/Pokemon",
            description: "Retrieves and displays attributes of Pokémon by name or ID.",
            tags: ["HTML/CSS","JavaScript", "API Integration"],
            details: {
                inputs: [
                    "Pikachu (name)",
                    "2 (id)"
                ]
            }
        },
        {
            id: 8,
            title: "Cash Register",
            image: pic5,
            link: "https://determined-coyote.static.domains/",
            github: "https://github.com/MohamedImran7868/Cash-Register",
            description: "Calculates change based on user input.",
            tags: ["HTML/CSS","JavaScript"],
            details: {}
        }
    ];

    return (
        <>
            <Header/>
            <div className="project-container">
                <h1 className="project-title">MY ART</h1>
                <div className="projects-grid">
                    {projects.map(project => (
                        <div className="project-card" key={project.id}>
                            <div className="card-header">
                                <img src={project.image} alt={project.title} className="card-image"/>
                                <div className="card-title-group">
                                    <h3 className="card-title">
                                        {project.link ? (
                                            <a href={project.link} target="_blank" rel="noopener noreferrer">
                                                {project.title}
                                            </a>
                                        ) : project.title}
                                    </h3>
                                    <a href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} code on GitHub`}>
                                        <FaGithub className="github-icon" size={24}/>
                                    </a>
                                </div>
                                <div className="card-tags">
                                    {project.tags.map((tag, index) => (
                                        <span key={index} className="tag">{tag}</span>
                                    ))}
                                </div>
                            </div>
                            <div className="card-body">
                                <p className="card-description">{project.description}</p>

                                {project.backend && (
                                    <p>
                                        <a href={project.backend} target="_blank" rel="noopener noreferrer">Backend code</a>
                                    </p>
                                )}
                                
                                {project.details.inputs && (
                                    <>
                                        <h4>Sample Input:</h4>
                                        <ul className="card-list">
                                            {project.details.inputs.map((input, index) => (
                                                <li key={index}>{input}</li>
                                            ))}
                                        </ul>
                                    </>
                                )}
                                
                                {project.details.features && (
                                    <>
                                        <h4>Features:</h4>
                                        <ul className="card-list">
                                            {project.details.features.map((feature, index) => (
                                                <li key={index}>
                                                    <strong>{feature.split(' - ')[0]}</strong> - {feature.split(' - ')[1]}
                                                </li>
                                            ))}
                                        </ul>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
                <div className="more-projects">
                    <p>For more: <a href="https://github.com/MohamedImran7868/" target="_blank" rel="noopener noreferrer">
                        <FaGithub className="github-icon" size={24}/> GitHub
                    </a></p>
                </div>
            </div>
            <Footer/>
        </>
    );
}

export default Project;