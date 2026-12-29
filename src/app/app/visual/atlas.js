import credits from "./credits.json";

const systems = {
  Cardiovascular: "#b4403b", Respiratory: "#df907e", Digestive: "#b86b45",
  Urinary: "#935345", Nervous: "#c08e36", Sensory: "#49747b",
  Musculoskeletal: "#a3906f", Reproductive: "#b75f80", Lymphatic: "#547d68", Integumentary: "#a6ada9",
};

const entries = {
  heart: ["Heart", "Cardiovascular", "Muscular chambers pump blood through the lungs and the rest of the body."],
  "blood-vasculature": ["Blood vessels", "Cardiovascular", "Arteries carry blood away from the heart. Veins return it. This model shows selected branches."],
  lung: ["Lungs", "Respiratory", "Air travels through branching airways to tiny air sacs where oxygen and carbon dioxide move between air and blood."],
  kidney: ["Kidney", "Urinary", "The kidneys filter blood and adjust how much water and dissolved material leaves the body in urine."],
  ureter: ["Ureter", "Urinary", "Muscle contractions move urine from the kidney to the bladder."],
  "urinary-bladder": ["Urinary bladder", "Urinary", "The muscular wall expands to store urine and contracts to empty the bladder."],
  "spinal-cord": ["Spinal cord", "Nervous", "The spinal cord carries signals between the brain and body and coordinates many reflexes."],
  eye: ["Eye", "Sensory", "The cornea and lens focus light onto the retina, which converts light into nerve signals."],
  liver: ["Liver", "Digestive", "The liver processes nutrients and produces bile to help digest fats."],
  pancreas: ["Pancreas", "Digestive", "The pancreas produces digestive enzymes and releases hormones including insulin and glucagon."],
  "small-intestine": ["Small intestine", "Digestive", "Most nutrient absorption takes place along the lining of the small intestine."],
  "large-intestine": ["Large intestine", "Digestive", "The large intestine absorbs water and helps form stool. The colon makes up most of its length."],
  pelvis: ["Pelvis", "Musculoskeletal", "The bony pelvis transfers weight from the spine to the legs and surrounds the pelvic organs."],
  knee: ["Knee", "Musculoskeletal", "The knee connects the thigh and lower leg. The menisci help distribute load across the joint."],
  ovary: ["Ovary", "Reproductive", "Ovaries release eggs and produce hormones including estrogen and progesterone."],
  "fallopian-tube": ["Fallopian tube", "Reproductive", "The tube carries an egg from near the ovary toward the uterus."],
  uterus: ["Uterus", "Reproductive", "The uterus is a muscular organ where an embryo can implant and develop."],
  prostate: ["Prostate", "Reproductive", "The prostate sits below the bladder and contributes fluid to semen."],
  "lymph-node": ["Lymph node", "Lymphatic", "Lymph nodes filter lymph and host immune cells. This example represents a single node."],
  spleen: ["Spleen", "Lymphatic", "The spleen filters blood and helps remove aging red blood cells."],
  thymus: ["Thymus", "Lymphatic", "The thymus is a site where immune cells called T cells mature."],
  skin: ["Skin", "Integumentary", "Skin forms the body's protective outer barrier. The translucent surface shows how organs sit within the body."],
};

export function atlas(sex) {
  const items = Object.entries(credits).filter(([, [source]]) => source.includes("-" + sex))
    .map(([file, [source, authors]]) => {
      const [key, side] = source.split("-" + sex);
      const [name, system, description] = entries[key];
      const label = side ? (side === "-left" ? "Left " : "Right ") + name.toLowerCase() : name;
      return { file, label, description, system, source, authors, key, color: systems[system] };
    }).sort((a,b) => a.label.localeCompare(b.label));
  return {file:"body-" + sex, label:"Full body", items, parts:items.map(i=>[i.label,i.file,i.color])};
}

export function meshLabel(name) {
  return name.replace(/^(VH_[MF]_|Yao_)/,"").replace(/_([LR])$/, (_,s)=> s==="L"?" (left)":" (right)")
    .replaceAll("_"," ").replace(/^./, c=>c.toUpperCase());
}
