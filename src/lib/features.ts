export interface FeatureInfo {
  code: string;
  name: string;
  category: string;
  description: string;
}

export const FEATURE_CATEGORIES = [
  "Core CAD",
  "Simulation",
  "CAM",
  "PDM",
  "Electrical",
  "Visualization",
  "Inspection",
  "Plastics",
  "Composer",
  "MBD",
  "Other",
] as const;

export const SOLIDWORKS_FEATURES: FeatureInfo[] = [
  // Core CAD
  { code: "solidworks", name: "SOLIDWORKS Standard", category: "Core CAD", description: "Base SOLIDWORKS Standard license" },
  { code: "swofficepro", name: "SOLIDWORKS Professional", category: "Core CAD", description: "SOLIDWORKS Professional (includes Standard)" },
  { code: "swofficepremium", name: "SOLIDWORKS Premium", category: "Core CAD", description: "SOLIDWORKS Premium (includes Professional + Standard)" },
  { code: "swinspxpress", name: "SOLIDWORKS Inspection Xpress", category: "Core CAD", description: "Basic inspection balloon tool included with Standard" },
  { code: "swcosting", name: "SOLIDWORKS Costing", category: "Core CAD", description: "Manufacturing cost estimation tool" },
  { code: "swtoolbox", name: "Toolbox", category: "Core CAD", description: "Standard hardware library" },
  { code: "swroutingpiping", name: "Routing - Piping", category: "Core CAD", description: "Pipe routing design tool (Premium)" },
  { code: "swroutingtubing", name: "Routing - Tubing", category: "Core CAD", description: "Tube routing design tool (Premium)" },
  { code: "swroutingelectrical", name: "Routing - Electrical", category: "Core CAD", description: "Electrical cable/harness routing (Premium)" },
  { code: "swmotionstd", name: "Motion Study (Basic)", category: "Core CAD", description: "Basic motion analysis" },
  { code: "swmotionpremium", name: "Motion Study (Premium)", category: "Core CAD", description: "Advanced motion analysis with forces" },
  { code: "swtolanalyst", name: "TolAnalyst", category: "Core CAD", description: "Tolerance stack-up analysis (Premium)" },
  { code: "swdesignchecker", name: "Design Checker", category: "Core CAD", description: "Standards compliance checking" },
  { code: "swscanTo3d", name: "ScanTo3D", category: "Core CAD", description: "Mesh/point cloud to solid conversion (Premium)" },
  { code: "swdimxpert", name: "DimXpert", category: "Core CAD", description: "Auto-dimensioning for MBD" },
  
  // Simulation
  { code: "sxstd", name: "Simulation Standard", category: "Simulation", description: "Linear static FEA analysis" },
  { code: "sxprofessional", name: "Simulation Professional", category: "Simulation", description: "Thermal, frequency, buckling, fatigue analysis" },
  { code: "sxpremium", name: "Simulation Premium", category: "Simulation", description: "Nonlinear and dynamic analysis" },
  { code: "swflow", name: "Flow Simulation", category: "Simulation", description: "Computational fluid dynamics (CFD)" },
  { code: "swflowpro", name: "Flow Simulation Pro", category: "Simulation", description: "Advanced CFD with rotating regions" },
  { code: "swflowhvac", name: "Flow Simulation HVAC", category: "Simulation", description: "HVAC-specific CFD module" },
  { code: "swfloweled", name: "Flow Simulation EFD", category: "Simulation", description: "Electronics cooling CFD module" },
  { code: "swsustainability", name: "Sustainability", category: "Simulation", description: "Environmental impact assessment" },
  { code: "swsustainabilityxpress", name: "SustainabilityXpress", category: "Simulation", description: "Basic environmental impact assessment" },
  
  // CAM
  { code: "swcamstd", name: "SOLIDWORKS CAM Standard", category: "CAM", description: "2.5-axis milling, turning" },
  { code: "swcampro", name: "SOLIDWORKS CAM Professional", category: "CAM", description: "3+2 axis, assembly machining, turning" },
  
  // PDM
  { code: "swpdmstd", name: "PDM Standard (CAD Editor)", category: "PDM", description: "PDM Standard CAD editor client" },
  { code: "swpdmpro", name: "PDM Professional (CAD Editor)", category: "PDM", description: "PDM Professional CAD editor client" },
  { code: "swpdmprocontributor", name: "PDM Professional (Contributor)", category: "PDM", description: "PDM Professional contributor client" },
  { code: "swpdmproviewer", name: "PDM Professional (Viewer)", category: "PDM", description: "PDM Professional viewer client" },
  { code: "swpdmproweb", name: "PDM Professional (Web)", category: "PDM", description: "PDM Professional web client" },
  { code: "swpdmproweb2", name: "PDM Professional (Web2)", category: "PDM", description: "PDM Professional web2 client" },
  
  // Electrical
  { code: "swelectrical2d", name: "Electrical Schematic Standard", category: "Electrical", description: "2D electrical schematic design" },
  { code: "swelectrical2dpro", name: "Electrical Schematic Professional", category: "Electrical", description: "Advanced 2D electrical schematic design" },
  { code: "swelectrical3d", name: "Electrical 3D", category: "Electrical", description: "3D electrical routing and integration" },
  { code: "swelectricalpro", name: "Electrical Professional", category: "Electrical", description: "Full electrical design suite" },
  { code: "swpcbconnector", name: "PCB Connector", category: "Electrical", description: "PCB-ECAD integration connector" },
  
  // Visualization
  { code: "swvisualstd", name: "Visualize Standard", category: "Visualization", description: "Photo-realistic rendering" },
  { code: "swvisualpro", name: "Visualize Professional", category: "Visualization", description: "Advanced rendering with animation" },
  { code: "swvisualboost", name: "Visualize Boost", category: "Visualization", description: "Network rendering acceleration" },
  { code: "edrawings", name: "eDrawings Professional", category: "Visualization", description: "Markup and measure in eDrawings" },
  { code: "photoview360", name: "PhotoView 360", category: "Visualization", description: "Photo-realistic rendering (legacy)" },
  
  // Inspection
  { code: "swinsppremium", name: "Inspection Premium", category: "Inspection", description: "Full inspection documentation with OCR" },
  { code: "swinspstd", name: "Inspection Standard", category: "Inspection", description: "Inspection ballooning and reports" },
  
  // Plastics
  { code: "swplasticsstd", name: "Plastics Standard", category: "Plastics", description: "Basic injection molding analysis" },
  { code: "swplasticspro", name: "Plastics Professional", category: "Plastics", description: "Advanced injection molding analysis" },
  { code: "swplasticspremium", name: "Plastics Premium", category: "Plastics", description: "Full plastics analysis suite" },
  
  // Composer
  { code: "swcomposer", name: "Composer", category: "Composer", description: "Technical documentation and illustration" },
  { code: "swcomposerplayer", name: "Composer Player", category: "Composer", description: "Interactive Composer content viewer" },
  { code: "swcomposersync", name: "Composer Sync", category: "Composer", description: "Auto-update Composer from CAD changes" },
  { code: "swcomposercheck", name: "Composer Check", category: "Composer", description: "Quality checking for Composer content" },
  { code: "swcomposerpath", name: "Composer Path Planning", category: "Composer", description: "Path planning for technical illustrations" },
  { code: "swcomposerente", name: "Composer Enterprise Sync", category: "Composer", description: "Enterprise-level sync for Composer" },
  
  // MBD
  { code: "swmbd", name: "MBD Standard", category: "MBD", description: "Model-Based Definition for 3D PMI" },
  
  // Other / Add-ins
  { code: "swcircuitworks", name: "CircuitWorks", category: "Other", description: "ECAD-MCAD integration (Professional)" },
  { code: "swphotoview", name: "PhotoView 360", category: "Other", description: "Rendering tool (Professional)" },
  { code: "swtaskscheduler", name: "Task Scheduler", category: "Other", description: "Batch processing and scheduled tasks" },
  { code: "swdfmxpress", name: "DFMXpress", category: "Other", description: "Design for manufacturability check" },
  { code: "swdrivewtks", name: "DriveWorksXpress", category: "Other", description: "Basic design automation" },
  { code: "swxlreporter", name: "SOLIDWORKS XL Reporter", category: "Other", description: "Excel-based report generation" },
  { code: "swfeatureworks", name: "FeatureWorks", category: "Other", description: "Imported geometry feature recognition" },
  { code: "swdocmgr", name: "Document Manager API", category: "Other", description: "API for reading SW files without SW running" },
  { code: "swapi", name: "SOLIDWORKS API", category: "Other", description: "Programming interface for automation" },
  { code: "swmanage", name: "SOLIDWORKS Manage", category: "Other", description: "Advanced PDM with project/process management" },
  { code: "swmanagepro", name: "SOLIDWORKS Manage Professional", category: "Other", description: "Full Manage suite with BOM and dashboards" },
];

export function searchFeatures(query: string): FeatureInfo[] {
  const q = query.toLowerCase();
  return SOLIDWORKS_FEATURES.filter(
    (f) =>
      f.code.toLowerCase().includes(q) ||
      f.name.toLowerCase().includes(q) ||
      f.description.toLowerCase().includes(q) ||
      f.category.toLowerCase().includes(q)
  );
}
