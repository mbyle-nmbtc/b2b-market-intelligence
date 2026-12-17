import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase";
import { ArrowLeft, ArrowUpRight, Search, ChevronRight, LayoutDashboard, Layers3, FileText, Download, Plus, Check, Menu, X } from "lucide-react";

const industries = [
  { id:"data-centers", name:"AI Data Centers", short:"AI DC", description:"Infrastructure powering high-density compute, storage, and AI workloads.", color:"blue",
    focus:["Thermal management and cooling","Power delivery and efficiency","Rack-level density and reliability","Motion, storage, and component demand"] },
  { id:"drones", name:"Drones", short:"DR", description:"Commercial, industrial, and autonomous unmanned aerial systems.", color:"teal",
    focus:["Flight control and propulsion","Payload and sensing systems","Battery life and charging","Autonomous operations and fleet scale"] },
  { id:"autonomous-driving", name:"Autonomous Driving", short:"AD", description:"Vehicle autonomy, sensing, compute, and next-generation mobility systems.", color:"indigo",
    focus:["ADAS and autonomous platforms","LiDAR, radar, and camera systems","In-vehicle compute and connectivity","Safety, regulation, and adoption"] },
  { id:"humanoid-robotics", name:"Humanoid Robotics", short:"HR", description:"Human-shaped robots, enabling components, and commercial deployment.", color:"slate",
    focus:["Actuators and motion control","Joint architecture and sensing","Power, thermal, and runtime","Deployment economics and use cases"] },
  { id:"new-mobility", name:"New Mobility", short:"NM", description:"Emerging transportation platforms and electrified mobility ecosystems.", color:"cyan",
    focus:["Electric and micro-mobility","Vehicle architecture and components","Charging and energy systems","Consumer and fleet adoption"] },
  { id:"aerospace", name:"Aerospace", short:"AE", description:"Commercial, defense, and next-generation aerospace platforms.", color:"purple",
    focus:["Aircraft systems and components","Electrification and propulsion","UAV and space applications","Certification and supply chains"] }
];

const categories = [
  { id:"audience", number:"01", title:"Customer / Audience Data", subtitle:"Who is buying, influencing, and using solutions?", icon:"◎",
    modules:["Demographics and Segment Size","Pain Points and Motivation","Buying Behavior and Channels"],
    questions:["Which customer segments are growing fastest?","Who influences technical specifications and purchasing decisions?","What operational problems are driving investment?","How do customers discover, evaluate, and select suppliers?"] },
  { id:"pricing", number:"02", title:"Pricing & Value Signals", subtitle:"What creates value and supports willingness to pay?", icon:"＄",
    modules:["Willingness to Pay","Packaging and Offer Structure"],
    questions:["What are customers paying for comparable solutions?","Which performance improvements justify a price premium?","How are products, services, and support packaged?","What cost pressures influence purchasing decisions?"] },
  { id:"competition", number:"03", title:"Competitive Landscape", subtitle:"Who is competing, and where are the gaps?", icon:"◇",
    modules:["Direct and Indirect Alternatives","Positioning and Gaps"],
    questions:["Which suppliers and technologies are most frequently specified?","What capabilities differentiate leading competitors?","Where do customers report unmet needs or trade-offs?","Which adjacent technologies could become substitutes?"] },
  { id:"demand", number:"04", title:"Market Demand & Macro Trends", subtitle:"How is the market changing, and what could constrain it?", icon:"↗",
    modules:["Category Trajectory","External Constraints"],
    questions:["What is driving or slowing market growth?","Which technology and investment trends matter most?","What regulations, standards, or supply constraints apply?","What indicators suggest demand is accelerating or weakening?"] },
  { id:"validation", number:"05", title:"Concept & Messaging Validation", subtitle:"Which ideas resonate before investment or launch?", icon:"✓",
    modules:["Pre-launch Signals"],
    questions:["Which customer problems are underserved?","What language do customers use to describe the problem?","Which product concepts or claims generate interest?","What evidence would validate demand before launch?"] }
];

