import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { contactEmail } from "@/lib/inquiry.mjs";
import Deck from "./Deck";
import { Sculpture, Signal, Allocation } from "./Graphics";
import "./pitch.css";

export const metadata = {
  title: "NRMLSS | Investor deck 2026",
  description: "Advancing human health through intelligence. Built in Nigeria and Ghana. Designed for the world.",
};

function Source({ href, children }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" data-transition-ignore="true">{children} <FiArrowUpRight aria-hidden="true" /></a>;
}

function Table({ columns, rows }) {
  return (
    <table>
      <thead><tr>{columns.map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
      <tbody>{rows.map(([title, ...values]) => (
        <tr key={title}>
          <th scope="row">{title}</th>
          {values.map((value, i) => <td key={columns[i + 1]}>{value}</td>)}
        </tr>
      ))}</tbody>
    </table>
  );
}

function List({ items }) {
  return <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

const funding = [
  ["AI and software engineering", 35, "$1.75M"],
  ["Clinical research and validation", 20, "$1M"],
  ["Commercialization and partnerships", 15, "$750K"],
  ["Infrastructure, security and regulatory readiness", 15, "$750K"],
  ["Hardware development", 5, "$250K"],
  ["Operations and contingency", 10, "$500K"],
];

export default function PitchPage() {
  return (
    <Deck>
      <article aria-label="Cover" className="pitch-cover">
        <div className="pitch-copy">
          <p className="pitch-kicker">2026 | Pre-Seed / Seed Investment Opportunity</p>
          <h1>Advancing human health through <em>intelligence.</em></h1>
          <p>NRMLSS is a health technology and AI research company developing intelligent systems that connect human biology, medical information and scientific discovery.</p>
          <strong>Built in Nigeria and Ghana. Designed for the world.</strong>
          <div className="pitch-signature">
            <div><b>Divine Gabriel</b><small>Founder, CEO &amp; CTO</small></div>
            <div><small>Raising</small><b>US$5M–$15M</b></div>
          </div>
        </div>
        <Sculpture variant="cover" />
      </article>

      <article aria-label="The problem">
        <div className="pitch-pair">
          <h2>Healthcare knows too little about what happens between visits.</h2>
          <div>
            <p>Every day, the human body generates information about our health.</p>
            <p>Our sleep, movement, heart rate, nutrition, environment and biological measurements tell a story about how our bodies are changing.</p>
            <p>Yet much of this information remains disconnected, inaccessible or difficult to understand.</p>
          </div>
        </div>
        <div className="pitch-stats">
          <div><b>43 million</b>Annual deaths from noncommunicable diseases worldwide in 2021.</div>
          <div><b>82%</b>Of premature deaths from these diseases occurred in low- and middle-income countries.</div>
          <div><b>34%</b>Of patients in a US survey reported difficulty understanding the test results they viewed through patient portals.</div>
        </div>
        <p>People are generating more health information than ever before. Understanding that information remains a significant challenge.</p>
        <strong>We believe everyone deserves intelligence that understands their health.</strong>
        <div className="pitch-sources">
          <Source href="https://data.who.int/dashboards/ucn">WHO</Source>
          <Source href="https://www.jmir.org/2026/1/e94098">Journal of Medical Internet Research</Source>
        </div>
      </article>

      <article aria-label="The vision" className="pitch-dark">
        <div className="pitch-pair">
          <Sculpture variant="vision" />
          <div>
            <h2>What if intelligence understood the <em>human body?</em></h2>
            <p>Imagine having an intelligent system that understands your health history, follows changes in your body and helps you make sense of your medical information.</p>
            <p>Imagine healthcare professionals having access to a more complete picture of their patients' everyday health.</p>
            <p>Imagine researchers discovering previously overlooked relationships between human biology, behavior and the environment.</p>
            <p>We are building the technology to make this possible.</p>
            <p>Our long-term ambition is to develop a globally accessible intelligence platform capable of supporting human health throughout a person's lifetime.</p>
            <strong>From everyday wellness to scientific discovery.</strong>
          </div>
        </div>
      </article>

      <article aria-label="Our solution">
        <h2>One ecosystem for human health.</h2>
        <p>NRMLSS brings together three complementary technologies.</p>
        <div className="pitch-trio">
          <div>
            <Signal kind="intelligence" />
            <h3>Artificial intelligence</h3><b>NRML</b>
            <p>A family of specialized AI capabilities designed to understand medical information, biological signals, speech, images and scientific research.</p>
          </div>
          <div>
            <Signal kind="health" />
            <h3>Connected health</h3><b>NRMLSS Health &amp; Smart Band</b>
            <p>Personal health software and wearable technology designed to capture and organize everyday physiological information.</p>
          </div>
          <div>
            <Signal kind="science" />
            <h3>Scientific research</h3><b>NRMLSS Research</b>
            <p>Research initiatives exploring human recovery, longevity, environmental health and population-level patterns.</p>
          </div>
        </div>
        <p>Together, these technologies create a connected ecosystem for understanding human health.</p>
        <strong>Capture information. Develop intelligence. Advance understanding.</strong>
      </article>

      <article aria-label="Introducing NRML" className="pitch-soft">
        <div className="pitch-pair pitch-wide-table">
          <div>
            <h2>Intelligence for <em>human health.</em></h2>
            <p>NRML is the intelligence technology at the center of NRMLSS.</p>
            <p>We are developing specialized capabilities that can understand different forms of health information and support increasingly complex health and research applications.</p>
            <Signal kind="intelligence" />
          </div>
          <Table columns={["Model", "Intelligence capability"]} rows={[
            ["NRML One", "Personal health intelligence and contextual reasoning"],
            ["NRML Vision", "Medical documents and visual understanding"],
            ["NRML Audio", "Speech recognition and transcription"],
            ["NRML Pulse", "Physiological signals and cardiovascular trends"],
            ["NRML Motion", "Human movement and physical performance"],
            ["NRML Atlas", "Environmental and population health"],
            ["NRML Nutrition", "Food and nutritional intelligence"],
            ["NRML Scholar", "Scientific discovery and evidence synthesis"],
            ["NRML Edge", "Lightweight, on-device intelligence"],
            ["NRML Pro", "Advanced multimodal reasoning"],
          ]} />
        </div>
        <p>Our current prototypes integrate existing foundation models, including Google's MedGemma, with NRMLSS-developed software and measurement verification systems.</p>
        <p>The full model family represents our development roadmap.</p>
        <strong>One intelligence platform. Multiple applications. Global potential.</strong>
      </article>

      <article aria-label="The product">
        <h2>A living record of your health.</h2>
        <p>The NRMLSS platform brings personal health information together into an experience designed around the individual.</p>
        <div className="pitch-pair pitch-product">
          <Table columns={["Capability", "What users can do"]} rows={[
            ["Ask NRML", "Ask questions about their recorded health information."],
            ["Biomarkers", "Track laboratory measurements and understand changes over time."],
            ["NRML Vision", "Extract and review measurements from medical reports."],
            ["NRML Audio", "Transcribe spoken health information."],
            ["Health dashboard", "Explore sleep, energy and physical activity."],
            ["Research intelligence", "Explore scientific and environmental information as research integrations mature."],
          ]} />
          <div>
            <Signal kind="health" />
            <h3>Coming next</h3>
            <p>Our Smart Band will introduce an additional pathway for collecting continuous physiological information.</p>
            <p>Users will also be able to access the core platform through their existing smartphones, reducing the financial barrier to entry.</p>
          </div>
        </div>
        <strong>Your health history becomes more useful with every recorded observation.</strong>
      </article>

      <article aria-label="Technology and progress" className="pitch-dark">
        <h2>We have already started building.</h2>
        <p>NRMLSS has progressed from a wearable technology concept into a functioning health intelligence platform.</p>
        <div className="pitch-stats">
          <div><b>42</b>Laboratory biomarkers currently supported in the product directory.</div>
          <div><b>5</b>NRML capabilities implemented at different prototype stages.</div>
          <div><b>62</b>Automated software tests passed during our latest technical review.</div>
          <div><b>128/128</b>Synthetic missing-data scenarios passed in a focused test of weekly sleep calculations.</div>
        </div>
        <div className="pitch-pair">
          <div>
            <p>Our architecture allows AI to identify relevant information while application code calculates numerical answers directly from recorded measurements.</p>
            <p>This helps reduce the risk of displaying invented health figures.</p>
            <strong>Current stage — Working prototype, pre-revenue, preparing for validation.</strong>
            <p>Clinical effectiveness and commercial adoption remain to be established.</p>
          </div>
          <div>
            <h3>Current development status</h3>
            <List items={[
              "Functional personal health dashboard.",
              "Local AI inference infrastructure.",
              "Medical report extraction and review.",
              "Speech transcription prototype.",
              "Research and environmental intelligence demonstrations.",
              "Developer infrastructure preview.",
            ]} />
          </div>
        </div>
      </article>

      <article aria-label="Why Africa. Why now.">
        <h2>Building from two markets with global ambition.</h2>
        <p>We are developing NRMLSS across Nigeria and Ghana, giving us the opportunity to understand different healthcare systems, commercial environments and consumer behaviors from the beginning.</p>
        <div className="pitch-pair pitch-product">
          <div className="pitch-countries">
            <Table columns={["Nigeria", "Ghana"]} rows={[
              ["40,184 healthcare facilities recorded in 2023", "5,483 active NHIS-credentialed facilities in 2024"],
              ["14,270 privately owned facilities", "18.47 million active NHIS members"],
              ["94.8% expressed willingness to receive and pay for mobile health services in a 427-patient study", "89% expressed willingness to pay for remote care in a 580-patient study"],
            ]} />
          </div>
          <div className="pitch-growth">
            <b>416 million</b>Mobile internet users across Africa in 2024.
            <svg viewBox="0 0 180 7" aria-hidden="true"><path stroke="currentColor" strokeWidth="7" d="M0 3.5H130" /></svg>
            <b>576 million</b>Projected mobile internet users across Africa by 2030.
            <svg viewBox="0 0 180 7" aria-hidden="true"><path stroke="currentColor" strokeWidth="7" d="M0 3.5H130" /><path stroke="#fc7353" strokeWidth="7" d="M130 3.5H180" /></svg>
          </div>
        </div>
        <p>These patient studies also highlight the importance of affordability, accessible interfaces and connectivity. Their findings provide early market signals that require direct validation for NRMLSS.</p>
        <strong>Nigeria and Ghana are our starting markets. The problems we are solving are global.</strong>
        <div className="pitch-sources">
          <Source href="https://iris.who.int/bitstream/handle/10665/380744/9789290314332-eng.pdf?isAllowed=y&sequence=1#page=199">WHO Nigeria Health Systems Profile</Source>
          <Source href="https://nhis.gov.gh/files/2024-Annual-Report.pdf">Ghana NHIA</Source>
          <Source href="https://pubmed.ncbi.nlm.nih.gov/36716505/">Nigeria mobile health study</Source>
          <Source href="https://link.springer.com/article/10.1186/s12913-025-13691-9">Ghana digital care study</Source>
          <Source href="https://www.gsma.com/about-us/regions/africa/wp-content/uploads/2025/10/GSMA_AFRICA_ME2025_R_Web.pdf">GSMA</Source>
        </div>
      </article>

      <article aria-label="Market opportunity" className="pitch-soft">
        <h2>Building across four global industries.</h2>
        <p>NRMLSS operates at the intersection of artificial intelligence, digital health, wearable technology and scientific research.</p>
        <div className="pitch-pair">
          <Table columns={["Opportunity", "Customers"]} rows={[
            ["Personal health intelligence", "Individuals and families"],
            ["Healthcare AI", "Hospitals, clinics and laboratories"],
            ["AI infrastructure", "Developers and technology companies"],
            ["Connected devices", "Consumers and healthcare organizations"],
            ["Research intelligence", "Universities and research institutions"],
          ]} />
          <div className="pitch-numeric">
            <h3>The commercial potential</h3>
            <p>An illustrative recurring software model demonstrates the scale of the opportunity.</p>
            <Table columns={["Paying members", "Monthly revenue per member", "Annual revenue"]} rows={[
              ["100,000", "$3", "$3.6M"],
              ["500,000", "$5", "$30M"],
              ["1 million", "$5", "$60M"],
              ["5 million", "$5", "$300M"],
              ["10 million", "$5", "$600M"],
            ]} />
          </div>
        </div>
        <p>These scenarios exclude hardware sales, enterprise licensing and developer API revenue.</p>
        <p>They illustrate potential scale under hypothetical adoption and pricing assumptions. Our initial pricing will be tested independently in Nigeria and Ghana.</p>
        <strong>Our ambition is to build a globally distributed, recurring-revenue health technology business.</strong>
      </article>

      <article aria-label="Business model">
        <div className="pitch-pair">
          <div>
            <h2>One platform. Five revenue opportunities.</h2>
            <Signal kind="network" />
            <h3>Our initial commercial focus</h3>
            <p>Healthcare organizations and personal health subscriptions will provide the first opportunities to establish recurring revenue.</p>
            <p>Developer infrastructure and hardware will expand as product validation and demand justify further investment.</p>
          </div>
          <div className="pitch-rows">
            <div><h3>01 — Consumer subscriptions</h3><p>Premium personal health intelligence, extended health history and advanced capabilities through monthly and annual subscriptions.</p></div>
            <div><h3>02 — Healthcare enterprise</h3><p>Recurring software agreements with clinics, hospitals, laboratories, insurers and healthcare networks.</p></div>
            <div><h3>03 — Developer infrastructure</h3><p>Usage-based access to NRML capabilities through APIs, SDKs and enterprise licensing.</p></div>
            <div><h3>04 — Connected hardware</h3><p>Smart Band sales, accessories and optional connected intelligence subscriptions.</p></div>
            <div><h3>05 — Research collaborations</h3><p>Research software, institutional collaborations and sponsored scientific investigations.</p></div>
          </div>
        </div>
      </article>

      <article aria-label="Competition and positioning" className="pitch-soft">
        <h2>A new generation of health intelligence.</h2>
        <div className="pitch-pair">
          <Table columns={["Company", "Established strength"]} rows={[
            ["OpenAI — ChatGPT Health", "Conversational health intelligence"],
            ["Google — MedGemma", "Medical foundation models"],
            ["Oura & WHOOP", "Wearable health and performance intelligence"],
            ["Helium Health", "African healthcare infrastructure"],
            ["Omada Health", "Continuous virtual care"],
            ["NRMLSS", "Integrated personal health intelligence, connected technology and human health research"],
          ]} />
          <div>
            <h3>Our intended competitive advantages</h3>
            <List items={[
              "Development grounded in African healthcare environments.",
              "Accessible entry without dedicated hardware.",
              "Traceable answers grounded in recorded measurements.",
              "Multimodal intelligence across different health information formats.",
              "Independent research into human health and environmental conditions.",
              "Future infrastructure for third-party healthcare applications.",
            ]} />
          </div>
        </div>
        <p>Existing businesses demonstrate meaningful commercial potential. Omada Health reported <b>$260 million in 2025 revenue</b>, while Helium Health reports serving <b>over 1,000 healthcare facilities</b>.</p>
        <div className="pitch-sources">
          <Source href="https://investors.omadahealth.com/static-files/573f65b7-0f68-4aaf-9fec-d381166c4e6f#page=3">Omada Health financial results</Source>
          <Source href="https://heliumhealth.com/about-us">Helium Health</Source>
          <Source href="https://developers.google.com/health-ai-developer-foundations/medgemma">Google MedGemma</Source>
        </div>
      </article>

      <article aria-label="Research and defensibility" className="pitch-dark">
        <h2>Building intelligence informed by human diversity.</h2>
        <p>Our research strategy is designed to create long-term scientific and technological advantages.</p>
        <div className="pitch-pair">
          <div className="pitch-rows">
            <div><h3>African Health Atlas</h3><p>Explore how temperature, air quality, occupation, geography and everyday environments relate to human health.</p></div>
            <div><h3>Human Recovery</h3><p>Investigate relationships between sleep, physiological measurements, daily activity and recovery.</p></div>
            <div><h3>Human Longevity</h3><p>Explore how biological and behavioral patterns change throughout life.</p></div>
          </div>
          <div>
            <h3>What becomes increasingly valuable over time</h3>
            <List items={[
              "Proprietary health information infrastructure.",
              "Specialized algorithms and evaluation methods.",
              "Locally validated AI capabilities.",
              "Healthcare and developer integrations.",
              "Longitudinal research conducted with appropriate permissions.",
              "Scientific knowledge developed through independent research.",
            ]} />
          </div>
        </div>
        <p>Our proposed studies will require qualified research leadership, ethics approval and voluntary participation.</p>
        <strong>Our long-term advantage will come from the scientific knowledge and technology we develop through responsible research.</strong>
      </article>

      <article aria-label="Go-to-market strategy">
        <h2>From Nigeria and Ghana to the world.</h2>
        <div className="pitch-trio">
          <div>
            <Signal kind="establish" />
            <h3>Phase 01 — Establish</h3><b>Nigeria and Ghana</b>
            <List items={[
              "Introduce the personal health platform.",
              "Establish clinical and laboratory pilot relationships.",
              "Evaluate NRML capabilities across local workflows.",
              "Validate demand, pricing and recurring usage.",
            ]} />
          </div>
          <div>
            <Signal kind="expand" />
            <h3>Phase 02 — Expand</h3><b>Across Africa</b>
            <List items={[
              "Integrate with healthcare networks and insurers.",
              "Introduce developer APIs.",
              "Expand into additional African markets.",
              "Evaluate multilingual and low-connectivity experiences.",
            ]} />
          </div>
          <div>
            <Signal kind="global" />
            <h3>Phase 03 — Globalize</h3><b>International distribution</b>
            <List items={[
              "Launch internationally accessible software subscriptions.",
              "Develop enterprise AI licensing.",
              "Establish international research collaborations.",
              "Introduce validated wearable products in selected markets.",
            ]} />
          </div>
        </div>
        <p>Geographic expansion will follow demonstrated demand, appropriate regulatory reviews and repeatable commercial economics.</p>
        <strong>Build locally. Validate rigorously. Scale globally.</strong>
      </article>

      <article aria-label="The founder" className="pitch-soft">
        <h2>Building an African-born global health technology company.</h2>
        <div className="pitch-pair">
          <div>
            <h3 className="pitch-name">Divine Gabriel</h3>
            <b>Founder, CEO &amp; CTO</b>
            <p>Divine Gabriel leads the vision, product development and technical strategy behind NRMLSS.</p>
            <p>Under his leadership, the company has evolved from a wearable technology initiative into a broader health intelligence and scientific research platform.</p>
            <p>The company has established its initial software infrastructure, integrated medical AI capabilities and developed working prototypes across several health intelligence applications.</p>
          </div>
          <div>
            <h3>The team we are building</h3>
            <List items={[
              "Artificial intelligence and machine learning engineers",
              "Clinical researchers and medical professionals",
              "Biomedical and hardware engineers",
              "Data scientists and epidemiologists",
              "Security and regulatory specialists",
              "International business development professionals",
            ]} />
          </div>
        </div>
        <strong>Our vision requires a multidisciplinary team working at the intersection of human biology, artificial intelligence and engineering.</strong>
      </article>

      <article aria-label="Investment opportunity">
        <h2>Raising US$5M–$15M.</h2>
        <p>We are seeking strategic capital to accelerate product development, scientific validation and commercialization across Nigeria and Ghana.</p>
        <div className="pitch-pair">
          <div className="pitch-numeric">
            <h3>Proposed allocation of the initial $5 million</h3>
            <Allocation funding={funding} />
            <Table columns={["Investment area", "Allocation", "Amount"]} rows={funding.map(([name, share, cost]) => [name, share + "%", cost])} />
          </div>
          <div>
            <h3>Proposed 24-month milestones</h3>
            <List items={[
              "Commercial deployment in Nigeria and Ghana.",
              "20–30 paying healthcare organizations.",
              "10,000 active members.",
              "First external developer integration.",
              "Independent evaluation of core NRML capabilities.",
              "Smart Band feasibility and measurement validation.",
            ]} />
          </div>
        </div>
        <p>Additional investment of up to $10 million would accelerate regional distribution, specialized AI development, research and international expansion after initial milestones are achieved.</p>
        <strong>We are seeking investors who share our ambition to build a globally significant health intelligence company.</strong>
      </article>

      <article aria-label="Closing" className="pitch-dark">
        <div className="pitch-pair">
          <div>
            <h2>What if the next breakthrough in human health came from <em>Africa?</em></h2>
            <p>A future where everyone can understand their health.</p>
            <p>Where healthcare professionals have better information.</p>
            <p>Where researchers can explore human biology across diverse populations.</p>
            <p>Where intelligence makes healthcare more personal, accessible and informed.</p>
            <p>That is the future we are building.</p>
          </div>
          <Sculpture variant="closing" />
        </div>
        <div className="pitch-end">
          <div><h3>NRMLSS</h3><b>Advancing human health through intelligence.</b><p>Built in Nigeria and Ghana. Designed for humanity.</p></div>
          <div><b>Divine Gabriel</b><p>Founder, CEO &amp; CTO</p>
            <a href={`mailto:${contactEmail}`} data-transition-ignore="true">{contactEmail}</a>
          </div>
          <div><b>Pre-revenue · Raising US$5M–$15M</b>
            <Link className="pitch-cta" href="/touchpoint?topic=investment" data-export-href={`mailto:${contactEmail}?subject=NRMLSS%20investment`}>Get in touch <FiArrowUpRight aria-hidden="true" /></Link>
          </div>
        </div>
      </article>
    </Deck>
  );
}
