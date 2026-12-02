/* =========================================================
   EDIT YOUR DETAILS HERE — everything on the site reads from this file.
   ========================================================= */
window.PORTFOLIO = {
  name: "Rocky",
  role: "Creative Developer & Designer",
  tagline: "Where my ideas turn into real experiences.",

  // projects[2] is also shown as the featured print on slide 2 (it matches the villa video)
  featuredIndex: 2,
  projects: [
    {
      title: "OrangeSip",
      type: "Brand landing page",
      desc: "A juicy, high-energy landing page for a fresh juice brand: bold typography, product-first hero and a quick order flow.",
      tags: ["UI Design", "HTML/CSS", "GSAP"],
      img: "assets/projects/orange.jpg",
      link: "#"
    },
    {
      title: "AutoDrive",
      type: "Automotive website",
      desc: "Performance redefined: a dark, neon-lit car showcase with smooth scroll storytelling and a 3D model viewer.",
      tags: ["React", "Three.js", "Motion"],
      img: "assets/projects/auto.jpg",
      link: "#"
    },
    {
      title: "Villa Luxé",
      type: "Real estate experience",
      desc: "A premium villa website with cinematic visuals, virtual tour sections and an enquiry flow built for conversions.",
      tags: ["Next.js", "UI/UX", "CMS"],
      img: "assets/projects/villa.jpg",
      link: "#"
    }
  ],

  about: {
    text: "I'm a developer who thinks like a photographer: every project starts in the dark as a rough idea, and I keep developing it until it's sharp, bold and ready to be seen. Outside the screen you'll find me trekking mountains, shooting photos and playing guitar.",
    interests: ["Travel", "Photography", "Coding", "Coffee", "Music"],
    stats: [
      { value: 3, suffix: "+", label: "Years experience" },
      { value: 25, suffix: "+", label: "Projects shipped" },
      { value: 12, suffix: "", label: "Happy clients" }
    ]
  },

  skills: [
    { name: "Development", pct: 90, tools: "HTML · CSS · JavaScript · React · Node" },
    { name: "UI / UX Design", pct: 85, tools: "Figma · Prototyping · Design systems" },
    { name: "3D & Animation", pct: 75, tools: "Three.js · GSAP · Blender" },
    { name: "Data & AI", pct: 70, tools: "Python · APIs · AI tools" }
  ],

  contact: {
    email: "hello@yourname.com",
    instagram: "https://instagram.com/yourname",
    linkedin: "https://linkedin.com/in/yourname",
    whatsapp: "https://wa.me/910000000000"
  }
};