const promptByIndustry = {
  "data-centers": {
    audience:["Map hyperscale, colocation, enterprise, and AI infrastructure buyers.","Identify influence of data-center operators, OEMs, integrators, and consultants.","Understand pain points around rack density, uptime, energy use, and cooling."],
    pricing:["Compare value drivers for high-reliability components used in server and cooling systems.","Assess price sensitivity against efficiency, lifespan, noise, and serviceability."],
    competition:["Map suppliers across motors, fans, bearings, thermal systems, and precision components.","Identify gaps around efficiency, acoustic performance, reliability, and integration."],
    demand:["Track AI compute investment, data-center construction, rack power density, and cooling architectures.","Assess grid capacity, energy costs, water use, and supply-chain constraints."],
    validation:["Test demand for components that improve efficiency, reliability, and thermal performance.","Validate messaging around uptime, power savings, lifecycle cost, and density."]
  },
  drones: {
    audience:["Segment commercial, industrial inspection, public safety, agriculture, defense, and delivery buyers.","Identify operators, fleet managers, OEMs, and system integrators in the buying process."],
    pricing:["Compare component and subsystem value against weight, endurance, payload, and reliability.","Assess willingness to pay for longer runtime and lower maintenance."],
    competition:["Map propulsion, actuation, sensing, navigation, and charging suppliers.","Compare integration, durability, precision, and supply availability."],
    demand:["Track commercial adoption, fleet deployments, autonomy, and regulatory developments.","Assess battery, airspace, certification, and procurement constraints."],
    validation:["Test concepts for longer endurance, autonomous charging, and reduced maintenance.","Validate customer language around mission readiness, safety, and operating cost."]
  },
  "autonomous-driving": {
    audience:["Segment OEMs, Tier 1 suppliers, autonomy developers, fleet operators, and mobility platforms.","Map engineering, safety, procurement, and program decision-makers."],
    pricing:["Assess value of sensing, actuation, compute, and connectivity by vehicle platform.","Compare price premiums for safety, accuracy, durability, and functional integration."],
    competition:["Map suppliers across LiDAR, radar, cameras, motors, connectors, and compute.","Identify differentiation in size, reliability, performance, and automotive qualification."],
    demand:["Track ADAS content growth, autonomy programs, platform launches, and regulation.","Assess cost, liability, validation, and consumer adoption barriers."],
    validation:["Test component concepts against OEM and Tier 1 integration requirements.","Validate messaging around safety, precision, robustness, and system-level performance."]
  },
  "humanoid-robotics": {
    audience:["Segment robot developers, component makers, industrial adopters, and service-robot operators.","Identify robotics engineering, operations, procurement, and investment stakeholders."],
    pricing:["Compare actuator, motor, bearing, sensor, and joint-system cost structures.","Assess willingness to pay for precision, torque density, durability, and control."],
    competition:["Map humanoid platforms and enabling suppliers across motion, sensing, and power.","Identify performance and integration gaps in compact, high-cycle components."],
    demand:["Track pilot deployments, production targets, funding, and industrial use cases.","Assess safety, runtime, cost, reliability, and workforce integration barriers."],
    validation:["Test concepts for compact motion systems, precision, and lifecycle reliability.","Validate messaging around dexterity, repeatability, payload, and total cost of ownership."]
  },
  "new-mobility": {
    audience:["Segment micromobility, electric vehicle, fleet, powersports, and emerging platform buyers.","Map OEM, Tier 1, fleet, channel, and end-user decision-makers."],
    pricing:["Compare component value by efficiency, weight, durability, and system integration.","Assess price sensitivity across consumer and commercial mobility applications."],
    competition:["Map suppliers across motors, bearings, sensors, connectors, and power systems.","Identify whitespace in compact, efficient, and ruggedized components."],
    demand:["Track electrification, fleet investment, new vehicle platforms, and adoption rates.","Assess charging access, battery cost, regulation, and infrastructure constraints."],
    validation:["Test component concepts for efficiency, quiet operation, and reliability.","Validate messaging around range, lifecycle cost, compactness, and performance."]
  },
  aerospace: {
    audience:["Segment commercial aerospace, defense, space, UAV, and subsystem manufacturers.","Map OEM, prime contractor, Tier 1, engineering, and procurement stakeholders."],
    pricing:["Assess value of qualified components, traceability, reliability, and lifecycle support.","Compare cost expectations across commercial, defense, and space programs."],
    competition:["Map qualified suppliers across motion, sensing, motors, connectors, and electronics.","Identify gaps in performance, qualification, availability, and supply continuity."],
    demand:["Track aircraft production, defense spending, space activity, and platform programs.","Assess certification, export controls, long lead times, and supply-chain constraints."],
    validation:["Test concepts against qualification, reliability, and program integration needs.","Validate messaging around mission assurance, precision, weight, and lifecycle support."]
  }
};

const storageKey = "b2b-market-intelligence-drafts-v1";
const emptyDraft = { question:"", findings:"", sources:"", nextSteps:"", updatedAt:"" };

function App() {
  const [selectedIndustry, setSelectedIndustry] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedModule, setSelectedModule] = useState("");
  const [search, setSearch] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
const [drafts, setDrafts] = useState({});
  const [saved, setSaved] = useState(false);
