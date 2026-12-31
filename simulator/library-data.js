// Optional reading. Only the link targets are external. All examples, art
// and comparisons are local and use no remote data or player identifiers.
// See SOURCES.md for scope, transfer limits and the dated review.
export const scopes={
  "study": "Research paper",
  "review": "Research review",
  "guide": "Field guidance",
  "agency": "Public agency"
};
export const papers={
  standardsMN:["Minnesota Bee Lab • Frame dimensions","https://beelab.umn.edu/building-langstroth-hive-components","guide"],
  gapArk:["Arkansas Extension • Space between combs","https://www.uaex.uada.edu/farm-ranch/special-programs/beekeeping/uabeeblog/bee_space.aspx","guide"],
  gaComb:["Berry & Delaplane • Georgia field study, Table 3","https://bees.caes.uga.edu/content/dam/caes-subsite/bee-program/images/research-archives/effects_comb_age.pdf#page=4","study"],
  cellChange:["Comb age and cell measurements","https://pubmed.ncbi.nlm.nih.gov/34860846/","study"],
  buildStart:["Pratt • Starting new comb","https://pubmed.ncbi.nlm.nih.gov/9784208/","study"],
  buildPulse:["Pratt • Starting and continuing to build","https://doi.org/10.1007/s002650050589","study"],
  rotationCO:["Colorado • One approach to comb rotation","https://agsci.colostate.edu/wp-content/uploads/sites/35/2016/07/CSUBeeBookInteractive-Adobe.pdf#page=11","guide"],
  waxMass:["Harrison et al. • Heat buffering","https://pubmed.ncbi.nlm.nih.gov/42338412/","study"],
  thirst:["Ostwald et al. • Thirst and small water reserves","https://pubmed.ncbi.nlm.nih.gov/27445400/","study"],
  hotNest:["Stabentheiner et al. • Temperature control in the brood nest","https://pubmed.ncbi.nlm.nih.gov/33598719/","study"],
  waterRuns:["Le Bivic et al. • Water collection in a flight tunnel","https://www.sciencedirect.com/science/article/pii/S0003347225001988","study"],
  waterUse:["Le Bivic et al. • How the colony uses water","https://www.sciencedirect.com/science/article/pii/S0022191026000600","study"],
  bivouac:["Honey bee beards • Evening clusters","https://link.springer.com/article/10.1007/s00040-025-01046-w","study"],
  fanFlow:["Peters et al. • Airflow at the entrance","https://pmc.ncbi.nlm.nih.gov/articles/PMC6364655/","study"],
  basins:["Arkansas Extension • Water for bees","https://www.uaex.uada.edu/farm-ranch/special-programs/beekeeping/uabeeblog/posts/water_for_bees.aspx","guide"],
  moistAir:["USGS • Humidity and evaporation","https://www.usgs.gov/water-science-school/science/evapotranspiration-and-water-cycle?page=1","agency"],
  sunSite:["Texas A&M • Sun and shade","https://mytexas.ag.tamu.edu/publications/setting-up-your-apiary/","guide"],
  screenTest:["Brazilian field trial • Different types of shade","https://www.scielo.br/j/pat/a/xrLRSHknWgRKBcBnWBkD8cP/?format=pdf&lang=pt#page=1","study"],
  netGuide:["Food business handbook • Trade credit","https://dbia.wisc.edu/wp-content/uploads/2024/11/Start-Up-Handbook-Food-Beverage-Entrepreneurs.pdf#page=62","guide"],
  talk:["Minnesota Extension • Discussing a shortfall","https://extension.umn.edu/community/family-and-wellness/managing-your-money/talking-with-creditors","guide"],
  farmTerms:["Minnesota Extension • Financial ratios","https://extension.umn.edu/agriculture/farm-operations-and-systems/agricultural-business-management/farm-finance/ratios-and-measurements","guide"],
  bills:["Cornell • Accounts payable","https://www.law.cornell.edu/wex/accounts_payable","guide"],
  budgeting:["Wisconsin Extension • Cash flow budgets","https://farms.extension.wisc.edu/articles/cash-flow-budgeting/","guide"],
  deadouts:["BeeMD • Interpreting a dead colony","https://idtools.org/thebeemd/index.cfm?entityID=8379&packageID=1180","agency"],
  vacancy:["Georgia • Moths in unguarded comb","https://bees.caes.uga.edu/beekeeping-resources/honey-bee-disorders/honey-bee-disorders-non-infectious-diseases-and-pests.html","guide"],
  closure:["Massachusetts • Dead colony review","https://www.mass.gov/files/documents/2018/01/30/Managing%20Honey%20Bee%20Colony%20Dead-Outs.final_.pdf#page=1","agency"],
  contacts:["Peck and Seeley • Drift and robbing","https://pmc.ncbi.nlm.nih.gov/articles/PMC6588223/","study"],
  persists:["Unrewarded visits to a feeder","https://onlinelibrary.wiley.com/doi/10.1111/eth.12170","study"],
  multi:["U.S. colony losses and multiple pressures","https://pubmed.ncbi.nlm.nih.gov/36456591/","study"],
  sizeRisk:["Colony size and winter survival","https://pubmed.ncbi.nlm.nih.gov/30566679/","study"],
  summer:["Summer weather and winter survival","https://pubmed.ncbi.nlm.nih.gov/33452352/","study"],
  broodFood:["Mississippi State • Nurse bees and brood food","https://extension.msstate.edu/sites/default/files/publications/publications/P3594_web.pdf#page=11","guide"],
  agePollen:["Worker age and natural pollen use","https://www.sciencedirect.com/science/article/pii/002219109290117V","study"],
  nursePollen:["Worker pollen use across four colonies","https://pubmed.ncbi.nlm.nih.gov/12770157/","study"],
  larvaStim:["Young larvae and pollen collection","https://www.sciencedirect.com/science/article/pii/S000334721400387X","study"],
  freshCells:["Stored pollen of different ages","https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0175933","study"],
  onFrame:["Where foragers leave pollen","https://www.sciencedirect.com/science/article/pii/S0003347299913039","study"],
  combLayout:["How food and brood share a comb","https://www.apidologie.org/articles/apido/pdf/1987/01/Apidologie_0044-8435_1987_18_1_ART0004.pdf#page=1","study"],
  scarce:["Poor pollen supply and young larvae","https://pubmed.ncbi.nlm.nih.gov/11730301/","study"],
  springFeed:["Mattila and Otis • Three spring seasons","https://pubmed.ncbi.nlm.nih.gov/16813288/","study"],
  subTrace:["Tracing a substitute through the hive","https://pubmed.ncbi.nlm.nih.gov/34041543/","study"],
  subAge:["Which adults used the substitute?","https://pubmed.ncbi.nlm.nih.gov/42287167/","study"],
  longRun:["Supplementation in Canadian apiaries","https://pubmed.ncbi.nlm.nih.gov/38489327/","study"],
  subReview:["Review • Limits of pollen substitutes","https://www.frontiersin.org/journals/sustainable-food-systems/articles/10.3389/fsufs.2021.772897/full","review"],
  beetleFood:["Mississippi State • Beetles and leftover food","https://www.extension.msstate.edu/publications/small-hive-beetle","guide"],
  hindAtlas:["USDA • Hind leg and pollen press","https://www.ars.usda.gov/ARSUserFiles/20220500/AtlasoftheHoneybee.pdf#page=128","agency"],
  corbicula:["Pollen baskets in worker bees","https://pmc.ncbi.nlm.nih.gov/articles/PMC3917345/","study"],
  peel:["A filmed pellet removal study","https://hu.gatech.edu/wp-content/uploads/2021/09/Hu21-pollen.pdf","study"],
  unload:["Hive video • See films S12 and S13","https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0247323","study"],
  pollenColor:["Plant identity and load color","https://pmc.ncbi.nlm.nih.gov/articles/PMC10083439/","study"],
  pollenNeed:["Foragers, stores and open brood","https://pubmed.ncbi.nlm.nih.gov/10640370/","study"],
  resin:["Foragers also transport resin","https://pmc.ncbi.nlm.nih.gov/articles/PMC6364881/","study"],
  arrivals:["Incoming workers and weather in Ireland","https://pmc.ncbi.nlm.nih.gov/articles/PMC10038957/","study"],
  protein:["Florida • How pollen supports a colony","https://ask.ifas.ufl.edu/publication/in868","guide"],
  antennal:["Antenna response to alarm odors","https://experts.illinois.edu/en/publications/alarm-pheromone-perception-in-honey-bees-is-decreased-by-smoke-hy/","study"],
  groups:["Smoke and a group response","https://www.nature.com/articles/s41598-019-51223-8","study"],
  anatomy:["Worker sting anatomy","https://pmc.ncbi.nlm.nih.gov/articles/PMC10359947/","study"],
  ppe:["Texas A&M • Protective clothing","https://extensionentomology.tamu.edu/wp-content/uploads/2021/01/Beekeeping-Equipment-Protective-Clothing-ENTO-097.pdf","guide"],
  working:["Mississippi State • Gloves and hive work","https://extension.msstate.edu/publications/beginning-beekeeping-mississippi","guide"],
  workRisk:["NIOSH • Sting hazards","https://www.cdc.gov/niosh/outdoor-workers/about/insects-and-scorpions.html","agency"],
  beeCosts:["Minnesota Bee Lab • Starting costs","https://beelab.umn.edu/startup-costs","guide"],
  ncCosts:["North Carolina State • Equipment and prices","https://content.ces.ncsu.edu/how-to-become-a-beekeeper-in-north-carolina","guide"],
  surveyStudy:["COLOSS • Reference figures by frame type","https://www.tandfonline.com/doi/full/10.3896/IBRA.1.52.1.03","study"],
  visualTraining:["Agroscope • Worker estimation practice","https://www.agroscope.admin.ch/en/liebefeld-training","agency"],
  pollinationFrames:["Oregon State • Frame sizes in pollination","https://extension.oregonstate.edu/catalog/pnw-623-evaluating-honey-bee-colonies-pollination","guide"],
  colEval:["ColEval • Comparing observers","https://www.mdpi.com/2075-4450/11/1/41","study"],
  beeAudit:["Auditing colony strength","https://academic.oup.com/jee/article/117/2/410/7619159","study"],
  canyon:["Two morning flight patterns","https://pmc.ncbi.nlm.nih.gov/articles/PMC6316558/","study"],
  beeLandscape:["Rain, handling and missing data","https://link.springer.com/article/10.1007/s13592-023-01012-0","study"],
  senseReview:["Meikle and Holst • Continuous hive monitoring","https://link.springer.com/article/10.1007/s13592-014-0298-x","review"],
  probeStudy:["Top bars and colony strength","https://pmc.ncbi.nlm.nih.gov/articles/PMC9175291/","study"],
  gridTemp:["A temperature array in a brood box","https://www.mdpi.com/2673-4591/31/1/57","study"],
  humidStudy:["Hive humidity in Western Europe","https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0200048","study"],
  rhBasics:["NWS • Temperature and relative humidity","https://www.weather.gov/lmk/humidity","agency"],
  loadStudy:["An electronic hive scale over time","https://www.mdpi.com/1424-8220/21/18/6032","study"],
  artifacts:["NIST • Calibration checks","https://www.itl.nist.gov/div898/handbook/mpc/section3/mpc35.htm","agency"],
  linearity:["NIST • Checking several loads","https://itl.nist.gov/div898/handbook/mpc/section4/mpc452.htm","agency"],
  growthMass:["Worker development and weight","https://www.sciencedirect.com/science/article/pii/S1226861514001423","study"],
  broodStages:["Identifying immature worker stages","https://www.apidologie.org/articles/apido/pdf/1993/04/Apidologie_0044-8435_1993_24_4_ART0010.pdf#page=3","study"],
  droneSizes:["Adult drone weight groups","https://pubmed.ncbi.nlm.nih.gov/36555051/","study"],
  wxPoP:["NWS • Chance at one point","https://www.weather.gov/lmk/pops","agency"],
  wxLiberal:["NOAA • Liberal monthly normals","https://www.ncei.noaa.gov/access/services/data/v1?dataTypes=MLY-TMAX-NORMAL%2CMLY-TMIN-NORMAL%2CMLY-TAVG-NORMAL%2CMLY-PRCP-NORMAL%2CMLY-SNOW-NORMAL&dataset=normals-monthly-1991-2020&format=pdf&stations=USC00144695","agency"],
  wxWichita:["NOAA • Wichita monthly normals","https://www.ncei.noaa.gov/access/services/data/v1?dataTypes=MLY-TMAX-NORMAL%2CMLY-TMIN-NORMAL%2CMLY-TAVG-NORMAL%2CMLY-PRCP-NORMAL%2CMLY-SNOW-NORMAL&dataset=normals-monthly-1991-2020&format=pdf&stations=USW00003928","agency"],
  wxNormal:["NOAA • How normals are calculated","https://www.ncei.noaa.gov/products/land-based-station/us-climate-normals","agency"],
  wxWindKS:["NWS • Southwest Kansas wind data","https://www.weather.gov/ddc/climatenormals","agency"],
  wxWindICT:["NWS • Wichita annual data","https://www.weather.gov/ict/yearly","agency"],
  wxSolar:["NOAA • Daylight geometry","https://gml.noaa.gov/grad/solcalc/solareqns.PDF","agency"],
  wxSnow:["NWS • Water and snowfall depth","https://www.weather.gov/arx/why_snowratios","agency"],
  wxLayers:["NWS • Mixed precipitation","https://www.weather.gov/arx/why_wintrymix","agency"],
  wxOrchard:["Karbassioon et al. • Seven apple orchards","https://pubmed.ncbi.nlm.nih.gov/36790571/","study"],
  wxLight:["Clarke and Robert • Departures at two hives","https://research-information.bris.ac.uk/ws/portalfiles/portal/150994734/s13592_018_0565_3.pdf","study"],
  wxAir:["Wind and visits to artificial flowers","https://www.sciencedirect.com/science/article/pii/S0003347220300026","study"],
  wxMaine:["Maine Extension • A flight index","https://extension.umaine.edu/ipm/background-honeybee-flight-activity-index/","guide"],
  wxChance:["ECMWF • Multiple possible forecasts","https://www.ecmwf.int/en/research/modelling-and-prediction/quantifying-forecast-uncertainty","guide"],
  wxBrier:["Hudson • Checking a forecast","https://www.ecmwf.int/sites/default/files/elibrary/2017/17626-ensemble-verification-metrics.pdf#page=21","guide"],
  ksJump:["K-State • Kansas spiders","https://bookstore.ksre.ksu.edu/pubs/household-pests-of-kansas_MF3291.pdf#page=97","guide"],
  moJump:["Missouri • Bold jumper","https://mdc.mo.gov/discover-nature/field-guide/bold-jumper","agency"],
  boldFangs:["Penn State • Color patterns","https://extension.psu.edu/bold-jumper-spider","guide"],
  silkHome:["UF/IFAS • A silk retreat","https://ask.ifas.ufl.edu/publication/in309","guide"],
  salticidForm:["Tree of Life • External anatomy","https://tolweb.org/accessory/Jumping_Spider_External_Anatomy?acc_id=1952","guide"],
  spiderPalps:["Australian Museum • Palps and legs","https://australian.museum/learn/species-identification/ask-an-expert/what-is-a-spiders/","guide"],
  gaze:["Jakob et al. • Tracking a target","https://pubmed.ncbi.nlm.nih.gov/30253146/","study"],
  spiderWalk:["Barth • Walking and sensing","https://link.springer.com/article/10.1007/s00359-020-01449-z","review"],
  leapFeet:["Goetzke and Federle • Takeoff in two species","https://link.springer.com/article/10.1007/s00359-021-01466-6","study"],
  regalLeap:["Exploratory jumps of one regal jumper","https://www.nature.com/articles/s41598-018-25227-9","study"],
  silkBrake:["Chen et al. • Silk during a jump","https://pubmed.ncbi.nlm.nih.gov/23925983/","study"],
  ifasCount:["UF/IFAS • Measuring Varroa","https://ask.ifas.ufl.edu/publication/IN1257","guide"],
  lee:["Lee et al. • Varroa sampling plans","https://pubmed.ncbi.nlm.nih.gov/20857710/","study"],
  psMite:["Penn State • Integrated mite management","https://extension.psu.edu/methods-to-control-varroa-mites-an-integrated-pest-management-approach","guide"],
  epa:["U.S. EPA • Varroa control and labels","https://www.epa.gov/pollinator-protection/advisory-applicability-fifra-and-ffdca-substances-used-control-varroa-mites","agency"],
  mdLife:["MAAREC • Colony organization and life stages","https://canr.udel.edu/maarec/honey-bee-biology/the-colony-and-its-organization/","guide"],
  broodTrial:["Queen exchange and brood patterns","https://pmc.ncbi.nlm.nih.gov/articles/PMC6359415/","study"],
  queenCheck:["Utah State • Signs of queen health","https://extension.usu.edu/answers/articles/how-can-i-tell-if-my-queen-is-healthy","guide"],
  beeMD:["The BeeMD • Supersedure","https://idtools.org/thebeemd/index.cfm?entityID=8505&packageID=1180","guide"],
  tarpy:["Tarpy • Why colonies replace queens","https://pubmed.ncbi.nlm.nih.gov/39244089/","review"],
  guideCells:["Field guide • Queen cells","https://pollinators.msu.edu/resources/resources/Field_guide_to_honeybees_and_their_maladies.pdf#page=14","guide"],
  genes:["Penn State • Honey bee genetics","https://extension.psu.edu/honey-bee-genetics-basics","guide"],
  psQueen:["Penn State • Queen development","https://extension.psu.edu/an-introduction-to-queen-honey-bee-development","guide"],
  nuc:["UF/IFAS • Queen rearing and mating","https://ask.ifas.ufl.edu/publication/IN869","guide"],
  flights:["Tracking queen flights with RFID","https://pubmed.ncbi.nlm.nih.gov/26462822/","study"],
  ksSwarm:["K-State • Swarms in Kansas","https://entomology.k-state.edu/extension/pollinators-beneficials/honey-bee-swarm.html","guide"],
  value:["How scouts communicate site value","https://pubmed.ncbi.nlm.nih.gov/19011208/","study"],
  stop:["Stop signals in nest selection","https://pubmed.ncbi.nlm.nih.gov/22157081/","study"],
  quorum:["Quorum sensing during nest selection","https://doi.org/10.1007/s00265-004-0814-5","study"],
  rob:["UF/IFAS • Robbing behavior","https://ask.ifas.ufl.edu/publication/IN1064/pdf#page=2","guide"],
  orient:["Capaldi et al. • Orientation flights","https://pubmed.ncbi.nlm.nih.gov/10676960/","study"],
  ariz:["University of Arizona • Inside the colony","https://extension.arizona.edu/sites/extension.arizona.edu/files/pubs/az2018-2022.pdf#page=3","guide"],
  msBook:["Mississippi State • Colony care","https://extension.msstate.edu/sites/default/files/publications/publications/P4053_web.pdf","guide"],
  drought:["Meta-analysis • Drought and flowers","https://pubmed.ncbi.nlm.nih.gov/33774883/","review"],
  weather:["Weather and honey production","https://pubmed.ncbi.nlm.nih.gov/39643781/","review"],
  travel:["Season and pollen foraging distance","https://pubmed.ncbi.nlm.nih.gov/27755712/","study"],
  kansas:["USDA • Pollinator habitat in Kansas","https://efotg.sc.egov.usda.gov/references/public/KS/tn_bio_KS37.pdf","agency"],
  heat:["Michigan State • Bees in hot weather","https://www.canr.msu.edu/news/tips-for-honey-bees-and-beekeepers-in-hot-weather","guide"],
  winterStudy:["Varroa and winter worker survival","https://pubmed.ncbi.nlm.nih.gov/22558421/","study"],
  nurse:["Nurse physiology in summer and autumn","https://pubmed.ncbi.nlm.nih.gov/38516936/","study"],
  psYear:["Penn State • Seasonal management","https://pollinators.psu.edu/assets/uploads/documents/Honey-Bee-Management-Throughout-the-Seasons.pdf#page=4","guide"],
  illinois:["Illinois Extension • Winter preparation","https://extension.illinois.edu/blogs/know-how-know-more/2021-11-11-prepare-your-bees-winter","guide"],
  msAir:["Michigan State • Upper winter entrances","https://ask.extension.org/kb/faq.php?id=800498","guide"],
  cover:["Illinois trial • Covers and winter food use","https://pubmed.ncbi.nlm.nih.gov/35377916/","study"],
  cornell:["Cornell • Overwintering","https://cals.cornell.edu/pollinator-network/beekeeping/overwintering","guide"],
  pocket:["Arkansas • Starvation near stores","https://www.uaex.uada.edu/publications/pdf/MP547P.pdf#page=54","guide"],
  ncsu:["NC State • Beetle damage","https://content.ces.ncsu.edu/the-small-hive-beetle-a-pest-of-honey-bee-colonies","guide"],
  usuBeetle:["Utah State • Comparing larvae","https://extension.usu.edu/planthealth/research/small-hive-beetle","guide"],
  gaBeetle:["University of Georgia • Small hive beetle","https://bees.caes.uga.edu/beekeeping-resources/honey-bee-disorders/honey-bee-disorders-small-hive-beetle.html","guide"],
  minor:["Mississippi State • Other hive pests","https://extension.msstate.edu/sites/default/files/publications/publications/P3195_web.pdf","guide"],
  wsuJump:["Washington State • Jumping spiders","https://entomology.wsu.edu/outreach/bug-info/jumping-spider/","guide"],
  msJump:["Michigan State • Spider identification","https://www.canr.msu.edu/ipm/uploads/files/Natural_Enemies_PDFs/JumpingSpider.pdf","guide"],
  taylor:["Cook et al. • Mimicry and a prey observation","https://pmc.ncbi.nlm.nih.gov/articles/PMC8220260/","study"],
  oku:["Okuyama • Diets of two jumping spiders","https://www.jstage.jst.go.jp/article/aez/42/4/42_4_663/_article","study"],
  apiaryUS:["Utah State • Disturbance in the apiary","https://extension.usu.edu/beekeeping/research/thriving-hives-the-apiary-beekeeping-essentials","guide"],
  stingStudy:["Smoke and the sting reflex","https://pubmed.ncbi.nlm.nih.gov/30060211/","study"],
  defense:["UC Davis • Colony defensiveness","https://cambp.ucdavis.edu/knowledge-base/safety/defensiveness","guide"],
  coldVisit:["Utah State • Planning an inspection","https://extension.usu.edu/answers/articles/how-often-should-i-inspect-my-beehive","guide"],
  dainat:["Dainat et al. • Estimating colony strength","https://link.springer.com/article/10.1007/s13592-019-00728-2","study"],
  scaleStudy:["Hive weight and forager departures","https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0197589","study"],
  camera:["Combining scales and entrance cameras","https://pmc.ncbi.nlm.nih.gov/articles/PMC9269415/","study"],
  msSpace:["Mississippi State • Bee space and frames","https://extension.msstate.edu/sites/default/files/publications/P3594_web.pdf#page=4","guide"],
  boxes:["Texas A&M • Hive boxes","https://extensionentomology.tamu.edu/wp-content/uploads/2021/01/Beekeeping-Equipment-Hive-Boxes-ENTO-100.pdf","guide"],
  arkBoxes:["Arkansas • Woodenware guide","https://www.uaex.uada.edu/farm-ranch/special-programs/beekeeping/uabeeblog/woodenware-guide.aspx","guide"],
  nassHoney25:["USDA NASS • Honey, 2025 crop","https://www.nass.usda.gov/Publications/Todays_Reports/reports/hony0326.pdf","agency"],
  okHarvest:["Oklahoma State • Harvest and costs","https://extension.okstate.edu/fact-sheets/beekeeping-honey-harvest-methods-costs-and-breakeven-calculations","guide"],
  feedGuide:["Honey Bee Health Coalition • Feeding and honey","https://entnemdept.ufl.edu/media/entnemdeptifasufledu/honeybee/pdfs/HBHC-Honey-Bee-Nutrition-Supplemental-Feeding-Guide-002.pdf#page=15","guide"],
  fda:["U.S. FDA • Labeling honey products","https://www.fda.gov/files/food/published/PDF---Guidance-for-Industry--Proper-Labeling-of-Honey-and-Honey-Products.pdf#page=5","agency"],
  ksMarket:["Kansas • Food sales at markets","https://www.agriculture.ks.gov/divisions-programs/food-safety-and-lodging/farmers-markets-similar-locations","agency"],
  booth:["University of Maryland • Market costs","https://www.extension.umd.edu/resource/booth-farmers-market-profit-or-loss","guide"],
  breakEven:["Missouri Extension • Break-even units","https://extension.missouri.edu/publications/g648","guide"],
  cashFlow:["Minnesota Extension • Cash flows","https://extension.umn.edu/agriculture/farm-operations-and-systems/agricultural-business-management/farm-finance/statement-of-cash-flows","guide"],
  farmRatios:["Iowa State • Farm finance terms","https://www.extension.iastate.edu/AgDm/wholefarm/html/c1-05.html","guide"],
  copyright:["U.S. Copyright Office • Names and art","https://www.copyright.gov/help/faq/faq-protect.html","agency"],
  usMark:["USPTO • Trademark process","https://www.uspto.gov/trademarks/basics/trademark-process","agency"],
  publication:["USPTO • Publication and opposition","https://www.uspto.gov/trademarks/basics/approval-publication","agency"],
  scam:["USPTO • Recognizing scams","https://www.uspto.gov/trademarks/protect/recognizing-common-scams","agency"],
  autumnField:["Autumn pollen and brood timing","https://resjournals.onlinelibrary.wiley.com/doi/abs/10.1111/j.1365-2311.2007.00904.x","study"],
  development:["Varroa during worker development","https://academic.oup.com/jee/article-abstract/97/3/741/2218003","study"],
  onset:["Temperature and light in 24 winter colonies","https://pubmed.ncbi.nlm.nih.gov/29844964/","study"],
  perBee:["Colony size and winter food use in England","https://onlinelibrary.wiley.com/doi/abs/10.1111/j.1570-7458.1968.tb02048.x","study"],
  north:["UF/IFAS • Upward movement and excluders","https://ask.ifas.ufl.edu/publication/IN1006","guide"],
  coldFood:["Oregon State • Liquid food in cold weather","https://extension.oregonstate.edu/ask-extension/featured/temps-are-dropping-should-i-change-diet-my-bees","guide"],
  sugar:["Minnesota Bee Lab • Food within reach","https://beelab.umn.edu/feeding-sugar-winter","guide"],
  guardStudy:["Couvillon et al. • Rapid changes in guarding","https://www.sciencedirect.com/science/article/pii/S0003347208003503","study"],
  raidStudy:["Grume et al. • Defense and foraging during raids","https://www.sciencedirect.com/science/article/pii/S0003347220303808","study"],
  robSigns:["The BeeMD • Signs at entrances and seams","https://idtools.org/tools/1077/index.cfm?entityID=8494&packageID=1180","guide"],
  robContact:["Peck and Seeley • Mites and robbing","https://pubmed.ncbi.nlm.nih.gov/31226130/","study"],
  robVisitors:["Visitors and changes in mite burden","https://pubmed.ncbi.nlm.nih.gov/33782493/","study"],
  tray:["Mississippi State • Feeders and drowning","https://extension.msstate.edu/sites/default/files/publications/P3594_web.pdf#page=12","guide"],
  honestCrop:["Extension • Syrup in harvest supers","https://ask.extension.org/kb/faq.php?id=938971","guide"],
  wManual:["WOAH • Interference on mite trays","https://www.woah.org/fileadmin/Home/eng/Health_standards/tahm/3.02.07_VARROOSIS.pdf#page=7","agency"],
  fieldTray:["Pietropaoli et al. • Two field tests","https://www.mdpi.com/2076-3417/11/10/4458","study"],
  emergence:["Lobb and Martin • Emergence and mite fall","https://www.apidologie.org/articles/apido/pdf/1997/05/Apidologie_0044-8435_1997_28_6_ART0004.pdf#page=1","study"],
  phases:["UF/IFAS • Varroa life cycle","https://ask.ifas.ufl.edu/publication/in855","guide"],
  labelCheck:["U.S. EPA • Approval and resistance","https://www.epa.gov/pollinator-protection/epa-registered-pesticide-products-approved-use-against-varroa-mites-bee-hives","agency"],
  counting:["NIST • The Poisson count model","https://www.itl.nist.gov/div898/handbook/eda/section3/eda366j.htm","agency"]
};
export const topics={
  "mites": {
    "tags": "varroa parasite adult nurse sampling mite cap count test treatment varroa parásito nodriza muestreo ácaros opérculo tratamiento natural fall sticky board drawer insert sheet debris emergence ant counting population bandeja caída lámina recuento cajón residuos emergencia hormigas",
    "refs": [
      "ifasCount",
      "lee",
      "wManual",
      "fieldTray",
      "emergence",
      "phases",
      "psMite",
      "epa",
      "labelCheck",
      "robContact",
      "robVisitors",
      "counting"
    ],
    "adjacent": [
      "winter",
      "pests",
      "sensor"
    ],
    "signal": "A reddish oval rides on a worker. You found a mite. How many others did you miss?",
    "read": "Varroa mites feed on bees. Adult females enter brood cells before capping and reproduce under the cap. An adult-bee sample describes mites found on the sampled adults. It misses mites in sealed brood.",
    "limit": "A zero count can occur even when mites are present. The age mix of workers, the amount of brood and the timing of sampling all matter. A count of mites per 100 adults is different from a percentage of bees carrying mites.",
    "compare": "Record an adult sample and its date. Compare brood, management and visits from neighboring colonies. A collection tray measures fallen mites per day. Emerging brood can change the fall. Ants can remove mites and debris can hide them. Neither a change in the count nor a fight identifies the source.",
    "model": "The game draws a count on 300 adults. The bench uses a Poisson example to explore chance. Field samples can vary in additional ways. Game costs, collection periods and the 16-day decision window are fictional. No treatment or dose is recommended.",
    "choices": [
      [
        "No count yet",
        "You spot a mite during a frame inspection. Most of the other workers look clean.",
        "The inspection establishes presence. You have no denominator and the workers in view are a small part of the colony."
      ],
      [
        "A dated sample",
        "Your record gives six mites among 300 adults. The colony also has capped brood.",
        "Six divided by 300, multiplied by 100, gives two mites per 100 adults in the sample. Multiplying that result by an estimated colony size would hide important uncertainty."
      ]
    ]
  },
  "brood": {
    "tags": "eggs larvae pupae development worker age caste patchy empty scattered abnormal huevos larvas pupas desarrollo obrera edad casta irregular vacía salteada",
    "refs": [
      "mdLife",
      "broodTrial",
      "queenCheck"
    ],
    "adjacent": [
      "queen",
      "gap",
      "mites"
    ],
    "signal": "Several cells have opened up in a patch of brood that looked solid on the last visit.",
    "read": "Workers emerge roughly three weeks after the egg is laid. When neighbors are close in age, many can leave cells in the same short period. Workers also clear some compromised brood. A snapshot combines laying, development and removal.",
    "limit": "In a study that exchanged queens, brood patterns from queens in patchy colonies improved in a new colony. A gap can reflect food limits, pests, illness or recent emergence as well as a queen problem.",
    "compare": "Compare the same part of the brood nest across visits. Look for eggs, open larvae, sealed brood and the changing extent of gaps. Check whether food and pest records changed too.",
    "model": "The game draws representative cells from daily cohorts. A drawing cannot tell the age of an unseen pupa. Individual cell histories are not tracked.",
    "choices": [
      [
        "New gaps",
        "There were eggs and curled larvae around a patch that is now opening up. You see light-colored young workers nearby.",
        "An emerging cohort fits this sequence. The next observation should show whether another round of young brood occupies the space."
      ],
      [
        "Gaps persist",
        "A later central check still shows scattered caps, few larvae and declining food stores.",
        "A repeated change is stronger evidence of trouble. Look at nutrition and health alongside the queen record. In the game, a brood review takes priority over moving equipment."
      ]
    ]
  },
  "queen": {
    "tags": "supersedure mother daughter queen cells genetics workers replacement egg cup emergency reemplazo silencioso madre hija reina genética obreras celda real cúpula emergencia",
    "refs": [
      "beeMD",
      "tarpy",
      "guideCells",
      "genes"
    ],
    "adjacent": [
      "brood",
      "gap",
      "swarm"
    ],
    "signal": "You find fresh eggs beside a long cell pointing down. Can the queen still be there?",
    "read": "In supersedure the colony raises a daughter to replace its queen without dividing. Mother and daughter may overlap. A handover can leave a gap in laying or pass almost unnoticed.",
    "limit": "Location offers a clue. Cells among brood can also follow a sudden queen loss. Two sightings on different faces could be one queen moving. The reasons a colony starts a replacement are still being studied.",
    "compare": "Open Queen notebook. Compare empty cups and occupied cells, then look back at the dates of laying and the amount of available comb. A purchased queen interrupts a succession in progress.",
    "model": "One candidate stands for a more complicated process. The game can show two queens during a handover but tracks one laying adult at a time. Her workers emerge gradually and can have different fathers.",
    "choices": [
      [
        "Empty cup",
        "A short wax cup has a wide empty opening. Other cells nearby contain normal brood.",
        "An unused cup can remain empty. This visit alone gives little reason to predict a swarm or spend money on a queen."
      ],
      [
        "Growing cell",
        "On a later visit you find a lengthening occupied cell among brood, and the previous laying pattern has changed.",
        "Quiet replacement is possible. Check the history for a sudden loss, crowding or a recent departure before choosing an explanation."
      ]
    ]
  },
  "gap": {
    "tags": "unmated mating flight requeening drones wind queenless replacement transfer brood break apareamiento vuelo zánganos viento huérfana reina transferencia pausa de cría",
    "refs": [
      "psQueen",
      "nuc",
      "flights",
      "queenCheck"
    ],
    "adjacent": [
      "brood",
      "queen",
      "dearth"
    ],
    "signal": "A split has capped brood but no new eggs. Does its young queen need more time?",
    "read": "From a newly laid egg to an emerging queen takes roughly 16 days. A colony can begin with younger brood already partway through that schedule. The new adult still has to mature, fly, mate and begin laying.",
    "limit": "Published timing varies. Penn State describes five to eight days before mating flights. A Florida guide describes ten to fourteen. Flight records show activity can change with weather. Seeing a queen return cannot establish fertilization.",
    "compare": "Use the date of the split and the brood calendar to frame the question. Set a flexible review and compare a later patch of larvae with the earlier eggs. Take account of any brood brought in from elsewhere.",
    "model": "The model starts checking flight opportunities six days after emergence. Its nine-day window and settling delay are tuning choices. A poor outcome is possible in good weather.",
    "choices": [
      [
        "Young queen",
        "A queen emerged in the simulation but the next few days were windy. You have no fresh egg evidence.",
        "Mating may still be pending. Weather is one possible cause of the delay. Check the forecast and later observations before interrupting a replacement."
      ],
      [
        "Borrowed frame",
        "Eggs are visible the day after another colony supplied a brood frame. No other recent eggs were recorded.",
        "Those eggs could predate the transfer. Evidence of a new cycle after they hatch tells you more about local laying."
      ]
    ]
  },
  "swarm": {
    "tags": "swarming cluster bivouac waggle dance scouts choice edge cavity quorum departure enjambrazón grupo racimo danza exploradoras cavidad decisión quórum salida",
    "refs": [
      "ksSwarm",
      "value",
      "stop",
      "quorum"
    ],
    "adjacent": [
      "queen",
      "robbing",
      "space"
    ],
    "signal": "A cluster stays put while a few workers come and go. What are the travelers doing?",
    "read": "During a nest search, scouts visit cavities and recruit other bees. Stronger recruitment can build interest in a site. Scouts can also inhibit recruitment for competing sites. A buildup at a candidate site helps the group prepare to move.",
    "limit": "Activity around the cluster cannot reveal a final address or the exact departure time. A temporary stop can end before anyone sees where the bees went.",
    "compare": "Choose Follow scouts. Compare the leading route on two days. Check the original hive separately. Catching a swarm does not supply its old colony with a successor.",
    "model": "Three illustrated routes and a longer decision window make the search playable. The bars represent interest. Each scout belongs to the group already. Out-of-reach sightings are observation only.",
    "choices": [
      [
        "Several routes",
        "The trellis cluster sends traffic to several openings. No destination holds a steady lead.",
        "The search can continue. A change of route may reflect new information or competition between sites."
      ],
      [
        "One route grows",
        "On a clear day, more flights go to the cottonwood and the activity there stays high.",
        "That pattern fits a decision taking shape. The group can leave soon or change direction. The bars cannot guarantee a catch."
      ]
    ]
  },
  "robbing": {
    "tags": "robbing orientation flights fighting entrance guards feeding syrup spill attack pillaje orientación vuelos pelea piquera guardianas alimento jarabe derrame ataque feeder drowning recruitment screen neighbors nectar dearth ahogamiento alimentador malla vecinos escasez",
    "refs": [
      "rob",
      "orient",
      "ariz",
      "msBook",
      "guardStudy",
      "raidStudy",
      "robSigns",
      "tray",
      "robContact",
      "robVisitors"
    ],
    "adjacent": [
      "water",
      "dearth",
      "mites"
    ],
    "signal": "A cloud of bees appears at the entrance. Is this a new group learning the yard or a colony under pressure?",
    "read": "Young workers can loop near the entrance as they learn the area. Pollen carriers often return directly. Robbers look for stored food, sometimes at more than one seam. Successful visitors can bring others. Guards can change the way they check arrivals, even challenging nestmates.",
    "limit": "Fighting, repeated probing and wax flakes during a dearth make robbing plausible. Heavy traffic alone does not. One study tracked mite surges as colonies were robbed. Another linked mite population growth to outside visitors without singling out that route. A fight cannot identify a mite source.",
    "compare": "Record an entrance check before changing anything. Compare another date and a nearby stand. Check spills, feeder design and guard traffic. A feeder guard can limit drowning in liquid. A robbing screen changes access to the entrance. They serve different purposes.",
    "model": "The game uses day steps. Recruitment and defense can change much faster in real colonies. A neighboring stand can pay a cost in workers or pick up mite pressure during a contact. The flight paths are examples. They cannot reveal where a bee lives.",
    "choices": [
      [
        "Short loops",
        "Bees circle the landing board in short arcs. They keep returning toward the opening. There is no visible fighting.",
        "Orientation flights are plausible. Keep the observation alongside later traffic. A busy doorway alone gives little reason to open the hive."
      ],
      [
        "Probing and fighting",
        "Workers struggle at the opening and others probe the box seams. A nearby feeder has leaked during a dearth.",
        "Robbing is plausible. In the game compare cleanup and protection with leaving an exposed source. Follow worker losses and food over several days."
      ]
    ]
  },
  "pollen": {
    "tags": "entrance legs tibia hind basket corbicula pollen pellet pack brush rake press unloading color forage flight food brood pollen resin puerta pata tibia corbícula carga polen cepillo prensa descarga color alimento vuelo cría propóleo resina",
    "refs": [
      "hindAtlas",
      "corbicula",
      "peel",
      "unload",
      "pollenColor",
      "pollenNeed",
      "resin",
      "arrivals",
      "protein"
    ],
    "adjacent": [
      "brood",
      "dearth",
      "water"
    ],
    "signal": "Two workers arrive with yellow lumps. One disappears behind a guard. Several show no obvious load. What did the colony gain?",
    "read": "A worker sweeps pollen into brushes on her hind feet. A rake on the opposite leg transfers it to a press. The joint packs pollen onto the shallow outer basket. Back at the comb, a middle leg peels the pellet off. Workers then push pollen deeper into the cell.",
    "limit": "A yellow load is consistent with pollen. Different plants can give similar colors. A basket can also carry resin. Nectar and water travel inside the bee. A short watch cannot establish a flower species, queen status or food reserves.",
    "compare": "Count the approaches with a clear view of the legs. Keep blocked views separate. Compare another flight day, the local bloom and dated frame observations. Young brood and stored pollen both influence how much pollen a colony seeks.",
    "model": "The leg shapes and sequence follow published observations. The opened cell, simultaneous strokes and timing simplify the motion. The game chooses a small group of arrivals using local flight, bloom and colony demand. The pictures carry no extra food.",
    "choices": [
      [
        "At the door",
        "Four workers approach. Two have gold loads, one is obscured and one has no obvious load.",
        "You could judge three approaches and saw two loaded workers. The fourth gave no clear view. The color does not identify the flower."
      ],
      [
        "Inside the cell",
        "A worker braces at the rim. A pellet has left one leg. Another worker can pack the load into the cell.",
        "The outside basket, inside brush and pollen press have different jobs. A pellet arriving at the entrance has yet to become stored food for the colony."
      ]
    ]
  },
  "nutrition": {
    "title": "Can a heavy hive run short of pollen?",
    "tags": "pollen brood nurse protein substitute shortage patty food honey larvae older workers weather dearth nutrition protein band polen pan de abeja cría nodriza proteína sustituto escasez torta alimento miel larvas obreras clima nutrición franja",
    "refs": [
      "broodFood",
      "agePollen",
      "nursePollen",
      "larvaStim",
      "freshCells",
      "onFrame",
      "combLayout",
      "scarce",
      "springFeed",
      "subTrace",
      "subAge",
      "longRun",
      "subReview",
      "beetleFood"
    ],
    "adjacent": [
      "pollen",
      "brood",
      "dearth"
    ],
    "signal": "Two stands feel equally heavy. On a middle frame in the first hive, you see larvae surrounded by honey. In the other, a band of colored pollen separates them. Do the nurses have the same supplies?",
    "read": "Honey supplies energy. Workers use pollen for protein, fats and other nutrients that help them produce food for the brood. Foragers often unload near open brood. Young larvae can stimulate collection. Eggs and capped brood have different needs.",
    "limit": "A single frame can miss a band of pollen. The color cannot tell you its nutritional value. A shrinking patch can also reflect weather, a brood break, a queen problem or disease. Check several clues before attributing a cause.",
    "compare": "Compare the same position across visits, another deep frame, the bloom and returning workers. In a tracing study, adults ate the substitute. Researchers found little support for direct feeding of that material to larvae or storage as bee bread. Results differ with setting and season.",
    "model": "The frame grid takes 144 points from the illustrated comb. The game charges food to open larvae and adult cohorts, gives a shrinking reserve time to recover and models losses during persistent shortages. The index, response to a portion and crop hold are game rules.",
    "choices": [
      [
        "A thin band",
        "One visit shows a narrow strip of pollen around larvae. The next sample shows honey and open brood, with no pollen at the marked points.",
        "Compare another frame and the weather. Brood can draw on stores during a run of poor flying days. Missing one color in a sample does not establish a colony-wide shortage."
      ],
      [
        "An empty wrapper",
        "A purchased portion disappears during a good pollen flow. The colony next door had no portion and both still have expanding brood.",
        "Consumption shows that workers used the food. It does not identify which workers ate it or show that it improved their brood. Compare the starting stores and the course of the bloom."
      ]
    ]
  },
  "dearth": {
    "tags": "dearth flowers nectar pollen drought rain wind clover bloom bees field map escasez flores néctar polen sequía lluvia viento trébol floración mapa",
    "refs": [
      "drought",
      "weather",
      "travel",
      "kansas"
    ],
    "adjacent": [
      "robbing",
      "water",
      "stores"
    ],
    "signal": "The meadow is still in bloom but incoming nectar has slowed. Did the flowers change, or did flight conditions change?",
    "read": "A flower can offer nectar, pollen or both. Water stress can reduce nectar volume even when blooms remain. Rain and wind can also restrict the trips bees make to otherwise productive plants.",
    "limit": "Plant species respond differently. A visible load of pollen tells you little about nectar intake. A few bad flight days do not establish that the whole district is in dearth.",
    "compare": "On the Forage map compare nectar and pollen separately. Look at soil moisture, distance and recent weather. Check whether the yard recovers on the next clear day.",
    "model": "The county is fictional. Kansas plants and seasons inform the sequence. Bloom windows, soil scores, irrigation gains, distance penalties and the return from a plot are game estimates.",
    "choices": [
      [
        "Storm interruption",
        "Rain keeps most workers inside. Flowers opened before the storm and the soil still holds moisture.",
        "Flight can recover when the weather clears. Compare the next few days with the same patch. Existing stores cover the gap in the meantime."
      ],
      [
        "Dry stand",
        "It is sunny for several days. A flower patch still shows color but offers less nectar, and workers search farther afield.",
        "A resource shortage fits these clues. Later bloom and adequate water may help over time. Starting a new garden today cannot provide instant forage."
      ]
    ]
  },
  "grain": {
    "title": "Would you replace this dark comb?",
    "tags": "dark light comb frame replace rotate damaged end bar wax dimensions depth fit foundation brood survival experiment color queen stores panal oscuro renovar cuadro marco madera medidas espacio cera",
    "refs": [
      "gaComb",
      "cellChange",
      "rotationCO",
      "buildStart",
      "buildPulse",
      "standardsMN",
      "msSpace",
      "gapArk",
      "ncCosts"
    ],
    "adjacent": [
      "brood",
      "space",
      "nutrition"
    ],
    "signal": "One frame looks dark. A second has a split end bar, but the wax is pale. Which observation tells you more about how safely that piece will lift?",
    "read": "Comb used for brood can darken as material builds up in cells. A broken bar is a separate mechanical problem. In a Georgia study, colonies with new comb had a larger brood area on days 14 and 21. Tracked larvae in older comb had higher short-term survival at the second check.",
    "limit": "The old combs in that study were of unknown age. The researchers followed selected larvae for three days at a time. They did not count the survival of whole colonies through winter. Color cannot date a frame or diagnose disease.",
    "compare": "Check the end bars, what occupies both faces, the depth of the box and the space that would remain. A date on the wood can tell you how long you have used it. Bees still need time and resources to draw a new comb.",
    "model": "The workshop records use after a box check. Marking a peripheral frame reserves a share of existing stores for the colony. The waiting time, wear and building costs are simulated. The model never applies a fixed penalty because comb is dark.",
    "choices": [
      [
        "Dark comb, sound edge",
        "The edge is sound and you see open brood. What would you lose by replacing this frame now?",
        "Developing bees and usable space matter. Keep occupied brood positions together in this exercise. A replacement schedule needs more information than color."
      ],
      [
        "Pale comb, split edge",
        "A split is visible at the upper corner. The frame fits the depth. Is fresh wax a reason to ignore the damage?",
        "No. The load is carried by the frame. In the game you can repair an edge without changing comb age. A full replacement requires a compatible frame and a clear position."
      ]
    ]
  },
  "overnight": {
    "title": "Can the hive cool down overnight?",
    "tags": "hot weather water evaporative cooling bearding night body heat storage shade ventilation drink humidity nurse brood air fanning drought calor agua noches sombra cría aire humedad ventilación abejas",
    "refs": [
      "waxMass",
      "thirst",
      "hotNest",
      "waterRuns",
      "waterUse",
      "bivouac",
      "fanFlow",
      "basins",
      "moistAir",
      "sunSite",
      "screenTest"
    ],
    "adjacent": [
      "water",
      "weather",
      "sensor"
    ],
    "signal": "Two colonies had the same afternoon high. Both had bees hanging under the entrance at dusk. One had a much warmer night. Will the following afternoon feel the same?",
    "read": "Wax, honey and bees can absorb heat as a hive warms. If the hive cools at night, it can absorb heat again the next day. Fanning, collecting water and spreading droplets can also help. Bees need water for themselves and their brood too.",
    "limit": "The balance depends on the hive and the conditions. One experiment exposed hives to extreme air heat for four hours. Another warmed the brood nest. Their results describe different situations. Neither gives a water quota for your yard.",
    "compare": "Check several hot afternoons, the overnight lows and the water route. A single air probe cannot measure every brood cell. A beard can remain after dark, and its size alone cannot reveal whether a colony has brood.",
    "model": "The teaching yards repeat a fixed afternoon while you change one condition. The heat points, water volumes, flight costs and number of days needed to learn the route are game assumptions. A real screen may perform differently from tree shade.",
    "choices": [
      [
        "Cooler night",
        "The roof and comb cool well before dawn. Would the same stores be able to take up more heat tomorrow?",
        "Yes, if the hive has shed enough heat. This buffering does not consume the honey or demonstrate that a heat wave is harmless."
      ],
      [
        "Warmer night",
        "The same boxes stay warm. The next afternoon brings the same sun. How much room remains to absorb new heat?",
        "Less, all else equal. The colony can still fan or use water. Extra trips can take workers away from flowers. Neither behavior alone establishes the temperature in the cells."
      ]
    ]
  },
  "water": {
    "tags": "heat ventilation bearding fanning cooling water shade sun high temperature calor ventilación barba abanicar enfriamiento agua sombra sol temperatura alta",
    "refs": [
      "heat",
      "weather"
    ],
    "adjacent": [
      "dearth",
      "robbing",
      "swarm"
    ],
    "signal": "A curtain of workers hangs off the front of the box during a hot afternoon. Will the colony leave?",
    "read": "Bees can fan to move air and use water for evaporative cooling. Some workers hang outside when the nest is hot or crowded. This gathering is called bearding.",
    "limit": "A beard does not prove a swarm is imminent. Neither does it guarantee safe conditions inside. Weather, space, water access and colony size all affect the picture.",
    "compare": "Watch the shape of the cluster as the day cools. Compare fanning, the trip to water, shade and the recent brood-space record. Use the swarm view only if a distinct group has departed.",
    "model": "Shade and water reduce a simulated cooling load. A narrower entrance can increase that load. Irrigating a planting and providing water for the bees are separate investments.",
    "choices": [
      [
        "Hot entrance",
        "Workers fan near the entrance. Many hang under the landing board and return inside during cooler weather.",
        "The change with heat fits bearding. Look for a repeat on another hot day and compare access to water and shade."
      ],
      [
        "Separate group",
        "A large group leaves the hive and clusters on a branch. Workers make flights between the cluster and other locations.",
        "A swarm in transit fits the separate cluster. The original hive can still have workers and brood. A distant cluster is a sighting, never a reason to climb."
      ]
    ]
  },
  "winter": {
    "tags": "winter bees longevity brood mite varroa vitellogenin fall autumn fat bodies viral survival abejas de invierno longevidad cría ácaros varroa vitelogenina otoño cuerpo graso virus supervivencia",
    "refs": [
      "winterStudy",
      "nurse",
      "psYear",
      "psMite",
      "autumnField",
      "development",
      "onset"
    ],
    "adjacent": [
      "mites",
      "stores",
      "condensation"
    ],
    "signal": "Late in the year the hive still looks crowded. How many of those workers will be able to raise spring brood?",
    "read": "In a temperate climate, some workers live for months. They tend to have large fat bodies and abundant vitellogenin, a protein involved in nutrition and other functions. A field study linked Varroa pressure during their development with shorter life and poorer winter survival.",
    "limit": "Researchers compared nurse bees in two seasons. Season predicted their physiology better than brood area alone. The exact triggers are still under study. A small brood patch cannot tell you the lifespan of the workers around it.",
    "compare": "Compare earlier samples with the latest one. A pollen experiment shifted the timing of brood decline. In a separate study with 24 colonies in chambers, warming helped trigger brood rearing. Exact timing varies outdoors.",
    "model": "The game combines season, recent temperatures, open brood, pollen and stress during development. A warm spell may restart brood before forage recovers. The weights and survival costs are invented for play.",
    "choices": [
      [
        "Low throughout",
        "Several comparable samples stayed low from late summer into autumn. The colony also had pollen coming in.",
        "That history gives some reassurance about mite exposure. Check food access and winter conditions as separate questions."
      ],
      [
        "Low only now",
        "Today’s count matches the first case. Earlier samples were much higher as the colony raised its autumn brood.",
        "A decline now can help. Previously injured workers may still have shorter lives. The same final count can hide two very different histories."
      ]
    ]
  },
  "condensation": {
    "tags": "upper entrance ventilation winter moisture dew snow insulation draft roof quilt condensation piquera superior ventilación invierno humedad rocío nieve aislamiento corriente techo condensación",
    "refs": [
      "illinois",
      "msAir",
      "cover",
      "cornell",
      "perBee"
    ],
    "adjacent": [
      "stores",
      "winter",
      "water"
    ],
    "signal": "Snow covers the lower entrance. The cover feels cold. How much can you tell from outside?",
    "read": "Bees consume food and release heat and water vapor. Water can condense on cold surfaces. Where it collects matters. Drops falling onto the cluster, a leaking lid and damp walls pose different problems.",
    "limit": "Some regional guides describe upper entrances. Other winter setups manage heat and moisture with a different cover and a lower opening. Insulation studies apply to specific designs and climates. Snow alone does not prove the hive is airtight.",
    "compare": "Check the exterior after a storm. Compare entrance access, cover fit, signs of damp and how long the cold lasts. Try two configurations in separate test copies.",
    "model": "Loose snow can interrupt flight. Ice and deep drifts can restrict air for longer. We track damp and heat cost, including a greater burden per worker in small clusters. No gas concentration or dew point is calculated.",
    "choices": [
      [
        "Lower route",
        "The only opening is low. The entrance stays clear, the lid fits and repeated checks find no accumulating damp.",
        "This arrangement can work. Opening another path changes both moisture movement and heat loss. Consider the whole setup before changing it."
      ],
      [
        "Wet rim",
        "Drifting snow has closed the usual route for days. Meltwater enters under a loose lid and moisture persists.",
        "More than one thing has changed. In the game, clear the entrance and correct the leak. Track whether the rim dries before blaming the cover design."
      ]
    ]
  },
  "stores": {
    "tags": "cluster starvation cold harvest stores winter honey spring brood feed reserve access racimo hambre frío cosecha reservas invierno miel primavera cría alimento acceso",
    "refs": [
      "pocket",
      "cornell",
      "psYear",
      "north",
      "coldFood",
      "sugar"
    ],
    "adjacent": [
      "winter",
      "condensation",
      "honey"
    ],
    "signal": "A heavy hive goes quiet after a cold spell. Could the bees have run short of food?",
    "read": "A cluster consumes stores to generate heat. In severe cold the bees can exhaust food within reach while honey remains on other combs. The need for food can rise again as brood rearing resumes ahead of reliable forage.",
    "limit": "Silence can also reflect limited flight. Disease and small populations can contribute to losses. A weight reading includes wood, comb, bees, water and equipment. A regional winter target cannot guarantee survival.",
    "compare": "Can the cluster move up with its queen? A queen excluder can let workers pass and strand her below. Regional advice also varies on when liquid feeding becomes impractical. Compare the setup and weather before interpreting hive weight.",
    "model": "The game tracks a patch of reachable honey within the total. Cold, cluster size, comb arrangement and severe tilt change access. A warm spell permits a shift. Liquid food becomes harder to use in the cold. The temperatures in the exercise are fictional.",
    "choices": [
      [
        "Near the cluster",
        "Heavy combs are close to the cluster and the population is strong. The scale drifts down gradually.",
        "Some decline is consistent with consumption. Compare readings taken under similar conditions and allow for more demand when brood returns."
      ],
      [
        "Across a gap",
        "The same amount of food is concentrated on distant combs. A small cluster faces a prolonged freeze.",
        "There may be ample energy in the box and little of it within reach. A spring loss with honey left behind calls for a broader investigation."
      ]
    ]
  },
  "history": {
    "title": "What happened to this colony?",
    "tags": "loss dead colony death stand history moth clues honey robbing decline investigation recovery weakness hunger abandonment apiary pérdidas muerte registro colmena robo polilla declive recuperación debilidad hambre abandono",
    "refs": [
      "deadouts",
      "vacancy",
      "rob",
      "contacts",
      "persists",
      "multi",
      "sizeRisk",
      "summer",
      "closure"
    ],
    "adjacent": [
      "robbing",
      "stores",
      "pests"
    ],
    "signal": "A quiet stand, torn cappings and silk across the comb. Were the visitors there before the bees dwindled? Which clue has a date?",
    "read": "Several pressures can act together. A colony can weaken before other bees take its food. Losing stores and defenders can also accelerate a decline. Wax moths can exploit unguarded comb after a colony dies.",
    "limit": "The last thing you see may have arrived late. A weak cluster, empty cells or one sample cannot establish a single cause. A real colony loss may require local expert assessment.",
    "compare": "Put earlier inspections, entrance watches, food estimates and samples in date order. Check the preceding summer as well as the last cold days. A changing population affects the interpretation of a mite count.",
    "model": "A closed stand can reveal its simulation history. Openings, theft and hunger have separate dates. The short practice exercise compares fixed game seeds. Neither the dates nor the survival outcomes are predictions.",
    "choices": [
      [
        "Silk in a quiet box",
        "A beekeeper found silken tunnels after the last workers were gone. A late summer record already showed a shrinking cluster. Can we date the first problem from the tunnels?",
        "The silk can show that larvae used the comb. The earlier decline warrants a closer look. Scavengers can leave the clearest traces after the bees can no longer cover the comb."
      ],
      [
        "Torn caps at the door",
        "A seam was visible on the first visit. Days later there was fighting and scattered wax. On the next visit the box felt light. Was food loss the entire story?",
        "The order is consistent with visitors taking food. Compare the size of the workforce before the fighting and any record of brood or mite pressure. An unprotected opening alone cannot tell us that a raid occurred."
      ]
    ]
  },
  "pests": {
    "tags": "wax moth caterpillar silk webbing tunnels beetle small hive beetle spines slime larvae polilla cera oruga seda túneles pequeño escarabajo colmena espinas limo larvas",
    "refs": [
      "ncsu",
      "usuBeetle",
      "gaBeetle",
      "minor"
    ],
    "adjacent": [
      "space",
      "brood",
      "handling"
    ],
    "signal": "You find dark beetles by the rim and silk across an abandoned frame. Could more than one visitor be involved?",
    "read": "Wax moth caterpillars leave silk in their tunnels. Small hive beetle larvae have rows of spines and three pairs of legs close to the head. They can damage brood and stores, and affected honey may ferment and run out of the comb.",
    "limit": "An adult beetle sighting gives little information about larval damage. A weak colony can leave comb undefended, so the most visible pest may have arrived after the original problem.",
    "compare": "Compare the frame record, comb coverage and food condition with the prior visit. In the inspection guide, rotate the adult beetle and the wax moth larva. Which structure or trace did you actually see?",
    "model": "Warmth and unguarded comb raise simulated pressure. Damage can cost comb condition and incoming nectar. Fermentation and larval identification here are teaching examples. The game cannot assess the safety of real honey.",
    "choices": [
      [
        "Silk",
        "A pale caterpillar has left a lined tunnel through unused comb. Nearby comb still looks dry.",
        "The silk supports a wax moth explanation. Check how much comb the workers can cover and when coverage declined."
      ],
      [
        "Wet comb",
        "Spiny grubs crowd together near leaking stores. You find no silk in the damaged area.",
        "This combination fits small hive beetle damage. Look for the larval features as well as adult beetles. More than one pest can share a box."
      ]
    ]
  },
  "spider": {
    "tags": "jumping spider jumper predator prey bee fly hunting dragline salticidae araña saltarina depredador presa abeja mosca caza seda saltícidos exuvia exuviae palps silk molting cast skin refugio muda seda palpos ojos",
    "refs": [
      "wsuJump",
      "msJump",
      "taylor",
      "oku",
      "ksJump",
      "moJump",
      "boldFangs",
      "silkHome",
      "salticidForm",
      "spiderPalps",
      "gaze",
      "spiderWalk",
      "leapFeet",
      "regalLeap",
      "silkBrake"
    ],
    "adjacent": [
      "pests",
      "robbing",
      "water"
    ],
    "signal": "A hunter turns toward the camera. A week later the lid holds only a pale shell. What can the two visits tell you?",
    "read": "Jumping spiders use vision to hunt. Their large front eyes resolve detail and other eyes help track movement. Silk can help stabilize a jump and form a retreat for rest or molting. They do not build a web to trap prey.",
    "limit": "In a paper about mimicry, Cook and colleagues mention that Lisa Taylor observed some Phidippus eating honey bees in the field and laboratory. That observation establishes a possibility. The experiment did not measure a daily catch rate at hive lids.",
    "compare": "Look for the short palps beside the mouth and count the four pairs of legs. Freeze the takeoff and find the silk in flight. Compare the last seven days with the full 30 days at the same stand.",
    "model": "This family-level illustration borrows colors from bold jumpers. A day may log a fly, one lost worker or no catch. Shelter length, jump timing and any change in pest pressure are game choices. No real feeding rate or control claim follows.",
    "choices": [
      [
        "A fly",
        "The spider stalks a fly along the lid. It pauses before the leap and retreats with prey.",
        "The catch log gains one fly. The worker count stays the same. A visitor may take several kinds of prey over time."
      ],
      [
        "A worker",
        "You witness a bee catch after a long quiet stretch. There are thousands of other workers in the box.",
        "This event costs one simulated worker. Its relative effect depends on colony size. There is too little evidence to predict tomorrow’s catch."
      ]
    ]
  },
  "handling": {
    "tags": "smoke sting disturbance handling inspection cold defense rough frame exposure stress humo picadura perturbación manipulación inspección frío defensa brusca cuadro exposición estrés",
    "refs": [
      "apiaryUS",
      "stingStudy",
      "defense",
      "coldVisit",
      "antennal",
      "groups"
    ],
    "adjacent": [
      "protection",
      "sensor",
      "brood"
    ],
    "signal": "The first lifted frame was quiet. By the fourth, guards are bumping the veil. Did the colony change temperament?",
    "read": "Opening a nest changes its environment. Disturbance, forage conditions, weather and colony traits can all influence defense. Smoke can disrupt the response. In a controlled study it affected venom droplet release during a sting reflex test.",
    "limit": "A laboratory reflex and the behavior of a whole colony are different measurements. Smoke and protective gear cannot guarantee safety. One rough visit gives weak evidence about inherited temperament.",
    "compare": "In a test copy, compare two visits on the same simulated day. Change one thing, such as how long brood is uncovered. Check the handling record and subsequent flight activity.",
    "model": "Opening, forcing, crowding and smoke affect simulated stress. Exposure depends on visit actions and weather. Reading a lesson adds no work minutes. These values cannot predict real sting or chilling risk.",
    "choices": [
      [
        "Focused visit",
        "The keeper checks one question, covers the waiting frames and leaves the box fitted. A developing cell is recorded.",
        "A short check can answer an important question. The entry also tells you which faces still need a look."
      ],
      [
        "Long visit",
        "The same clue appears early. More frames are exposed to cold air, then pushed back through a crowded gap.",
        "Check the recorded exposure and losses. A later fall in activity may follow the visit. A weather change could also explain it."
      ]
    ]
  },
  "protection": {
    "tags": "veil gloves suit cuffs protection worker guard defensive signals smoker heat practice dexterity stinger release sting sting reflex allergy beekeeper velo traje guantes puños protección defensa obreras guardia señales humo ahumador calor aguijón picadura práctica alergia apicultor",
    "refs": [
      "ppe",
      "working",
      "stingStudy",
      "groups",
      "anatomy",
      "workRisk",
      "beeCosts",
      "ncCosts"
    ],
    "adjacent": [
      "handling",
      "robbing",
      "water"
    ],
    "signal": "One guard bumps the veil. More workers emerge. You can still smell smoke. Is the colony safe to handle?",
    "read": "A veil, clothing and gloves can reduce exposure. Gaps and fit matter. Heavy gloves can make fine movements harder. Smoke can interfere with alarm responses. Workers remain able to sting.",
    "limit": "A worker can lose its barbed sting apparatus in a person and die. This cost depends on the encounter. A severe allergic reaction to venom can be life-threatening and requires immediate emergency care.",
    "compare": "Separate what happened to the bees from what happened to the keeper. Compare similar visits with different equipment. Check the duration, condition of the gear, and what happened before the guards appeared.",
    "model": "This game records one worker loss for each simulated sting involving a person. Glove time, gear wear, heat, confidence and days off are fictional. A higher skill never represents immunity to venom.",
    "choices": [
      [
        "Covered hands",
        "A keeper in long cuffs steadies a frame over a working gap. One worker is near the edge.",
        "Protective clothing can reduce exposure. A slow, precise movement may still be needed. Gear cannot protect a worker caught at the rim."
      ],
      [
        "Activity at the veil",
        "Several workers are close to a veil. Smoke is still visible above a neighboring frame.",
        "A change in guard behavior is useful evidence. Smoke cannot guarantee a quiet visit. Several cues and recent events can be involved."
      ]
    ]
  },
  "sensor": {
    "tags": "scale hive weight mass traffic counter camera estimate coverage telemetry sensor monitor battery stale range báscula peso masa tráfico contador cámara estimación cobertura telemetría sensor monitor batería caducado intervalo reference offset zero span weather humidity temperature probe work repairs calibration load referencia desvío cero escala clima humedad temperatura sonda reparación calibración carga",
    "refs": [
      "dainat",
      "scaleStudy",
      "camera",
      "canyon",
      "beeLandscape",
      "senseReview",
      "probeStudy",
      "gridTemp",
      "humidStudy",
      "rhBasics",
      "loadStudy",
      "artifacts",
      "linearity",
      "growthMass",
      "broodStages",
      "droneSizes"
    ],
    "adjacent": [
      "weather",
      "swarm",
      "condensation"
    ],
    "signal": "The scale is lighter after breakfast. The estimated number of bees is also lower. Did the hive lose workers?",
    "read": "Field scales can dip when foragers leave. A later gain can include bees, nectar or rain. Cameras see crossings. A visual survey estimates coverage on comb. Each observes a different part of the colony.",
    "limit": "A worker can pass a camera many times. A fixed probe can be near the cluster one week and far from it the next. Neither one quiet entrance nor cool air near a wall proves that the nest has failed.",
    "compare": "Compare similar days. Check the battery, recent work and the weather. Compare the two probes with the last frame check. Test an unexpected weight change with a reference. Two good readings cannot establish accuracy for every load.",
    "model": "The game estimates adults from hidden cohorts. Its range is illustrative. Weight includes gear, bees, brood and stores. Earlier points on the trace are reconstructed from evening readings and daily conditions. Probe temperatures describe air. No instrument can certify a crop.",
    "choices": [
      [
        "Changed gear",
        "The weight drops on harvest day. The entrance stays active. The log says you removed a loaded super.",
        "The box and its contents left the scale. The size of that drop alone gives little evidence of a swarm."
      ],
      [
        "Old reading",
        "The estimate has hardly moved for a week. The battery is empty and the last reading predates a storm.",
        "A flat display can mean no new data. Restore the instrument in the game and compare fresh observations before drawing a conclusion."
      ]
    ]
  },
  "coverage": {
    "tags": "survey worker estimate density sketch side count grid number area frame coverage Liebefeld Langstroth estimation observer estimation error recuento obrera estimar densidad dibujo cara contar cuadrícula número superficie cuadro estimación cobertura error observador",
    "refs": [
      "dainat",
      "surveyStudy",
      "visualTraining",
      "pollinationFrames",
      "colEval",
      "beeAudit"
    ],
    "adjacent": [
      "sensor",
      "handling",
      "space"
    ],
    "signal": "Two patches cover about the same area. One looks almost like a solid carpet. Do they contain the same number of workers?",
    "read": "Observers using the Liebefeld method estimate adult workers on each side of each comb. They note overlap and bees facing into cells. Open brood, capped brood, honey and pollen are recorded by area. A frame has two faces, and the counts can differ.",
    "limit": "A published table gives 1,215 workers for one fully occupied North American deep side and 1,100 for a European Langstroth side. Both list 880 cm². These are reference values. Worker size, density and the way observers count all matter.",
    "compare": "Look closely at one group, including the bees partly inside cells. Compare the other face. A check when many foragers are out can differ from a check when they are home. Compare visits under similar conditions.",
    "model": "The drawing is a separate illustration of the side you marked. It uses a denser crowd than the moving inspection view. The answer counts the figures in that drawing. A filed estimate applies only to that face. The journal’s rough frame index and the monitor have separate assumptions.",
    "choices": [
      [
        "Similar area",
        "The comb underneath is easy to see between groups. The bees occupy most of the central patch.",
        "A loosely occupied patch can span a large area. Treating it as one solid layer can lead to a high count."
      ],
      [
        "Little space between workers",
        "Gaps are harder to find. Many bees have their heads down. A few short abdomens are visible between longer bodies.",
        "Looking only at the outline can miss overlapping workers. Check the density in several places before using a reference figure."
      ]
    ]
  },
  "space": {
    "tags": "woodwork comb fit spacing bee space frame depth box size medium shallow foundation eight ten congestion carpintería panal ajuste paso de abeja cuadro profundidad caja tamaño media baja lámina ocho diez congestión",
    "refs": [
      "msSpace",
      "boxes",
      "arkBoxes"
    ],
    "adjacent": [
      "brood",
      "swarm",
      "pests"
    ],
    "signal": "The new box fits on the stack. Are there empty cells ready for the queen or for nectar?",
    "read": "Bee space is the passage bees use between surfaces. A gap that is too wide may fill with irregular comb. Foundation is a starting surface. Workers still need to build walls before the cells can hold brood or stores.",
    "limit": "A matching footprint says little about frame depth, alignment or how much usable comb has been drawn. A full super above an excluder does not give the queen more laying room below.",
    "compare": "At the workshop, compare width, depth and comb condition. At the hive, look at which box is crowded, how many cells hold food and whether the workers are drawing new comb.",
    "model": "The game uses eight- and ten-frame stacks. Construction progress, interference, lost space and repair prices approximate many real hardware differences. Use the workshop to practice compatibility. Real construction requires separate plans.",
    "choices": [
      [
        "Fresh sheet",
        "The super has the right width and depth. Most frames carry only flat foundation as the flow begins.",
        "There is room for growth. Immediate storage depends on the comb already available and the colony’s ability to build more."
      ],
      [
        "Drawn cells",
        "The same box has fitted frames with open drawn cells. The brood chamber below is packed with bees and stores.",
        "Storage can expand quickly. Look separately for laying space in the brood chamber and signs of swarm preparation."
      ]
    ]
  },
  "honey": {
    "tags": "harvest floral honey feed sugar syrup purity ripening moisture fermentation hold crop package cosecha miel floral alimento azúcar jarabe pureza maduración humedad fermentación retención envasar",
    "refs": [
      "okHarvest",
      "nassHoney25",
      "feedGuide",
      "fda",
      "ksMarket",
      "honestCrop",
      "tray"
    ],
    "adjacent": [
      "stores",
      "stall",
      "dearth"
    ],
    "signal": "A frame is heavy and glossy. Your colony also had a feeder last month. What can you honestly call floral honey?",
    "read": "Bees reduce the water content of nectar as it ripens. Wet honey can ferment. Cappings give a clue to ripeness. Bees can also store supplemental syrup, so the history of the comb matters when keeping feed separate from a crop. A new colony may need its entire first crop. The USDA’s 2025 U.S. average of 48 lb per producing colony excludes colonies with no harvest. The survey covered farms with at least five colonies. It cannot predict a first-year backyard yield.",
    "limit": "A capped surface cannot establish floral origin or give a precise moisture reading. Eligibility for sale depends on the product, its history and applicable local rules. No game label certifies real food.",
    "compare": "Follow a batch from its super through extraction and filling. Check the crop hold and the reserve left behind. Compare ounces removed, any processing loss and ounces actually packed.",
    "model": "When you confirm a refill, the bees keep any unextracted crop. Harvest pauses and ripening adds no new crop credit while any supplement remains. This conservative bookkeeping rule is a teaching simplification. Actual bees do not sort feed for the beekeeper.",
    "choices": [
      [
        "Recorded lot",
        "A separate crop has a documented history and no active game hold. There are 96 oz of extracted honey after losses.",
        "That batch can fill six 16 oz jars if you have six complete packaging sets. Extra food still in the hive is outside that calculation."
      ],
      [
        "Mixed history",
        "The same weight is on comb shared with syrup feeding. The cells look capped, but the origin is unclear.",
        "Appearance cannot resolve the uncertainty. Keep that hypothetical lot out of the floral harvest. The game’s separate feed balance makes the distinction visible."
      ]
    ]
  },
  "stall": {
    "tags": "farmers market sales revenue profit margin jars labels labor overhead break even pricing stall mercado venta ingresos ganancia margen frascos etiquetas trabajo gastos punto equilibrio precio puesto",
    "refs": [
      "booth",
      "breakEven",
      "okHarvest",
      "ksMarket"
    ],
    "adjacent": [
      "honey",
      "debt",
      "brand"
    ],
    "signal": "You bring home $80 in receipts. How much of it can you spend on a second hive?",
    "read": "A market has costs you pay for the day and costs tied to each jar. Subtract the costs per sale from the price to see what one sale contributes toward the stall. Divide the day’s fixed cost by that contribution and round up to find how many jars cover it.",
    "limit": "This calculation needs a positive contribution per jar. It leaves out any costs you have yet to count, including keeper time, equipment wear and overwintering. A lower price can attract more customers and still leave a loss.",
    "compare": "Check the Saturday receipt against the ledger. A jar or label may have been paid for days earlier. Unsold jars remain in inventory. Avoid counting their purchase twice.",
    "model": "The worked example uses fictional prices. The game receipt subtracts the recorded cost of what sold and the day’s fees. Other business costs appear separately. Its margin covers only part of the operation.",
    "choices": [
      [
        "Ten sales",
        "Ten jars sell at $8 each. Extraction and packaging together cost $2 per jar. Travel and the stall cost $15 for the day.",
        "The $80 in sales covers $20 of jar costs and $15 for the day. That leaves $45 before other expenses. At $6 per sale, the third jar covers the last of the day’s fixed cost."
      ],
      [
        "Two sales",
        "Only two jars sell at the same price and cost. You take the other eight home.",
        "The two sales contribute $12 toward $15. The trip lost $3 on this measure. The leftovers can still sell later. Their purchase has already used cash."
      ]
    ]
  },
  "terms": {
    "title": "What if the customer pays late?",
    "tags": "payables receivable invoice wholesale supplier terms working capital cash calendar forecast budget late balance settle bills extension timing trade credit proveedor cliente cobro vencimiento factura pago pendiente crédito comercial presupuesto calendario",
    "refs": [
      "netGuide",
      "bills",
      "budgeting",
      "cashFlow",
      "farmTerms",
      "talk"
    ],
    "adjacent": [
      "debt",
      "stall",
      "brand"
    ],
    "signal": "You sent the honey on Monday. The supplier needs payment on Friday. When will the customer’s money be available?",
    "read": "A delivered order with a payment still to come is a receivable. A supplier bill you owe is a payable. A business can have enough assets to cover its debts and still lack cash on a particular day.",
    "limit": "These examples leave out other costs and assume the customer eventually pays. A supplier can decline an extension. A delay can change whether wages, care or the next order can be covered.",
    "compare": "Mark today’s available cash. Add only receipts you have a reason to expect. Subtract each payment on its date. Compare the lowest balance with the balance at the end of the month.",
    "model": "The simulation has 30-day supplier terms for eligible equipment businesses. It pays freight now. A preview can move receipts by 14 days or split one bill. Previewing never changes the agreements.",
    "choices": [
      [
        "Receipt first",
        "You start with $90. The bakery pays $180 on day 6. Your supplier is due $130 on day 7. What remains?",
        "The balance rises to $270 and falls to $140. A delivery can create a claim on cash before any money arrives."
      ],
      [
        "Supplier first",
        "The bakery pays the same $180 on day 20. Your $130 bill is still due on day 7. Could you pay it on time?",
        "Day 7 is $40 short. The projection still ends at $140. An agreed $65 now and $65 on day 21 could work, but it would leave only $25 until the bakery pays. An agreement must be accepted before relying on it."
      ]
    ]
  },
  "debt": {
    "tags": "loan principal interest borrowing credit payment debt collateral cash risk balance ledger préstamo capital interés crédito pago deuda garantía efectivo riesgo saldo libro",
    "refs": [
      "cashFlow",
      "farmRatios"
    ],
    "adjacent": [
      "stall",
      "honey",
      "brand"
    ],
    "signal": "The balance jumped when your loan came through. Has the business actually earned more?",
    "read": "Borrowing increases cash and the amount you owe. Paying principal uses cash and reduces debt. Interest is a cost of borrowing. A business can show an operating surplus and still lack enough cash on the payment date.",
    "limit": "A cash balance leaves out inventory, equipment condition, debt, timing and upcoming bills. A good harvest may still be in jars when the next installment falls due.",
    "compare": "Compare cash after the purchase with the next payment and a week of payroll. Try the same plan with slower sales. You can choose a self-funded challenge when starting a career.",
    "model": "Figures here are invented examples. In the game, later loans require a business record. A missed payment can add interest to the balance and put collateral at risk. All borrowing stays inside the simulation.",
    "choices": [
      [
        "Loan arrives",
        "A business has $200 in cash and no debt. It borrows $1,000 without a fee and leaves the proceeds in the account.",
        "Cash becomes $1,200 and principal owed becomes $1,000. Cash less this debt is still $200. Sales did not change."
      ],
      [
        "First payment",
        "From the $1,200 balance the borrower pays $110. Of that amount, $100 pays down principal and $10 covers interest.",
        "Cash falls to $1,090. The debt falls to $900. Cash minus debt is now $190 because the $10 of interest was an expense."
      ]
    ]
  },
  "brand": {
    "tags": "brand business name trademark copyright artwork label scam mail notice registry opposition application USPTO marca nombre comercial derechos autor diseño etiqueta fraude correo aviso registro oposición solicitud USPTO",
    "refs": [
      "copyright",
      "usMark",
      "publication",
      "scam"
    ],
    "adjacent": [
      "honey",
      "stall",
      "debt"
    ],
    "signal": "A letter about your new label repeats the exact business name and serial number. Does that prove who sent it?",
    "read": "In the United States, a trademark can identify the source of goods or services. Copyright can protect sufficiently original artwork. A name alone does not qualify for copyright. A business name filing and a federal trademark application serve different purposes.",
    "limit": "Publication begins a period when someone who believes registration would harm them may object. Further steps can follow. Some filing details are public and can be copied into misleading demands. A real serial number is weak evidence of a sender’s identity.",
    "compare": "In the game, open the registry independently. Compare its document history with the inbox, including the stage and date. Check the meaning of a notice before assuming payment is due.",
    "model": "The simulated registry, deadlines, messages and decisions are fictional. Only game funds can move. The filing never leaves the device and creates no rights. This lesson is for education only.",
    "choices": [
      [
        "Matching record",
        "A publication notice also appears in the registry. The record shows the same date and stage as the letter.",
        "The game has a matching document. Publication opens the ordinary 30-day opposition period in this example. Registration is still pending."
      ],
      [
        "No record",
        "A demand mentions the right serial number and insists that a fee is urgent. The registry has no corresponding document.",
        "Copied details and pressure are warning signs. The game lets you verify, report or ignore the demand. A mistaken payment changes only the simulated ledger."
      ]
    ]
  },
  "weather": {
    "tags": "forecast sun storm light weather winds wind rain outlook precipitation snow field calendar chance ensemble probability liberal wichita climate station weather pronóstico nubes sol tormenta luz viento lluvia nieve tiempo clima previsión probabilidad estación calendario",
    "refs": [
      "wxPoP",
      "wxOrchard",
      "wxLight",
      "wxAir",
      "wxMaine",
      "coldVisit",
      "weather",
      "wxChance",
      "wxBrier",
      "wxNormal",
      "wxLiberal",
      "wxWichita",
      "wxWindKS",
      "wxWindICT",
      "wxSolar",
      "wxSnow",
      "wxLayers"
    ],
    "adjacent": [
      "dearth",
      "water",
      "handling"
    ],
    "signal": "Tomorrow shows a 30% chance of rain or snow. Another day looks dry but windy. Which one is better for a visit?",
    "read": "A probability describes a wet event at a point during a time period. It says little about the duration. Temperature, light and wind also matter. A study of departures at two hives linked traffic to temperature and solar radiation. In another experiment, wind slowed visits to artificial flowers.",
    "limit": "An orchard in Ireland, two monitored hives and a controlled flower array answer different questions. None sets a universal flight threshold for Kansas. A district forecast can miss shade, local wind and the time a shower arrives.",
    "compare": "Save the outlook and plan a stop. Check actual conditions before opening the hive. Look at entrance traffic and soil moisture. Revisit after the sky clears. Compare errors at the same number of days ahead.",
    "model": "The game generates 39 possible days for each lead time. The wet chance comes from the same signal with a separate probability calculation. Wind cutoffs, flight scores and how much rain reaches the soil are game assumptions. The optional station averages cannot predict a date.",
    "choices": [
      [
        "A shower passes",
        "The sun returns after a short shower. The landing board is quiet at first. Later, workers start arriving from the meadow.",
        "Rain on a 30% day is possible. It may briefly disrupt trips and still help the plants. Repeated observations are needed to judge a forecast or a change in the colony."
      ],
      [
        "Dry and gusty",
        "The sky stays bright but the flower stems bend. Only a few bees start a trip, even though the field still holds nectar.",
        "A dry forecast does not guarantee good flight. Compare a sheltered entrance and the exposed flowers. Check whether traffic recovers as the wind eases before blaming a queen or a pest."
      ]
    ]
  }
};
