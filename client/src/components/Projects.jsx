const PROJECTS = [
  {
    id: 'bachpanshala',
    image: '/images/children-education.png',
    alt: 'Children studying with InAmigos Foundation volunteers',
    tag: 'Project Bachpanshala', tagClass: 'tag-blue',
    title: "Children's Education",
    desc: 'Children are the future of our society. We invest in their education today — guiding, supporting, and empowering young minds to become confident, skilled, and responsible individuals for tomorrow.',
    link: 'https://inamigosfoundation.org.in/single/bachpanshala-shaping-dreams-with-inamigos',
    supporters: '338',
    icon: '📚',
  },
  {
    id: 'prakriti',
    image: '/images/plant-trees.png',
    alt: 'Volunteers planting tree saplings under Project Prakriti',
    tag: 'Project Prakriti', tagClass: 'tag-green',
    title: 'Plant Trees, Save Future',
    desc: 'Trees give us oxygen, protect us from extreme heat, and keep our environment alive. Under Project Prakriti, we plant trees, protect saplings, and take responsibility for a greener, safer future.',
    link: 'https://inamigosfoundation.org.in/single/mission-life-sustainable-future-inamigos-foundation',
    supporters: '352',
    icon: '🌳',
  },
  {
    id: 'jeev',
    image: '/images/save-animals.png',
    alt: 'Volunteers caring for stray animals under Project JEEV',
    tag: 'Project JEEV', tagClass: 'tag-orange',
    title: 'Save The Voiceless',
    desc: 'Save the voiceless, protect the innocent, and stand for those who cannot speak for themselves. Every act of care brings hope, every effort saves a life. Let\'s be their voice and their strength.',
    link: 'https://inamigosfoundation.org.in/single/project-jeev-in-this-life-save-a-life',
    supporters: '448',
    icon: '🐾',
  },
  {
    id: 'seva',
    image: '/images/elder-care.png',
    alt: 'Volunteers providing warm essentials to elderly people under Project SEVA',
    tag: 'Project SEVA', tagClass: 'tag-purple',
    title: 'Warmth for Elders',
    desc: 'No elder should suffer in harsh winter. Under Project SEVA, we provide blankets, sweaters, mufflers, and warm essentials to senior citizens. Protecting them is our responsibility — let\'s spread warmth, dignity, and humanity.',
    link: 'https://inamigosfoundation.org.in',
    supporters: '346',
    icon: '🧣',
  },
  {
    id: 'udaan',
    image: '/images/women-empowerment.png',
    alt: 'Women participating in skill training and empowerment programs',
    tag: 'Project Udaan', tagClass: 'tag-pink',
    title: 'Empowering Women',
    desc: 'Empowering women means empowering families and communities. We provide skill development, vocational training, and support programs that help women become self-reliant, confident, and financially independent.',
    link: 'https://inamigosfoundation.org.in/single/udaan-women-rise-dreams-soar-change-begins',
    supporters: '215',
    icon: '💪',
  },
  {
    id: 'vikas',
    image: '/images/skill-development.png',
    alt: 'Youth learning digital skills under Project Vikas',
    tag: 'Project Vikas', tagClass: 'tag-cyan',
    title: 'Skill Development',
    desc: 'The most important step toward a better future is skill development. Under Project Udaan and Project Vikas, we build practical knowledge, digital skills, and confidence so individuals become self-reliant and future-ready leaders.',
    link: 'https://inamigosfoundation.org.in/single/Project-Vikas-Transforming-Careers-One-Internship-at-a-Time',
    supporters: '428',
    icon: '🚀',
  },
]

export default function Projects() {
  return (
    <section className="projects" id="projects">
      <div className="container">
        <div className="projects-header reveal">
          <span className="section-label">Our Projects</span>
          <h2 className="section-title">Making a Difference,<br />One Initiative at a Time</h2>
          <p className="section-desc">
            Through focused projects, we address critical challenges in education,
            environment, animal welfare, and elder care.
          </p>
        </div>

        <div className="projects-grid stagger">
          {PROJECTS.map((p) => (
            <article className="project-card" key={p.id} id={`project-${p.id}`}>
              <div className="project-card-image">
                <img src={p.image} alt={p.alt} loading="lazy" />
                <span className={`project-tag ${p.tagClass}`}>{p.tag}</span>
              </div>
              <div className="project-card-body">
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
              </div>
              <div className="project-card-footer">
                <a href={p.link} target="_blank" rel="noopener noreferrer" className="learn-more">
                  Learn more <span aria-hidden="true">→</span>
                </a>
                <span className="stat-badge">
                  <span aria-hidden="true">{p.icon}</span> {p.supporters} supporters
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