const [session, setSession] = useState(null);
const [authLoading, setAuthLoading] = useState(true);
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [authError, setAuthError] = useState("");


useEffect(() => {
  let mounted = true;

  supabase.auth.getSession().then(({ data: { session } }) => {
    if (mounted) {
      setSession(session);
      setAuthLoading(false);
    }
  });

  const { data: { subscription } } =
    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setAuthLoading(false);
    });

  return () => {
    mounted = false;
    subscription.unsubscribe();
  };
}, []);


  const industry = industries.find(x => x.id === selectedIndustry);
  const category = categories.find(x => x.id === selectedCategory);
  const draftKey = `${selectedIndustry || ""}:${selectedCategory || ""}:${selectedModule}`;
  const draft = drafts[draftKey] || emptyDraft;
  const filteredIndustries = useMemo(() => industries.filter(x => x.name.toLowerCase().includes(search.toLowerCase())), [search]);

  
async function handleLogin(e) {
  e.preventDefault();
  setAuthError("");

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    setAuthError(error.message);
  }
}

async function handleLogout() {
  await supabase.auth.signOut();
  setSelectedIndustry(null);
  setSelectedCategory(null);
  setSelectedModule("");
}
  function updateDraft(field, value) {
    setDrafts(prev => ({ ...prev, [draftKey]: { ...(prev[draftKey] || emptyDraft), [field]: value, updatedAt: new Date().toISOString() } }));
    setSaved(false);
  }

async function saveDraft() {
  setSaved(false);

  const { error } = await supabase
    .from("research_entries")
    .upsert({
      industry_id: selectedIndustry,
      category_id: selectedCategory,
      module: selectedModule,
      research_question: draft.question,
      findings: draft.findings,
      sources: draft.sources,
      follow_up: draft.nextSteps,
      status: "draft",
      created_by: session.user.id,
      updated_at: new Date().toISOString()
    }, {
      onConflict: "industry_id,category_id,module"
    });

  if (error) {
    console.error("Save failed:", error);
    alert("Could not save research: " + error.message);
    return;
  }

  setSaved(true);
}

  function exportResearch() {
    const payload = { exportedAt: new Date().toISOString(), drafts };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type:"application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "b2b-market-intelligence-research.json"; a.click();
    URL.revokeObjectURL(url);
  }
  function goHome() { setSelectedIndustry(null); setSelectedCategory(null); setSelectedModule(""); setMobileNav(false); }
  function openIndustry(id) { setSelectedIndustry(id); setSelectedCategory(null); setSelectedModule(""); setMobileNav(false); }
  function openCategory(id) { setSelectedCategory(id); setSelectedModule(categories.find(c => c.id === id).modules[0]); setSaved(false); }

  const currentPrompts = industry && category ? (promptByIndustry[industry.id][category.id] || []) : [];
  
  useEffect(() => {
    if (!session || !selectedIndustry || !selectedCategory || !selectedModule) return;

    let active = true;

    async function loadResearch() {
      const { data, error } = await supabase
        .from("research_entries")
        .select("*")
        .eq("industry_id", selectedIndustry)
        .eq("category_id", selectedCategory)
        .eq("module", selectedModule)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error("Could not load research:", error.message);
        return;
      }

      if (data) {
        setDrafts(prev => ({
          ...prev,
          [`${selectedIndustry}:${selectedCategory}:${selectedModule}`]: {
            question: data.research_question || "",
            findings: data.findings || "",
            sources: typeof data.sources === "string"
              ? data.sources
              : JSON.stringify(data.sources || [], null, 2),
            nextSteps: data.follow_up || "",
            updatedAt: data.updated_at || ""
          }
        }));
      }
    }

    loadResearch();

    return () => {
      active = false;
    };
  }, [session, selectedIndustry, selectedCategory, selectedModule]);

  
  if (authLoading) {
    return <div style={{ padding: 40, fontFamily: "Arial" }}>Loading workspace...</div>;
  }

  if (!session) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f4f6f9",
        fontFamily: "Arial, sans-serif"
      }}>
        <form onSubmit={handleLogin} style={{
          width: "100%",
          maxWidth: 400,
          padding: 36,
          background: "#fff",
          borderRadius: 8,
          boxShadow: "0 4px 24px rgba(0,0,0,0.06)"
        }}>
          <h1 style={{ color: "#163f70", marginTop: 0 }}>Market Intelligence</h1>
          <p style={{ color: "#64748b", marginBottom: 28 }}>
            Sign in to access the B2B research workspace.
          </p>

          <label style={{ display: "block", marginBottom: 8 }}>Email</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={{ width: "100%", padding: 12, boxSizing: "border-box", marginBottom: 18 }}
          />

          <label style={{ display: "block", marginBottom: 8 }}>Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            style={{ width: "100%", padding: 12, boxSizing: "border-box", marginBottom: 18 }}
          />

          {authError && (
            <p style={{ color: "#b42318", fontSize: 14 }}>{authError}</p>
          )}

          <button type="submit" style={{
            width: "100%",
            padding: 13,
            background: "#164e91",
            color: "#fff",
            border: 0,
            borderRadius: 5,
            cursor: "pointer"
          }}>
            Sign in
          </button>
        </form>
      </div>
    );
  }


  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand" onClick={goHome} role="button" tabIndex="0">
          <div className="brand-mark">MI</div>
          <div><div className="brand-name">Market Intelligence</div><div className="brand-caption">B2B RESEARCH PLATFORM</div></div>
          <button className="mobile-close icon-button" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={18}/></button>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <button className={`nav-link ${!industry ? "active" : ""}`} onClick={goHome}><LayoutDashboard size={17}/> Industry overview</button>
        <div className="nav-label industry-label">INDUSTRIES <span>{industries.length}</span></div>
        <div className="side-industries">
          {industries.map(item => <button key={item.id} className={`side-industry ${selectedIndustry === item.id ? "selected" : ""}`} onClick={() => openIndustry(item.id)}><span className={`side-dot ${item.color}`}></span>{item.name}</button>)}
        </div>
        <div className="sidebar-bottom">
          <div className="sidebar-note"><div className="note-icon"><Layers3 size={16}/></div><div><strong>Research framework</strong><p>Five consistent lenses across every industry.</p></div></div>
          <div className="version">FOUNDATION BUILD <span>v1.0</span></div>
        </div>
      </aside>
      {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)} />}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu icon-button" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={19}/></button>
            <div className="breadcrumb"><span onClick={goHome}>Workspace</span><ChevronRight size={14}/>{industry ? <><span onClick={() => setSelectedCategory(null)}>{industry.name}</span>{category && <><ChevronRight size={14}/><strong>{category.title}</strong></>}</> : <strong>Industry overview</strong>}</div>
          </div>
          <div className="topbar-right"><span className="status-dot"></span><span>Prototype workspace</span><button className="export-button" onClick={exportResearch}><Download size={15}/> Export research</button><button className="export-button" onClick={handleLogout}>
  Sign out
