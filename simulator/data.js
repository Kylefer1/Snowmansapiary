// Units are cents, ounces, people-hours, simulated days and degrees F.
// All prices, risk indices and thresholds are balancing assumptions unless
// otherwise identified in SOURCES.md. No treatment represents a dosage.
export const VERSION = 25;
export const CLIMATES={prairie:'Original prairie',liberal:'Liberal • station normals',wichita:'Wichita • station normals'};
export const DAY = 86400000;
export const EPOCH = Date.UTC(2027, 3, 1);
export const PROFILES = {
  easy: { title:'Easy', risk:.6, grace:6, mentor:true, discount:1800, rest:false, detail:'Lower risk, a family discount, longer rescue windows and a talkative mentor.' },
  standard: { title:'Standard', risk:1, grace:3, mentor:true, discount:0, rest:false, detail:'Variable harvests, seasonal limits and a helping hand when you ask.' },
  realistic: { title:'Realistic', risk:1.34, grace:2, mentor:false, discount:0, rest:true, detail:'Faster setbacks, recovery days, longer shipping and extra paperwork.' }
};
export const OFFERS = {
  field: { name:'The field kit', cents:31500, width:10, condition:81, workers:10400, brood:7350, mites:1, super:1, story:'A sound pine deep, a drawn medium super and an established five-frame nuc. Mae kept this one under cover.' },
  patched: { name:'The fence-row find', cents:25500, width:8, condition:49, workers:8300, brood:4600, mites:1.6, super:0, story:'Light eight-frame gear and a small nuc. The cover has a gap, and you’ll need to source a matching super.' },
  prime: { name:'The orchard set', cents:35900, width:10, condition:96, workers:13400, brood:8800, mites:.6, super:1, story:'Close joints, a strong nuc, a drawn super and a top feeder. More bees to feed, less cash in hand.' },
  mismatch: { name:'The mixed stack', cents:21100, width:8, condition:32, workers:7400, brood:4200, mites:1.9, super:0, story:'Ten-frame lid on an eight-frame deep. Exposed edges and suspect comb. Mae can replace the lid and frames for $65 before pickup.' }
};
export const STANDS = {
  ground:{name:'Bare ground',cents:0,hours:1,settle:1.7,contact:2.2,limit:140},
  blocks:{name:'Reclaimed blocks',cents:600,hours:2,settle:1,contact:1.65,limit:220},
  timber:{name:'Timber trestle',cents:1700,hours:2,settle:.68,contact:.63,limit:180},
  metal:{name:'Adjustable steel',cents:3600,hours:1,settle:.32,contact:.34,limit:270}
};
export const PLOTS = [
  ['West fence','Sheltered • morning shade • soft ground',1.8,.86],
  ['Clover rise','Sunny • good drainage • path nearby',.6,1],
  ['Garden edge','Water nearby • grass bridges',1.2,.97],
  ['Road corner','Wind and passing traffic • level',.4,.94]
];
export const SITES = {
  yard:{name:'Home lot',cap:4,acres:.4,price:0,upkeep:0,miles:0,nectar:1,range:.8,notes:'Four stands behind the fence. Keep the path clear.'},
  orchard:{name:'Pear Creek lease',cap:24,acres:18,price:14000,upkeep:1600,miles:7,nectar:1.28,range:.55,notes:'Grower permission. Early fruit blossom and a monthly lease.'},
  prairie:{name:'Little Bluestem farm',cap:96,acres:80,price:380000,upkeep:4900,miles:19,nectar:1.34,range:1.1,notes:'Access easement, water and a packing shed. Taxes included in upkeep.'},
  range:{name:'Three Rivers ranch',cap:1200,acres:1900,price:2460000,upkeep:24500,miles:46,nectar:1.53,range:1.6,notes:'Valley forage, multiple stands and a loading dock. Fleet access required.'}
};
export const IMPROVEMENTS = {
  water:['Water station',500,1,'Eases heat stress and reduces visits to neighbors.'],
  gravel:['Gravel & drains',1400,3,'Slows settling after rain.'],
  shade:['Shade cloth',1100,1,'Softens afternoon heat.'],
  hedge:['Flight screen',1800,3,'Buffers wind and separates bees from the sidewalk.'],
  blooms:['Plant a border',800,2,'First flowers after at least 35 growing days, in season only.'],
  access:['Clear access path',500,2,'Less time moving equipment.'],
  talk:['Talk to neighbors',0,1,'Reduces nuisance complaints.']
};
export const FEEDERS = {
  open:['Community tray',300,32,1,'Shared access, high spill and conflict risk.'],
  entrance:['Entrance jar',500,48,.68,'Easy to check, exposed at the landing board.'],
  frame:['Division board',1200,80,.26,'Takes one frame space. A float can foul.'],
  top:['Top feeder',1800,128,.16,'More capacity, less exposure. Check seams.'],
  sealed:['Protected feeder',2800,112,.06,'Lower exposure. Seals still need cleaning.'],
  solid:['Solid food rim',800,64,.04,'For cold conditions. Costs more to provision.']
};
export const GEAR = {
  spare:['Hive kit for a new colony',8800,'Deep, frames, covers, board and stand. Choose eight or ten frames at assembly for a nuc, split or caught swarm.'],
  net:['Swarm carrier',1600,'Collect a reachable cluster in the game.'],
  suit:['Full suit & gloves',8200,'More coverage, a little less dexterity.'],
  gauntlets:['Long cuff gloves',2000,'Also included with the full suit. More coverage can slow a delicate lift.'],
  rest:['Frame rest & brush',1900,'Reduces handling stress.'],
  precision:['Fine hive tool',1300,'Separates sticky joints more gently.'],
  vaporizer:['Oxalic acid vaporizer',15000,'Unlocks a supervised simulation only. No real-world procedure.'],
  handCrank:['Hand extractor',24800,'Twelve pounds per run. Low cleaning cost, three work hours, reusable comb.'],
  extractor:['Powered extractor',85000,'96 lb per run. Cleaning and power still cost money.'],
  canopy:['Canopy, table & sign',9600,'Skip the $5 equipment rental per market.'],
  inkjet:['Inkjet label printer',5800,'Starts with 40 labels. Refill ink and sheets together and service after 200 prints.'],
  printer:['Thermal label maker',7800,'Uses rolls and needs servicing.'],
  truck:['Used delivery truck',120000,'Needed for the ranch. Reduces route costs.'],
  warehouse:['Packing house',210000,'Refrigerated storage and order staging. Increases batch size.']
};
export const PARTS = {
  board:['Bottom board',1350,'base'],body:['Deep body',3400,'deep'],frames:['Deep frame set',1900,'deep'],
  expansion:['Second deep & frames',3650,'deep'],super:['Medium super & frames',3800,'medium'],cover:['Inner & outer covers',1700,'roof'],
  guard:['Entrance guard',500,'guard'],excluder:['Queen excluder',1200,'grid'],strap:['Wind strap',600,'belt']
};
export const VENDORS = {
  coop:['Prairie co-op',1,2,88,'Solid fit, 14-day defect returns.'],
  surplus:['Roadside surplus',.72,4,62,'Variable finish, final sale.'],
  mill:['South Fork mill',1.26,1,96,'Inspected joints, 30-day defect returns.']
};
export const STOCK = {
  frame:['Deep frame',275,550],feeder:['Top feeder',950,1800],box:['Pine box',2350,3900],
  veil:['Veil',1220,2600],tool:['Hive tool',620,1300],spinner:['Extractor',52500,79500],scale:['Monitor',6000,10900]
};
// Fictional breeder offers. Temperament and laying potential vary within a line.
export const QUEENS = {
  local:['Local mated queen',4200,.92,1,'General-purpose stock. Local does not guarantee acceptance.'],
  gentle:['Calm line',5450,.67,.94,'A calmer workforce may develop. More modest brood targets.'],
  build:['Spring buildup line',5100,1.06,1.15,'Faster brood buildup can raise food demand and swarm pressure.'],
  hygienic:['Hygienic line',6400,.96,.98,'May slow mite pressure as the workforce changes. Sampling is still necessary.']
};
export const TREATMENTS = {
  break:['Managed brood break',650,21,'Pauses laying. Fewer new workers, fewer reproductive opportunities for mites.'],
  oxalic:['Supervised oxalic option',900,5,'Requires the vaporizer and a brood-light window. Cappings can shelter mites.'],
  rotation:['Seasonal registered option',1800,14,'Weather-sensitive, interrupts harvest and repeated use can lose ground.']
};
export const WEATHER = ['natural','sun','rain','dearth','drought','heat','snow','freeze','wind'];
export const BLOOMS = [
  // Approximate day-of-year windows for the fictional county. Nectar, pollen indices.
  ['Willow',57,111,.44,.86],['Fruit trees',83,132,.86,.75],['Prairie clover',125,200,1.16,.8],
  ['Alfalfa',139,213,.86,.44],['Sunflower',191,245,.48,.74],['Goldenrod',229,293,.67,.57],
  ['Aster',248,306,.46,.51]
];
export const EVENTS = {
  brood:'First patch of healthy brood', harvest:'First honey harvest', market:'First farmers market sale',
  profit:'First profitable year', winter:'First winter together', pair:'Two living colonies', wholesale:'First wholesale customer',
  repeat:'Completed every scheduled delivery', staff:'A helping hand', shop:'First equipment customer', commercial:'Commercial apiary • 50 colonies',
  sale:'Sold a business', queen:'Raised a successor', rescue:'Brought a swarm home', web:'First online order',queenSale:'Supplied a breeding queen'
};
export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export const WEEK = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
export const SEASONS = ['Winter','Spring','Summer','Fall'];
export const DEV_SEEDS = { spring:713, change:443, flight:314, rescue:738, meadow:614, alert:150, gate:6, wasps:219, raids:385, tray:1227, jumper:964, outlook:458, scale:458, survey:608, keeper:977, pollen:143, bands:712, cooling:370, grain:484, seam:72, tracks:464, nursery:133, dry:408, swarm:122, scouts:94, high:168, winter:902, gap:642, legacy:915, pests:500, shop:606, returns:510, commercial:730, office:480, recovery:331, harvest:452, delivery:991, terms:991 };
export const PEG = {worker:21,drone:24,queen:16,egg:3,workerCap:9};
