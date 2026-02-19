import { Template } from "./types";

function id() {
  return Math.random().toString(36).substring(2, 11);
}

export const TEMPLATES: Template[] = [
  {
    id: "reserve-premium-engineering",
    name: "Reserve Premium for Engineering",
    description: "Reserve SOLIDWORKS Premium licenses for the engineering group, allow Standard for everyone else.",
    state: {
      groups: [
        { id: id(), name: "engineering", members: ["engineer1", "engineer2", "engineer3"] },
        { id: id(), name: "drafters", members: ["drafter1", "drafter2"] },
      ],
      hostGroups: [],
      rules: [
        { id: id(), type: "INCLUDE", feature: "swofficepremium", target: "engineering", targetType: "GROUP", enabled: true, comment: "Only engineering gets Premium" },
        { id: id(), type: "INCLUDE", feature: "swofficepro", target: "engineering", targetType: "GROUP", enabled: true, comment: "Engineering also gets Professional" },
        { id: id(), type: "INCLUDE", feature: "solidworks", target: "drafters", targetType: "GROUP", enabled: true, comment: "Drafters get Standard" },
        { id: id(), type: "EXCLUDE", feature: "swofficepremium", target: "drafters", targetType: "GROUP", enabled: true, comment: "Block Premium from drafters" },
      ],
      headerComment: "# Reserve Premium licenses for Engineering team\n# Drafters only get Standard licenses\n",
    },
  },
  {
    id: "simulation-restricted",
    name: "Restrict Simulation Access",
    description: "Limit Simulation licenses to approved analysts only.",
    state: {
      groups: [
        { id: id(), name: "analysts", members: ["analyst1", "analyst2"] },
      ],
      hostGroups: [],
      rules: [
        { id: id(), type: "INCLUDE", feature: "sxpremium", target: "analysts", targetType: "GROUP", enabled: true, comment: "Only analysts get Simulation Premium" },
        { id: id(), type: "INCLUDE", feature: "sxprofessional", target: "analysts", targetType: "GROUP", enabled: true },
        { id: id(), type: "INCLUDE", feature: "sxstd", target: "analysts", targetType: "GROUP", enabled: true },
        { id: id(), type: "INCLUDE", feature: "swflow", target: "analysts", targetType: "GROUP", enabled: true, comment: "Flow Simulation for analysts" },
        { id: id(), type: "TIMEOUT", feature: "sxpremium", target: "", targetType: "USER", timeout: 7200, enabled: true, comment: "2-hour timeout for Sim Premium" },
      ],
      headerComment: "# Restrict Simulation licenses to approved analysts\n",
    },
  },
  {
    id: "timeout-all",
    name: "Timeout All Licenses",
    description: "Set inactivity timeouts on all major license types to reclaim idle seats.",
    state: {
      groups: [],
      hostGroups: [],
      rules: [
        { id: id(), type: "TIMEOUT", feature: "solidworks", target: "", targetType: "USER", timeout: 5400, enabled: true, comment: "90 min timeout for Standard" },
        { id: id(), type: "TIMEOUT", feature: "swofficepro", target: "", targetType: "USER", timeout: 5400, enabled: true, comment: "90 min timeout for Professional" },
        { id: id(), type: "TIMEOUT", feature: "swofficepremium", target: "", targetType: "USER", timeout: 5400, enabled: true, comment: "90 min timeout for Premium" },
        { id: id(), type: "TIMEOUT", feature: "sxstd", target: "", targetType: "USER", timeout: 3600, enabled: true, comment: "60 min timeout for Simulation" },
        { id: id(), type: "TIMEOUT", feature: "sxprofessional", target: "", targetType: "USER", timeout: 3600, enabled: true },
        { id: id(), type: "TIMEOUT", feature: "sxpremium", target: "", targetType: "USER", timeout: 3600, enabled: true },
        { id: id(), type: "TIMEOUT", feature: "swflow", target: "", targetType: "USER", timeout: 3600, enabled: true },
      ],
      headerComment: "# Timeout all major licenses to reclaim idle seats\n",
    },
  },
  {
    id: "department-isolation",
    name: "Department License Isolation",
    description: "Separate licenses by department — Engineering gets Premium, Design gets Professional, Drafting gets Standard.",
    state: {
      groups: [
        { id: id(), name: "eng_dept", members: ["eng_user1", "eng_user2", "eng_user3"] },
        { id: id(), name: "design_dept", members: ["design_user1", "design_user2"] },
        { id: id(), name: "drafting_dept", members: ["draft_user1", "draft_user2", "draft_user3"] },
      ],
      hostGroups: [],
      rules: [
        { id: id(), type: "RESERVE", feature: "swofficepremium", target: "eng_dept", targetType: "GROUP", count: 3, enabled: true, comment: "Reserve 3 Premium for Engineering" },
        { id: id(), type: "RESERVE", feature: "swofficepro", target: "design_dept", targetType: "GROUP", count: 2, enabled: true, comment: "Reserve 2 Professional for Design" },
        { id: id(), type: "RESERVE", feature: "solidworks", target: "drafting_dept", targetType: "GROUP", count: 3, enabled: true, comment: "Reserve 3 Standard for Drafting" },
        { id: id(), type: "EXCLUDE", feature: "swofficepremium", target: "drafting_dept", targetType: "GROUP", enabled: true, comment: "Block Premium from Drafting" },
        { id: id(), type: "EXCLUDE", feature: "swofficepremium", target: "design_dept", targetType: "GROUP", enabled: true, comment: "Block Premium from Design" },
      ],
      headerComment: "# Department-based license isolation\n# Engineering: Premium | Design: Professional | Drafting: Standard\n",
    },
  },
  {
    id: "lab-machines",
    name: "Lab Machine Restrictions",
    description: "Restrict specific host machines (lab computers) to Standard licenses only.",
    state: {
      groups: [],
      hostGroups: [
        { id: id(), name: "lab_machines", members: ["LAB-PC01", "LAB-PC02", "LAB-PC03", "LAB-PC04", "LAB-PC05"] },
      ],
      rules: [
        { id: id(), type: "INCLUDE", feature: "solidworks", target: "lab_machines", targetType: "HOST_GROUP", enabled: true, comment: "Lab machines get Standard only" },
        { id: id(), type: "EXCLUDE", feature: "swofficepremium", target: "lab_machines", targetType: "HOST_GROUP", enabled: true, comment: "No Premium on lab machines" },
        { id: id(), type: "EXCLUDE", feature: "swofficepro", target: "lab_machines", targetType: "HOST_GROUP", enabled: true, comment: "No Professional on lab machines" },
        { id: id(), type: "TIMEOUT", feature: "solidworks", target: "", targetType: "USER", timeout: 1800, enabled: true, comment: "30 min timeout — lab machines are shared" },
      ],
      headerComment: "# Lab machine restrictions — Standard only, short timeout\n",
    },
  },
];