</button></div>
        </header>

        {!industry && (
          <div className="page-content">
            <div className="page-heading">
              <div><div className="eyebrow">MARKET LANDSCAPE / OVERVIEW</div><h1>Industry intelligence</h1><p className="lead">Explore the markets shaping tomorrow's technology and identify where opportunity is emerging.</p></div>
              <div className="heading-stat"><span>INDUSTRIES TRACKED</span><strong>06</strong><small>Research workspaces</small></div>
            </div>
            <div className="section-head"><div><h2>Select an industry</h2><p>Choose a market to open its research workspace.</p></div><div className="search-wrap"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Find an industry"/></div></div>
            <div className="industry-grid">
              {filteredIndustries.map((item, i) => <button key={item.id} className="industry-card" onClick={() => openIndustry(item.id)}>
                <div className="card-top"><span className={`industry-symbol ${item.color}`}>{item.short}</span><ArrowUpRight size={18} className="card-arrow"/></div>
                <div className="industry-index">INDUSTRY 0{i+1}</div><h3>{item.name}</h3><p>{item.description}</p>
                <div className="card-footer"><span>5 research categories</span><span className="open-label">Open workspace <ChevronRight size={14}/></span></div>
              </button>)}
              {filteredIndustries.length === 0 && <div className="empty-state">No industries match “{search}”.</div>}
            </div>
            <div className="framework-strip"><div className="framework-icon"><FileText size={18}/></div><div><strong>A consistent research framework</strong><p>Every industry uses the same five research lenses, with prompts tailored to its market dynamics.</p></div><div className="framework-count">05 <span>CATEGORIES</span></div></div>
          </div>
        )}

        {industry && !category && (
          <div className="page-content">
            <button className="back-link" onClick={goHome}><ArrowLeft size={15}/> All industries</button>
            <div className="industry-hero">
              <div><div className="eyebrow">INDUSTRY WORKSPACE</div><h1>{industry.name}</h1><p className="lead">{industry.description}</p></div>
              <div className={`hero-code ${industry.color}`}>{industry.short}</div>
            </div>
            <div className="focus-panel"><div className="focus-title">MARKET AREAS TO WATCH</div><div className="focus-items">{industry.focus.map((x,i)=><span key={x}><i>{String(i+1).padStart(2,"0")}</i>{x}</span>)}</div></div>
            <div className="section-head category-heading"><div><h2>Research categories</h2><p>Select a category to explore its research modules and capture findings.</p></div><span className="category-count">05 CATEGORIES</span></div>
            <div className="category-list">
              {categories.map(cat => <button key={cat.id} className="category-card" onClick={() => openCategory(cat.id)}>
                <div className="category-number">{cat.number}</div><div className="category-icon">{cat.icon}</div><div className="category-copy"><h3>{cat.title}</h3><p>{cat.subtitle}</p><div className="module-tags">{cat.modules.map(m=><span key={m}>{m}</span>)}</div></div><ChevronRight className="category-arrow" size={19}/>
              </button>)}
            </div>
          </div>
        )}

        {industry && category && (
          <div className="page-content research-page">
            <button className="back-link" onClick={() => setSelectedCategory(null)}><ArrowLeft size={15}/> Back to {industry.name}</button>
            <div className="research-heading"><div><div className="eyebrow">{industry.name.toUpperCase()} / RESEARCH {category.number}</div><h1>{category.title}</h1><p className="lead">{category.subtitle}</p></div><div className="research-badge">{category.number} <span>/ 05</span></div></div>
            <div className="research-layout">
              <section className="research-main">
                <div className="panel">
                  <div className="panel-heading"><div><h2>Research workspace</h2><p>Capture evidence, insights, and follow-up actions.</p></div><span className="draft-status">{saved ? <><Check size={13}/> Saved locally</> : "Working draft"}</span></div>
                  <label className="field-label" htmlFor="module">RESEARCH MODULE</label>
                  <select id="module" className="module-select" value={selectedModule} onChange={e => {setSelectedModule(e.target.value);setSaved(false);}}>
                    {category.modules.map(m=><option key={m}>{m}</option>)}
                  </select>
                  <label className="field-label" htmlFor="question">RESEARCH QUESTION / OBJECTIVE</label>
                  <textarea id="question" rows="3" value={draft.question} onChange={e => updateDraft("question",e.target.value)} placeholder="What do you want to understand or validate?"/>
                  <label className="field-label" htmlFor="findings">KEY FINDINGS & INSIGHTS</label>
                  <textarea id="findings" rows="6" value={draft.findings} onChange={e => updateDraft("findings",e.target.value)} placeholder="Record the evidence, patterns, customer quotes, and implications..."/>
                  <label className="field-label" htmlFor="sources">SOURCES & REFERENCES</label>
                  <textarea id="sources" rows="3" value={draft.sources} onChange={e => updateDraft("sources",e.target.value)} placeholder="Paste source URLs, report titles, publication dates, or interview references..."/>
                  <label className="field-label" htmlFor="nextsteps">FOLLOW-UP / OPEN QUESTIONS</label>
                  <textarea id="nextsteps" rows="3" value={draft.nextSteps} onChange={e => updateDraft("nextSteps",e.target.value)} placeholder="What needs verification? Who should be contacted? What should be researched next?"/>
                  <div className="form-actions"><span>Drafts are saved in this browser only.</span><button className="primary-button" onClick={saveDraft}><Check size={15}/> Save draft</button></div>
                </div>
              </section>
              <aside className="research-aside">
                <div className="panel prompt-panel"><div className="aside-heading"><span className="aside-icon">✳</span><div><h3>Suggested research prompts</h3><p>Starting points tailored to {industry.name}.</p></div></div>
                  <ul>{currentPrompts.map((p,i)=><li key={i}><span>{String(i+1).padStart(2,"0")}</span>{p}</li>)}</ul>
                  <div className="prompt-foot">Use these to frame your research. Validate all findings with credible sources.</div>
                </div>
                <div className="panel module-panel"><h3>In this category</h3>{category.modules.map((m,i)=><button key={m} className={`module-item ${selectedModule===m?"current":""}`} onClick={()=>{setSelectedModule(m);setSaved(false);}}><span>{String(i+1).padStart(2,"0")}</span>{m}{selectedModule===m&&<span className="module-current">CURRENT</span>}</button>)}</div>
                <div className="local-note"><strong>Prototype data storage</strong><p>Saved drafts stay in this browser on this device. They are not yet shared with other team members.</p></div>
              </aside>
            </div>
          </div>
        )}
        <footer className="footer"><span>MARKET INTELLIGENCE <b>•</b> B2B RESEARCH PLATFORM</span><span>FOUNDATION BUILD · 2026</span></footer>
      </main>
    </div>
  );
}
export default App;
