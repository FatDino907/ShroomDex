/* ShroomDex preview: offline field-ID clues, Quick Key and Field ID Tricks & Rain Check.
   Text only, no network calls. Grounded in the USFS "Mushrooms of the National Forests in Alaska",
   PNW Key Council keys, E-Flora BC, and the dex's own cards. Field tricks narrow choices; they never prove an ID or that a mushroom is safe. */
(function(){
'use strict';
const F={
white:{spore:"White",host:"Ground in moss and needle duff under spruce and hemlock",test:"Dig out the whole base to see the bulb or rooting base; check that the gills are free",rain:"Cap warts and veil bits can wash off, so a smooth white cap does not rule out an Amanita"},
gris:{spore:"White",host:"Ground under conifers",test:"Dig carefully: the fragile sack-like volva stays in the ground if you pull; no ring; lined margin",rain:"The sack is fragile and easily left behind or broken"},
pant:{spore:"White",host:"Conifer forest (rarely if ever recorded in Southeast Alaska)",test:"Dig out the bulb and look for the neat collar-like rim",rain:"White warts may be in rings or washed away by rain"},
egg:{spore:"White (Amanita)",host:"Moss or duff",test:"Slice test: cut top to bottom; an Amanita shows a cap, gills and stem outline, a puffball is uniform white inside"},
jon:{spore:"White",host:"Conifer forest",test:"Dig the base and look in the nearby soil for yellow veil bits; ring often yellow underneath",rain:"Yellow patches can drop off or wash away"},
bld:{spore:"Brown",host:"Moss under conifers",test:"Look for red droplets on young caps; corky flesh when cut",rain:"Red drops disappear with age and rain"},
hed:{host:"Ground under spruce and hemlock",test:"Turn it over: soft, brittle cream spines, not gills; flesh stains orange-brown, especially when older"},
dhe:{host:"Ground under conifers",test:"Look for the dimple (navel) in the cap and soft spines underneath"},
hwk:{host:"Ground under conifers",test:"Coarse dark scales on the cap; spines underneath; tough flesh"},
blt:{host:"Moss under spruce and hemlock, often fused around twigs",test:"Cut the stem base: orange-brown flesh; corky texture"},
bear:{spore:"White",host:"Conifer logs and snags",test:"Dense clumps of long white spines hanging from branches"},
cth:{spore:"White",host:"Rotting hardwood and conifer logs, often alder and hemlock",test:"Openly branched with short spines along the branches"},
vtp:{host:"Dead conifer wood",test:"Small violet-tinged pores that become tooth-like with age"},
vei:{host:"Recently killed conifers",test:"Check the underside: pores sealed by a skin with a small hole"},
bcr:{host:"Dead conifer wood",test:"Bleeds red juice when the edge is scratched"},
tcl:{host:"Ground under conifers",test:"Flat, cut-off top on a club"},
ycl:{host:"Ground under conifers",test:"Branched coral; note the branch tips and base"},
hon:{smell:"Mild",spore:"White",host:"Dead or dying wood and buried roots; black bootlace cords under bark",test:"Spore print: white here, rusty-brown in deadly galerina",rain:"Old, wet honey mushrooms turn rusty-tinted and are easiest to confuse with galerina"},
fuz:{spore:"White to pale",host:"Mossy conifer logs and stumps",test:"Tiny orange-yellow caps with decurrent gills; compare ring zone and spore print with galerina"},
gsc:{spore:"Rusty-brown",host:"Hardwood and conifer wood",test:"Sticky cap with flattened scales"},
fmo:{host:"Ground in spring, often disturbed soil or near conifers",test:"Slice lengthwise: brain-like cap, chambered or cottony inside"},
mor:{host:"Spring: burns, disturbed ground and river cottonwoods",test:"Slice lengthwise: honeycomb pits, cap attached at the bottom, one hollow chamber"},
cat:{host:"Conifer logs and stumps",test:"Jelly-like, with soft spines underneath"},
nst:{host:"Woody debris",test:"Look for the 'eggs' inside the cup",rain:"Rain splashes the eggs out"},
jel:{host:"Conifer wood",test:"Wobbly orange jelly, no gills",rain:"Swells and shows up after rain"},
elf:{host:"Dead hardwood, often alder",test:"Blue-green stained wood nearby"},
pel:{host:"Bare soil, paths and disturbed ground",test:"Bright orange cup, no stem"},
shg:{spore:"Black",host:"Disturbed ground, roadsides, lawns and woodchips",test:"Tall shaggy white cap that dissolves into black ink"},
stg:{host:"Rotten conifer wood",test:"Tough, rubbery, forked yellow-orange antlers"},
adm:{spore:"Olive-brown",host:"Conifer wood, almost always hemlock",test:"Cap feels like a reddish-brown terrycloth towel; pores"},
asc:{host:"Birch, willow and muskeg",test:"Dark scabers on the stem; pores"},
wpb:{host:"Ground under conifers, often pine",test:"Woolly dry cap; pores"},
zel:{host:"Conifer forest (rarely if ever recorded in Southeast Alaska)",test:"Yellow pores that bruise blue; cracked dark cap showing red"},
chn:{smell:"Faint, fruity, apricot-like (stronger in drier fresh specimens)",host:"Ground under hemlock and spruce",test:"Fingernail scrape: blunt ridges stay attached; flesh tears in strings like string cheese",rain:"Wet caps turn brilliant to soft orange-yellow; small darker scales show best in dry weather"},
yft:{host:"Mossy, crumbly brown rotted wood or peaty soil",test:"Squeeze the stem: hollow, puckered tube",rain:"Ridges dull from yellow-orange toward lilac-brown with age"},
bch:{host:"Ground under conifers in old-growth forest",test:"Fan-shaped caps in compact clusters, deep blue-black"},
lob:{host:"Ground in conifer forest, on a russula or milk-cap host",test:"Cut open: firm white flesh inside an orange-red bumpy coating; gills reduced to blunt ridges"},
fch:{spore:"White",host:"Rotting wood or duff",test:"Fingernail scrape: thin, crowded, forked orange gills scrape off easily"},
wch:{host:"Ground under conifers",test:"Large hollow vase with coarse scales"},
shr:{smell:"Fishy, shrimp-like, especially when mature",spore:"Ochre",host:"Ground under conifers",test:"Chalk-snap stem; stem stains brown when handled",rain:"Wet caps can look darker"},
sic:{spore:"White",host:"Sphagnum and moss under spruce",test:"Chalk-snap stem; pure white gills and stem under a bright red cap (taste is very peppery, but do not taste unknown mushrooms)"},
gal:{smell:"Floury (farinaceous)",spore:"Rusty-brown",host:"Conifer and hardwood logs, stumps, or buried wood and woody debris",test:"Look for rusty spore dust on the ring zone or on lower caps; always take a spore print",rain:"Wet: dark honey-brown and see-through-striped at the edge. Dry: pale tan from the center outward. Do not use cap color alone"},
fib:{smell:"Earthy or spermatic",spore:"Brown",host:"Ground under trees",test:"Radiating split fibers on a pointed cap"},
dwc:{spore:"Rusty",host:"Mossy conifer forest",test:"True rusty gills and a cobweb veil when young (not ridges)",rain:"Old cobweb and stem bands wear away"},
gyp:{spore:"Rusty-brown",host:"Mossy conifer forest",test:"Skirt-like ring and frost-like coating on the young cap"},
gbo:{spore:"Brown",host:"Disturbed ground, roadsides",test:"Large golden, powdery-scaly cap and stem with a sheathing ring"},
art:{host:"Hardwood and conifer trunks",test:"White pore surface bruises brown when scratched"},
hrt:{host:"Hemlock trunks",test:"Hard woody conk"},
qui:{host:"Old conifer trunks",test:"Chalky white, crumbly"},
rrr:{host:"Living conifer trunks",test:"Woody conk"},
chk:{host:"Conifer stumps and trunks",test:"Soft and fleshy when fresh; bright yellow pores that fade with age",rain:"Old ones become soft and crumbly"},
pnt:{host:"Old hemlock and true firs (northern Panhandle)",test:"Break a piece: brick-red flesh inside; stiff grey teeth underneath"},
fly:{spore:"White",host:"Ground under spruce, birch and hemlock",test:"Dig the base to see the bulb; slice young buttons",rain:"Warts wash off in rain, and pale or white forms exist, so color is not enough"},
obc:{host:"Dead conifer and hardwood",test:"Woody conk with ochre bands"},
rbc:{host:"Dead wood",test:"Woody conk with a red band"},
vcn:{host:"Hemlock and other conifer wood",test:"Shiny varnished cap"},
kng:{spore:"Olive-brown",host:"Ground under spruce and hemlock",test:"Young pores whitish and stuffed; later yellow to olive; fine net near the top of the stem; no blue staining",rain:"Old pores turn soft and mushy when wet"},
ang:{spore:"White",host:"Conifer logs, especially hemlock",test:"Thin, white, see-through-striped fans with no stem",rain:"Yellows and goes soggy with age"},
pfc:{host:"Moss under conifers",test:"Slender unbranched purple spindles",rain:"Fades to dull watery tan with age"},
ajc:{host:"Conifer wood",test:"Small yellow-orange jelly cups"},
apj:{host:"Ground and buried wood",test:"Pink-apricot rubbery spoon or funnel shapes"},
roy:{host:"Conifer wood",test:"Small pink oyster-like fans; spore print helps"},
tbn:{host:"Moss and conifer litter",test:"Tiny bright orange bonnet"},
tky:{host:"Dead hardwood, often alder",test:"Thin, leathery, colorful banded fans; white pores"},
lto:{spore:"White to lilac",host:"Hardwood, often alder",test:"Olive-brown caps in clusters on wood late in the season"},
gpf:{host:"Ground in woods and clearings",test:"Slice test: young inside is uniform white; an Amanita button shows a cap outline",rain:"Puffs spores when hit by raindrops"},
wbs:{host:"Ground under conifers",test:"Dark saddle-shaped head on a ribbed stem"},
ppb:{host:"Ground under conifers",test:"Small bolete with reddish pores"},
pyf:{host:"Dead conifer wood",test:"Bright orange fuzzy bracket"},
hic:{host:"Dead hardwood sticks in freezing, humid weather",test:"Hair-like ice strands"},
ink:{spore:"Black",host:"Ground near buried hardwood roots, lawns and paths",test:"Gills dissolve into black ink"},
cnd:{host:"Dead hardwood stumps",test:"Black antler-like stems with white powdery tips"},
wcr:{host:"Ground and litter under conifers",test:"White coral with crested branch tips"},
stt:{host:"Moss under conifers",test:"Corky tooth fungus"},
vmc:{smell:"Mild",spore:"Cream",host:"Moss under conifers",test:"Nick a gill: white milk; widely spaced gills stain pinkish"},
hoof:{host:"Birch and other hardwood trunks",test:"Hard hoof-shaped conk"},
rlj:{host:"Ground under conifers",test:"Small tan head on a slender stem"},
hwx:{host:"Mossy heath and muskeg",test:"Slimy cap"},
bfb:{host:"Moss and litter",test:"Tiny bonnet with a bluish stem base"},
wps:{spore:"Smoky black",host:"Ground under conifers, often pine",test:"Thick, distant, unforked orange gills that turn smoky grey"},
vwc:{spore:"Rusty",host:"Moss under conifers",test:"Deep violet all over, woolly-scaly"},
gwc:{smell:"Strong, sweet and gassy",spore:"Rusty",host:"Moss under conifers",test:"Cut the stem: saffron to rusty flesh"},
dyp:{host:"Base of conifers or on roots",test:"Velvety rusty-brown; yellow-green pores bruise brown"},
omc:{spore:"Pale cream",host:"Moss under spruce and hemlock",test:"Nick a gill: orange milk; bruises greenish"},
rhm:{spore:"Cream",host:"Moss and sphagnum under spruce, and muskeg",test:"Nick a gill: white milk (very hot tasting, but do not taste unknown mushrooms)"},
smc:{spore:"Cream",host:"Ground under spruce",test:"Nick a gill: white milk that quickly turns yellow; sunken spots on the stem"},
lac:{spore:"White",host:"Ground and moss in woods",test:"Waxy, widely spaced gills; spore print helps separate small brown mushrooms"},
stf:{spore:"Purple-brown",host:"Dead wood, in clusters",test:"Greenish-yellow gills; spore print to separate from galerina"},
sgh:{spore:"Purple-brown",host:"Conifer wood, in clusters",test:"Grey to smoky gills, not yellow"},
shw:{spore:"Brown",host:"Dead wood, in clusters",test:"Nearly identical to deadly galerina; experts use a spore print and still avoid it",rain:"Hygrophanous: darker when wet, paler when dry"},
vrp:{host:"Spring, under cottonwoods and alder in river valleys",test:"Slice lengthwise: wrinkled cap attached only at the top; stem stuffed with cotton"},
rch:{smell:"Slightly stronger apricot",spore:"Orange-yellow",host:"Sitka spruce and shore pine along the coast",test:"Fingernail scrape: ridges stay attached; ridges as bright as the cap, no pink cast; no cap scales",rain:"Pink bloom may be obscured when rain soaked"},
fsc:{spore:"Brown",host:"Dead conifer wood",test:"Bright yellow, flame-like scales"},
ssc:{spore:"Brown",host:"Base of trees and stumps",test:"Dry, shaggy scales"},
lag:{host:"Mossy ground and heath",test:"Tiny pale greenish lichen-associated cap"},
bkn:{host:"Ground under conifers",test:"Blue-violet cap with pores underneath"},
bbt:{host:"Moss under conifers",test:"Blue flesh; red droplets when young"},
ort:{host:"Moss under conifers",test:"Orange corky cap; spines"},
swt:{smell:"Sweet anise or vanilla",host:"Moss under conifers",test:"Violet-blue flesh at the stem base; the smell is the key"},
pac:{spore:"White",host:"Conifer stumps and logs",test:"Yellow cap with purple-red scales, yellow gills"},
ccp:{spore:"White",host:"Dead conifer wood, in clusters",test:"Spore print helps separate it from deadly galerina"},
dsb:{spore:"Purple-brown to chocolate",host:"Ground under conifers",test:"Dark pores that bruise reddish then blackish"},
owc:{host:"Moss under conifers",test:"Olive-brown slimy cap"},
ppf:{host:"Rotten wood, often mossy stumps",test:"Slice test: uniform white inside when young"},
bfh:{host:"Dead wood, in clusters",test:"Bleeds dark red juice when the stem is broken"},
ylb:{host:"Litter and moss",test:"Slimy yellow stem"},
sop:{host:"Ground under conifers in spring",test:"Orange cup, greenish outside"},
wbt:{host:"Dead hardwood, especially alder",test:"Yellow brain-like jelly",rain:"Plumps up after wet weather"},
pjd:{host:"Dead wood",test:"Purple jelly blobs or discs"},
bmo:{host:"On rotting mushrooms",test:"Fine pins with dark heads"},
cmz:{host:"Dead conifer wood",test:"Brown maze-like gill plates underneath"},
bpo:{host:"Birch trunks",test:"White to tan kidney-shaped bracket"},
slj:{host:"Ground under pines",test:"Slimy brown cap, ring, yellow pores",rain:"Cap gets very slimy when wet"},
cjs:{host:"Dead wood",test:"Tiny orange jelly blobs"},
wen:{host:"Woody debris",test:"Tiny nest with pale eggs",rain:"Rain splashes the eggs out"},
srs:{spore:"White",host:"Ground under conifers",test:"Chalk-snap; large white cap; check for milk drops (none)",rain:"Cap often dirty with debris"},
bfp:{host:"Dead hardwood",test:"Black stem base"},
ssj:{host:"Ground under pines",test:"Slimy cap, no ring, short stem",rain:"Cap gets slimy when wet"},
bee:{host:"On boletes",test:"Yellow powdery mold covering a bolete"},
wcl:{host:"Ground under conifers",test:"White wrinkled unbranched or forked clubs"},
ebc:{host:"Moss and conifer needle litter in spring",test:"Jet-black rubbery cup with a velvety outside"},
wbr:{host:"Willow and other hardwoods",test:"Rock-hard cracked hoof, rusty-brown pores"},
swb:{smell:"Strong mealy (floury)",spore:"Pink",host:"Ground under conifers",test:"Suede-like white cap; decurrent gills turn pink; spore print and smell needed"},
mko:{host:"Dead conifer and hardwood logs",test:"Woolly orange cap, deep orange gills, no stem"},
els:{host:"Moss and duff under conifers",test:"Thin smooth stem under a two-lobed saddle"},
gva:{spore:"White",host:"Ground under conifers",test:"Dig the base: abrupt rounded bulb with a sharp rim; grey ring"},
bbg:{spore:"White",host:"Ground under conifers",test:"Cut the flesh: turns red, then slowly black; thick, widely spaced gills"},
bwx:{spore:"White",host:"Moss, muskeg and grassy clearings",test:"Bruise it: turns black"},
scc:{host:"Buried insect pupae in moss",test:"Small orange club"},
sfc:{smell:"Mealy",spore:"Dark brown",host:"Woodchips, gardens and grassy path edges in spring",test:"Ring on the stem and white cords at the base; spore print"},
efn:{host:"Soil and debris under conifers",test:"Tough fibrous brown fans"},
eyc:{host:"Wet rotting wood",test:"Tiny orange-red discs with dark eyelashes"},
wsd:{host:"Needle litter under conifers",test:"Deeply ribbed white stem"},
ccc:{host:"Fallen conifer cones",test:"Tiny cap on a cone"},
ctg:{host:"Conifer litter, in tufts",test:"Stems coated in fine white hairs, fused at the base"},
obr:{host:"Dead hardwoods such as alder",test:"Thicker than turkey tail, ochre bands, white pores"},
rcr:{host:"Dead attached branches, often alder",test:"Thin waxy salmon-pink crust",rain:"Wetter crusts look more strongly colored"},
bbn:{host:"Conifer litter and moss",test:"Break the stem: blood-red juice"},
elm:{spore:"White",host:"Wounds of living alder and other hardwoods",test:"Pale water spots on tan caps"},
mwx:{host:"Mossy grass, lawns and meadows",test:"Dry apricot cap with thick pale decurrent gills"},
cwb:{spore:"Rusty",host:"Moss under conifers and muskeg",test:"Saffron to golden gills; cobweb veil when young"},
mic:{spore:"Black",host:"Alder and other hardwood stumps and buried roots",test:"Sparkling mica-like granules on a grooved cap",rain:"Rain washes off the granules"},
btr:{host:"Dead alder and other hardwood",test:"Tough tan kidney bracket; glows faintly green in the dark"},
lbn:{smell:"Strong radish",spore:"White",host:"Conifer needle litter",test:"Broad, widely spaced gills; radish smell"},
bbo:{host:"Under birch",test:"Dark scabers on a white stem"},
ass:{host:"Under aspen and birch in river valleys",test:"Cut the flesh: greys with lilac tones"},
vfs:{spore:"White",host:"Dead hardwood such as alder and willow, often in cold weather",test:"Dark velvety stem base; spore print white (rusty in galerina)"},
hfi:{spore:"Black",host:"Woody debris and mulch",test:"Young cap wrapped in silvery wool"},
wch2:{host:"Dead alder and other hardwoods",test:"Soft, moist, pure white bracket"},
sef:{smell:"Strong and foul",host:"Soil under conifers",test:"Dark coral-like fans with pale tips"},
vrd:{spore:"Purple-brown",host:"Woody debris and rich soil",test:"Slimy blue-green cap with white veil scales",rain:"Slime and scales can wash off"},
stg2:{host:"Ground under conifers",test:"Rusty spots develop on cap and gills with age"},
wtt:{host:"Moss under conifers",test:"Thin leathery zoned funnels fused into rosettes"},
egm:{spore:"Black",host:"Dung and manure",test:"Ring on a long slender stem"},
cbn:{spore:"White",host:"Dead wood, in tufts",test:"Tough stem, grooved bell cap, pink-tinged gills"},
chg:{host:"Living birch trunks",test:"Break a bit: rusty-orange inside a charcoal-black crust"},
glc:{host:"Wet soil and moss",test:"Glazed white inside, brown bristles outside"},
fbn:{host:"Woody debris",test:"Grooved inner wall with eggs inside",rain:"Rain splashes the eggs out"},
tge:{host:"Sandy soil, trail edges and burns",test:"Thin leathery funnel with silky bands"},
dry:{smell:"Watermelon rind",host:"Hardwood such as alder and cottonwood, in spring",test:"Large brown scales; black stem base"},
smb:{host:"Dead alder and other hardwood",test:"Smoky-grey pore surface contrasting with a pale cap"},
hfm:{host:"Rotting conifer wood in fall",test:"Slice: lobed saddle cap, chambered stem"},
scb:{host:"Moss under conifers",test:"Tiny scarlet bonnet"},
bmr:{host:"Spring, under cottonwood and alder",test:"Slice lengthwise: smooth bell attached only at the top; cottony stem"},
gpp:{host:"Dead alder, birch and other hardwoods",test:"Thick radiating gill-like plates instead of pores"},
lbl:{host:"Only with larch (planted trees in Southeast Alaska)",test:"Slimy golden cap, ring on the stem",rain:"Cap gets slimy when wet"},
art2:{host:"Mulch, woodchips and dung",test:"Tiny orange star"},
gbg:{smell:"Fruity, gooseberry",host:"Ground under spruce",test:"Chalk-snap stem; purple-flushed stem"},
fbg:{host:"Moss and conifer litter",test:"Very fragile; chalk-snap stem"},
ggr:{spore:"Cream-ochre",host:"Ground under birch",test:"Chalk-snap stem; dig the base to rule out green-tinted Amanitas"},
omc2:{host:"Moss on banks, lawns and logs",test:"Tiny orange navel cap with decurrent white gills"},
btc:{spore:"Pale pinkish",host:"Conifer litter, late season",test:"Greasy cap; club-shaped stem base",rain:"Wet cap looks darker and greasy; fades as it dries"},
brr:{spore:"Yellowish to reddish-brown",host:"Ground under birch and conifers",test:"Fingernail scrape: thin gills scrape off and bruise dark brown; inrolled felty margin"},
mow:{spore:"Dark purplish-brown",host:"Lawns and grassy areas",test:"Cap dries in pale bands",rain:"Wet cap dark brown; dries in bands"},
lpf:{host:"Ground in woods",test:"Split orange-tan cup, ear-shaped"},
geb:{host:"Conifer needle litter",test:"Look under the cap: gills with bright orange edges"},
ubp:{host:"Mossy conifer woodland",test:"Slice test: uniform inside; dark brown spines"},
rcs:{host:"Under birch, aspen and spruce",test:"Cut the flesh: darkens wine-red to grey-black"},
gwx:{host:"Moss and muskeg",test:"Scarlet funnel with decurrent yellow gills"},
bep:{spore:"Pink",host:"Mossy grass and open forest edges",test:"Hand lens: blue-black serrated gill edges"},
wmt:{smell:"Spicy cinnamon ('spicy dirty socks')",spore:"White",host:"Shore pine and conifers in sandy or mossy soil",test:"Slice a button lengthwise: attached notched gills and no sack (an Amanita has free gills and a volva); dig the base",rain:"Old specimens stain brown and the ring collapses"},
icl:{spore:"Colorless (microscopic; crustose lichen)",host:"Damp rotting conifer wood, nurse logs, moss and peat in wet forests",test:"Look closely at the substrate and discs: smooth pastel-pink flat-to-convex discs sitting directly on a mint-green crust over rotting wood (not on stalks in bare soil)",rain:"Crust turns brighter mint-green and pink discs look plumper when wet; dries paler gray-green in dry spells"}
};
const K={
white:"u=g;st=r,v;sb=g,m;c=w",gris:"u=g;st=v;sb=g,m;c=n",pant:"u=g;st=r,v;sb=g;c=n",egg:"u=o;st=v;sb=g,m;c=w",jon:"u=g;st=r,v;sb=g;c=n",
bld:"u=t;sb=g,m;c=w,k",hed:"u=t;sb=g,m;c=o,y",dhe:"u=t;sb=g,m;c=o",hwk:"u=t;sb=g;c=n",blt:"u=t;sb=g,m;c=b,w",bear:"u=t;st=n;sb=cw;c=w",cth:"u=t;st=n;sb=hw,cw;c=w",vtp:"u=t,p;st=n;sb=cw;c=u",
vei:"u=p;st=n;sb=cw;c=n",bcr:"u=o;st=n;sb=cw;c=n",tcl:"u=o;sb=g;c=o,y",ycl:"u=o;sb=g;c=y",hon:"u=g;st=r;sb=cw,hw;c=n,y",fuz:"u=g;sb=cw;c=o,y",gsc:"u=g;sb=hw,cw;c=y",
fmo:"u=o;st=h;sb=g;c=n",mor:"u=o;st=h;sb=g;c=y,n",cat:"u=t;st=n;sb=cw;c=w",nst:"u=o;sb=cw,hw;c=n",jel:"u=o;st=n;sb=cw;c=o",elf:"u=o;st=n;sb=hw;c=e",pel:"u=o;sb=g;c=o",
shg:"u=g;st=h;sb=g;c=w",stg:"u=o;sb=cw;c=y",adm:"u=p;sb=cw;c=r,n",asc:"u=p;sb=g,m;c=n",wpb:"u=p;sb=g;c=y,n",zel:"u=p;sb=g;sp=b;c=k",chn:"u=r;sb=g,m;sp=s;c=o,y",yft:"u=r;st=h;sb=cw,m;c=n",
bch:"u=r;sb=g;c=b,u",lob:"u=r;sb=g;c=o,r",fch:"u=g;sb=cw,g;c=o",wch:"u=r;st=h;sb=g;c=o,y",shr:"u=g;st=k;sb=g,m;sp=d;c=r,u",sic:"u=g;st=k;sb=g,m;c=r",
gal:"u=g;st=r;sb=cw,hw;sp=s;c=n,y",fib:"u=g;sb=g;sp=s;c=n",dwc:"u=g;sb=g,m;c=o,n",gyp:"u=g;st=r;sb=g,m;c=n,y",gbo:"u=g;st=r;sb=g;c=y",art:"u=p;st=n;sb=hw,cw;c=n",
hrt:"u=p;st=n;sb=cw;c=n",qui:"u=p;st=n;sb=cw;c=w",rrr:"u=p;st=n;sb=cw;c=n",chk:"u=p;st=n;sb=cw;c=o,y",pnt:"u=t;st=n;sb=cw;c=k",fly:"u=g;st=r,v;sb=g,m;c=r,o,y,w",
obc:"u=p;st=n;sb=cw,hw;c=n",rbc:"u=p;st=n;sb=cw,hw;c=n,r",vcn:"u=p;st=n;sb=cw;c=r,n",kng:"u=p;sb=g,m;c=n",ang:"u=g;st=n;sb=cw;c=w",pfc:"u=o;sb=m,g;c=u",
ajc:"u=o;st=n;sb=cw;c=y,o",apj:"u=o;sb=g,hw;c=o",roy:"u=g;st=n;sb=cw;c=p",tbn:"u=g;sb=m,g;c=o",tky:"u=p;st=n;sb=hw;c=n",lto:"u=g;st=n;sb=hw;c=e,n",
gpf:"u=o;sb=g,m;c=w",wbs:"u=o;sb=g;c=k",ppb:"u=p;sb=g;c=n,r",pyf:"u=p;st=n;sb=cw;c=o",hic:"u=o;st=n;sb=hw;c=w",ink:"u=g;sb=g;c=w,n",cnd:"u=o;st=n;sb=hw;c=k,w",
wcr:"u=o;sb=g;c=w",stt:"u=t;sb=g,m;c=n",vmc:"u=g;sb=g,m;sp=m;c=n,k",hoof:"u=p;st=n;sb=hw;c=n",rlj:"u=o;sb=g;c=y,n",hwx:"u=g;sb=m;c=y,e",
bfb:"u=g;sb=m,g;c=n,b",wps:"u=g;sb=g;c=o,y",vwc:"u=g;sb=g,m;c=u",gwc:"u=g;sb=g,m;sp=s;c=u",dyp:"u=p;sb=g,cw;sp=d;c=n,r",omc:"u=g;sb=g,m;sp=m;c=o",
rhm:"u=g;sb=g,m;sp=m;c=r,n",smc:"u=g;sb=g;sp=m;c=y",lac:"u=g;sb=g,m;c=n,o",stf:"u=g;sb=cw,hw;c=y,e",sgh:"u=g;sb=cw;c=o,y",shw:"u=g;st=r;sb=cw,hw;c=n,y",
vrp:"u=o;sb=g;c=n",rch:"u=r;sb=g;sp=s;c=o,y",fsc:"u=g;sb=cw;c=y",ssc:"u=g;sb=hw,cw;c=y,n",lag:"u=g;sb=m,g;c=e,w",bkn:"u=p;sb=g;c=b,u",
bbt:"u=t;sb=g,m;c=b",ort:"u=t;sb=g,m;c=o",swt:"u=t;sb=g,m;sp=s;c=w,b",pac:"u=g;sb=cw;c=y,p",ccp:"u=g;sb=cw;c=n",dsb:"u=p;sb=g;sp=d;c=n,k",
owc:"u=g;sb=g,m;c=e,n",ppf:"u=o;sb=cw;c=n",bfh:"u=g;sb=cw,hw;c=r,n",ylb:"u=g;sb=g,m;c=y,n",sop:"u=o;sb=g;c=o",wbt:"u=o;st=n;sb=hw;c=y",
pjd:"u=o;st=n;sb=cw,hw;c=u,p",bmo:"u=o;sb=g;c=w,k",cmz:"u=g;st=n;sb=cw;c=n",bpo:"u=p;st=n;sb=hw;c=w,n",slj:"u=p;st=r;sb=g;c=n",
cjs:"u=o;st=n;sb=cw,hw;c=o,y",wen:"u=o;sb=cw,hw;c=n,y",srs:"u=g;st=k;sb=g;c=w",bfp:"u=p;st=n;sb=hw;c=n",ssj:"u=p;sb=g;c=n",
bee:"u=o;sb=g;c=y",wcl:"u=o;sb=g;c=w",ebc:"u=o;sb=m,g;c=k",wbr:"u=p;st=n;sb=hw;c=k,n",swb:"u=g;sb=g;sp=s;c=w",mko:"u=g;st=n;sb=cw,hw;c=o",
els:"u=o;sb=g,m;c=n,y",gva:"u=g;st=r,v;sb=g;c=n",bbg:"u=g;st=k;sb=g;sp=d;c=w,n,k",bwx:"u=g;sb=m,g;sp=d;c=o,r,k",scc:"u=o;sb=m;c=o",
sfc:"u=g;st=r;sb=hw,g;sp=s;c=n,y",efn:"u=o;sb=g;c=n",eyc:"u=o;st=n;sb=cw,hw;c=o,r",wsd:"u=o;sb=g;c=w",ccc:"u=g;sb=cw;c=n",
ctg:"u=g;sb=g,cw;c=n,y",obr:"u=p;st=n;sb=hw;c=n,y",rcr:"u=o;st=n;sb=hw;c=p,o",bbn:"u=g;sb=g,m;c=r",elm:"u=g;sb=hw;c=n,y",
mwx:"u=g;sb=m,g;c=o,y",cwb:"u=g;sb=m,g;c=n,o",mic:"u=g;sb=hw;c=y,n",btr:"u=g;st=n;sb=hw;c=n,y",lbn:"u=g;sb=g;sp=s;c=u,p",
bbo:"u=p;sb=g;c=n",ass:"u=p;sb=g;sp=d;c=o,n",vfs:"u=g;sb=hw;c=n,y",hfi:"u=g;sb=hw,g;c=w,n",wch2:"u=p;st=n;sb=hw;c=w",
sef:"u=o;sb=g;sp=s;c=k,u",vrd:"u=g;st=r;sb=hw,g;c=e,b",stg2:"u=g;sb=g;c=w,y",wtt:"u=t;sb=m,g;c=n,o",egm:"u=g;st=r;sb=g;c=w,y",
cbn:"u=g;sb=cw,hw;c=n",chg:"u=o;st=n;sb=hw;c=k",glc:"u=o;sb=g,hw;c=w,n",fbn:"u=o;sb=cw,hw;c=n",tge:"u=p;sb=g;c=n,o",
dry:"u=p;st=n;sb=hw;sp=s;c=n,y",smb:"u=p;st=n;sb=hw;c=n,w",hfm:"u=o;sb=cw;c=n",scb:"u=g;sb=m,g;c=r,p",bmr:"u=o;sb=g;c=n",
gpp:"u=g;st=n;sb=hw;c=n,w",lbl:"u=p;st=r;sb=g;c=y,n",art2:"u=o;sb=hw,g;c=o",gbg:"u=g;st=k;sb=g;sp=s;c=u,p",fbg:"u=g;st=k;sb=g,m;c=u,p,e",
ggr:"u=g;st=k;sb=g;c=e",omc2:"u=g;sb=m,cw;c=o",btc:"u=g;sb=g;c=n",brr:"u=g;sb=g;sp=d;c=n,y",mow:"u=g;sb=g;c=n",
lpf:"u=o;sb=g;c=o,y",geb:"u=g;sb=g;c=n,e",ubp:"u=o;sb=m,g;c=n",rcs:"u=p;sb=g;sp=d;c=o,r",gwx:"u=g;sb=m;c=r,o",
bep:"u=g;sb=m,g;c=b,k",wmt:"u=g;st=r;sb=g;sp=s;c=w,n",icl:"u=o;st=n;sb=cw,m;c=r,e"
};
function parseK(s){const o={};s.split(";").forEach(p=>{const [k,v]=p.split("=");o[k]=v.split(",")});return o}
const KEY={};Object.keys(K).forEach(id=>KEY[id]=parseK(K[id]));
window.SHROOM_FIELD={F,KEY};
})();

/* ---------- preview UI: field clues on cards, Quick Key, Field ID Tricks & Rain Check ---------- */
(function(){
'use strict';
if(typeof S==='undefined'||typeof detail!=='function')return;
const D=window.SHROOM_FIELD||{F:{},KEY:{}};
const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css=`
.sec.fid dl{display:grid;grid-template-columns:auto 1fr;gap:5px 10px;margin:4px 0 0}
.sec.fid dt{font:italic 0.875rem var(--fhead);color:var(--ink2);white-space:nowrap;padding-top:1px}
.sec.fid dd{margin:0;font-size:0.90625rem;line-height:1.4;color:var(--ink)}
.sec.fid .fidn{font-size:0.78125rem;margin:8px 0 0}
.fkbtn{display:block;width:100%;box-sizing:border-box;margin:8px 0 4px;padding:11px 12px;border-radius:3px;border:1.5px solid var(--ink2);background:var(--noise),linear-gradient(170deg,var(--panel),var(--paper2));color:var(--ink);font:600 1rem var(--fhead);letter-spacing:.02em;cursor:pointer;box-shadow:inset 0 0 0 3px var(--panel),inset 0 0 0 4px rgba(54,38,26,.18)}
.fkbtn small{display:block;font:italic 0.78125rem var(--fbody);color:var(--mute);margin-top:2px}
.fkcard{text-align:left}
.fktabs{display:flex;gap:6px;margin:8px 0 10px}
.fktabs button{flex:1;padding:8px 6px;border-radius:3px;border:1.5px solid var(--line);background:var(--paper2);color:var(--ink);font:600 0.875rem var(--fhead);cursor:pointer}
.fktabs button[aria-pressed="true"]{border-color:var(--ink2);background:var(--panel);box-shadow:inset 0 -3px 0 var(--pine)}
.fkq{margin:8px 0}.fkq h4{font:italic 0.9375rem var(--fhead);color:var(--pine);margin:0 0 5px;border-bottom:1px solid var(--line);padding-bottom:2px}
.fkc{display:inline-block;margin:0 5px 6px 0;padding:6px 10px;border-radius:99px;border:1.5px solid var(--line);background:var(--panel);color:var(--ink);font:0.875rem var(--fbody);cursor:pointer}
.fkc[aria-pressed="true"]{border-color:var(--pine);background:color-mix(in srgb,var(--pine) 18%,var(--panel));font-weight:700}
.fkres{margin-top:6px}.fkres .fkn{font:600 1rem var(--fhead);color:var(--ink2)}
.fkdz{border:2px solid var(--deadly);background:color-mix(in srgb,var(--deadly) 8%,var(--paper2));border-radius:3px;padding:8px 11px;margin:8px 0}
.fkdz h4{margin:0 0 4px;color:var(--deadly);font:italic 1rem var(--fhead)}.fkdz p,.fkdz li{font-size:0.875rem;line-height:1.4;margin:.25em 0}
.fkm{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;text-align:left;margin:6px 0;padding:6px 8px;border-radius:3px;border:1.5px solid var(--line);background:var(--paper2);color:var(--ink);cursor:pointer}
.fkm img{width:46px;height:46px;object-fit:contain;flex:none}.fkm b{display:block;font:600 0.9375rem var(--fhead)}.fkm i{font-size:0.78125rem;color:var(--mute)}
.fkm .badge{margin-top:3px}
.fktrick{margin:8px 0}.fktrick h4{font:italic 1rem var(--fhead);color:var(--pine);margin:0 0 3px}
.fktrick p{margin:.2em 0;font-size:0.90625rem;line-height:1.45}
.fkback{margin-top:10px}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* growth-stage notes for the 71 entries that lacked them (same g = {y, m, o, c} format) */
const GROWTH={
 "pant": {
  "y": "Rounded brown button wrapped in a white universal veil, often still half buried in duff.",
  "m": "Brown cap with pure white warts, a lined margin, white free gills, a ring, and a bulb with a neat collar-like rim.",
  "o": "Cap fades and flattens, the white warts may be washed away by rain, and the ring can shred.",
  "c": "A rain-washed cap without warts can look like a grisette or grey veiled amanita; always dig out the bulb and check its collar. All of these Amanitas are toxic."
 },
 "blt": {
  "y": "Small lumpy whitish to pale blue cushions, often growing around twigs and needles.",
  "m": "Lumpy cap zoned in pale blue, white and brown, brown spines underneath, orange-brown flesh at the stem base.",
  "o": "Turns brown, tough and corky, and the blue zones fade.",
  "c": "Old browned specimens are hard to tell from bleeding blue tooth and other Hydnellum; cut the stem base to compare flesh color."
 },
 "cth": {
  "y": "Small white knobs or short branches with tiny spines starting to form, on rotting hardwood or conifer logs.",
  "m": "Lacy, openly branched white structure with short spines hanging along the branches.",
  "o": "Turns cream to yellowish, softens, and the branches droop and rot.",
  "c": "Denser clusters with longer spines can be bear’s head (on conifer logs). White coral mushrooms have no spines and grow from soil."
 },
 "vei": {
  "y": "Small rounded bumps on the bark of recently killed conifers, pores still sealed.",
  "m": "Plump, rounded, hazelnut-colored shelf like a bun, with a tough skin sealing the pores underneath and a small hole opening there.",
  "o": "Fades to grey-brown, dries and stays on the trunk for a long time.",
  "c": "Small young conks such as red belt and ochre-banded conk can look similar, but they show open pores."
 },
 "mor": {
  "y": "Small conical cap with shallow pits, on a short pale stem.",
  "m": "Honeycombed cap of pits and ridges attached directly to the stem at the bottom; the whole mushroom is one hollow chamber when sliced.",
  "o": "Ridges darken and dry, and the cap softens or gets chewed by slugs.",
  "c": "Early spring false morels: false morel (brain-like, chambered inside), early false morel and bell morel (cap hangs free like a thimble, stem cottony inside). Always slice lengthwise."
 },
 "zel": {
  "y": "Small dark, velvety brown to black cap with yellow pores.",
  "m": "Dark brown to black cap, often cracking to show red flesh, yellow pores that bruise blue, stem yellow streaked red.",
  "o": "Cap cracks more, pores turn dingy yellow-olive, and the flesh softens.",
  "c": "Admirable bolete also grows in conifer woods and is velvety reddish brown; blue bruising needs care."
 },
 "lob": {
  "y": "Host mushroom starts to show an orange blush as the mold spreads over it.",
  "m": "Bright orange-red coating over the host, gills reduced to blunt ridges, bumpy pimply surface, firm white flesh inside.",
  "o": "Fades to dull orange-brown and becomes soft or rotten, sometimes with whitish patches.",
  "c": "Old faded ones can be mistaken for other orange mushrooms; cut it open to see the firm white flesh. The host is usually a russula or milk-cap, but you cannot tell which."
 },
 "pnt": {
  "y": "Small knobby, pale to rusty bumps on old hemlock trunks.",
  "m": "Large, hard, cracked dark hoof with stiff grey teeth underneath and brick-red flesh inside.",
  "o": "Darkens to blackish, gets more deeply cracked, and persists for years.",
  "c": "Other dark perennial conks; break a small piece to see the brick-red interior, which is unique."
 },
 "dyp": {
  "y": "Soft, velvety yellow-brown cushions or knobs at the base of a conifer, with a bright yellow-orange growing edge.",
  "m": "Large, velvety, brown and zoned bracket or rosette with a bright yellow-orange margin; yellow-green pores that bruise brown.",
  "o": "Turns dark rusty brown to blackish, dries, cracks and becomes brittle.",
  "c": "Young orange specimens can be mistaken for conifer chicken, which is smoother and has yellow pores."
 },
 "omc": {
  "y": "Small rounded orange cap with an inrolled margin, orange milk when nicked.",
  "m": "Orange cap with concentric zones, orange milk that may stain green, pitted orange stem.",
  "o": "Fades to pale orange or greenish, softens and gets chewed by slugs.",
  "c": "Old greenish-stained ones can look like other milk-caps; nick a gill and check the milk color."
 },
 "rhm": {
  "y": "Small reddish-brown cap with a pointed center, white milk.",
  "m": "Reddish-brown cap with a small pointed center, white milk and crowded gills.",
  "o": "Cap flattens, fades and softens; the pointed center may stay visible.",
  "c": "Other reddish Lactarius and some russulas; check for milk by nicking a gill."
 },
 "smc": {
  "y": "Rounded yellow cap with a woolly rolled margin.",
  "m": "Large yellow cap with a woolly rolled margin, white milk turning yellow, and a stem dotted with sunken spots.",
  "o": "Cap flattens and becomes funnel-shaped, fades to pale yellow, and softens.",
  "c": "Other yellow milk-caps; look at the spotted stem and whether the milk turns yellow."
 },
 "vrp": {
  "y": "Small wrinkled brown thimble on a pale stem, just pushing through spring litter.",
  "m": "Thimble-like wrinkled cap that hangs free from the stem; stem stuffed with cotton.",
  "o": "Cap darkens, shrivels and droops, and the stem softens.",
  "c": "True morels (honeycombed, attached at the bottom, hollow). Slice it lengthwise to see how the cap attaches and what is inside the stem."
 },
 "rch": {
  "y": "Small bright orange cap with a pink or yellow-pink frost, especially at the margin.",
  "m": "Bright orange to yellow chanterelle with a pinkish bloom, blunt forked ridges colored as strongly as the cap, and white flesh.",
  "o": "Fades to dull orange-yellow, flattens or turns wavy, and the pink bloom disappears.",
  "c": "Pink bloom can be obscured when rain soaked, so a washed specimen looks like Pacific golden chanterelle or false chanterelle. Scrape the underside with a fingernail: true chanterelle ridges do not scrape off."
 },
 "ebc": {
  "y": "Tiny black closed cups pushing up among moss and needles near snowmelt.",
  "m": "Small jet-black, rubbery cups with a velvety outside.",
  "o": "Cups flatten and split, turning dull black-brown.",
  "c": "Other dark cups; the felted, hairy outside helps."
 },
 "wbr": {
  "y": "Small rounded rusty-brown knobs on willow or other hardwood.",
  "m": "Rock-hard, grey to black, deeply cracked hoof with a rusty-brown pore surface.",
  "o": "Darkens further, cracks deeper and adds layers over many years.",
  "c": "Hoof fungus (smoother, banded) and artist’s conk."
 },
 "swb": {
  "y": "Small rounded white to grey cap with an inrolled margin.",
  "m": "White to grey, suede-like cap, decurrent gills that turn pink, pink spore print, and a strong mealy smell.",
  "o": "Cap flattens or becomes wavy, gills turn pinker, and it softens.",
  "c": "Poisonous white Clitocybe and Entoloma species. Mistakes are easy; spore print and smell are needed."
 },
 "mko": {
  "y": "Small orange fuzzy knobs on dead logs.",
  "m": "Stalkless bright orange bracket covered in woolly hairs, with deep orange gills.",
  "o": "Fades to dull orange-buff and becomes tougher.",
  "c": "Oysters and false chanterelle; check the woolly cap and orange gills."
 },
 "els": {
  "y": "Small pale buff knob on a thin stem.",
  "m": "Slim buff to grey two-lobed saddle on a thin, smooth white stem.",
  "o": "Saddle darkens and shrivels.",
  "c": "Other Helvellas and false morels. Toxic."
 },
 "gva": {
  "y": "Rounded grey-brown button, often with a few pale veil patches.",
  "m": "Smooth grey-brown cap with a purple tint, grey ring, white free gills and a bulb with a sharp rim.",
  "o": "Cap flattens and fades, the ring may collapse against the stem, and the bulb rots.",
  "c": "Deadly white Amanitas and the grisette; dig out the base to see the bulb. Toxic."
 },
 "bbg": {
  "y": "Rounded whitish to pale brown cap with thick, widely spaced gills.",
  "m": "Heavy cap with thick, widely spaced gills; flesh turns red then black when cut.",
  "o": "Turns into hard black husks that persist for months.",
  "c": "Short-stemmed russula and other blackening Russulas; cut the flesh and wait to see the color change."
 },
 "bwx": {
  "y": "Small pointed conical orange to red cap.",
  "m": "Sharply conical orange to red waxcap that blackens wherever handled.",
  "o": "Turns mostly or wholly black and collapses.",
  "c": "Other waxcaps; the blackening is the key, but young unbruised ones can look like other orange waxcaps."
 },
 "sfc": {
  "y": "Rounded pale tan cap with a veil covering the gills, in spring.",
  "m": "Pale tan cap, a ring on the stem, white cords at the base, dark brown spore print.",
  "o": "Cap flattens and fades, the ring may disappear.",
  "c": "Deadly: deadly galerina and other brown-spored mushrooms. Fieldcaps are easy to misidentify."
 },
 "efn": {
  "y": "Small brown fuzzy crusts or fans spreading over soil and debris.",
  "m": "Tough, fibrous, overlapping rust- to chocolate-brown fans and rosettes with a pale fringed edge.",
  "o": "Darkens, dries and becomes brittle.",
  "c": "Stinking earthfan and blue chanterelle."
 },
 "wsd": {
  "y": "Small pale crumpled knob on a short stem.",
  "m": "Pale cream, crumpled saddle-shaped head on a deeply ribbed white stem.",
  "o": "Head darkens to buff or tan and droops.",
  "c": "Western black elfin saddle and elastic saddle. Toxic raw."
 },
 "ctg": {
  "y": "Small pale caps in tight tufts with hairy stems.",
  "m": "Crowded tufts of slim pale-tan caps on long stems coated in fine white hairs, fused at the base.",
  "o": "Caps fade to whitish and dry out, but stems stay tough.",
  "c": "Other toughshanks and Gymnopus."
 },
 "obr": {
  "y": "Small ochre cushions on dead hardwood.",
  "m": "Thicker, stiffer relative of turkey tail, banded in ochre, tan and cream, with white pores.",
  "o": "Fades to grey-tan, dries and becomes woody.",
  "c": "Turkey tail (thinner, more colorful) and smoky bracket."
 },
 "rcr": {
  "y": "Small pink patches spreading on dead branches.",
  "m": "Thin, waxy, salmon-pink to coral-orange crust spreading along dead attached branches.",
  "o": "Fades to dull pink-grey and cracks when dry.",
  "c": "Other crusts; color returns somewhat when wet."
 },
 "bbn": {
  "y": "Tiny rounded reddish caps on thread-like stems.",
  "m": "Tiny reddish bonnet, gill edges dark red, blood-red juice from the stem when broken.",
  "o": "Fades to pale pink-brown and dries out.",
  "c": "Bleeding fairy helmet (larger, clustered on wood)."
 },
 "elm": {
  "y": "Small rounded tan caps with pale spots, in tight clusters on hardwood.",
  "m": "Clusters of tan caps with pale water spots, firm white flesh and white gills.",
  "o": "Caps fade and flatten, spots may disappear.",
  "c": "Oysters and angel wings."
 },
 "mwx": {
  "y": "Small rounded apricot-buff cap.",
  "m": "Apricot-buff, dry cap with thick pale decurrent gills.",
  "o": "Cap fades to pale buff and becomes wavy.",
  "c": "Other waxcaps; white Clitocybe in the same lawns can be toxic."
 },
 "cwb": {
  "y": "Small cinnamon cap with a cobweb veil over the gills.",
  "m": "Small slender cap with a silky cinnamon-brown surface, saffron to golden-yellow gills and a rusty spore print.",
  "o": "Gills turn rusty brown, the cobweb wears away.",
  "c": "Deadly webcap and other Cortinarius. Avoid all webcaps."
 },
 "mic": {
  "y": "Small egg-shaped tawny caps sparkling with mica-like granules.",
  "m": "Small tawny-honey cap, deeply grooved, sparkling with mica-like granules; gills turning dark.",
  "o": "Gills turn black and dissolve into ink, caps collapse.",
  "c": "Common ink cap (toxic with alcohol) and other inky caps; rain washes off the sparkles."
 },
 "btr": {
  "y": "Small tan knobs on dead hardwood.",
  "m": "Small, tough, tan kidney-shaped bracket with a suede-like cap and a stubby side stem.",
  "o": "Dries pale and leathery but stays on the wood.",
  "c": "Small oysters; harmless but bitter."
 },
 "lbn": {
  "y": "Small rounded lilac to pinkish cap.",
  "m": "Lilac to pinkish cap, broad, widely spaced gills and a strong radish smell.",
  "o": "Fades to pale lilac-buff, cap flattens.",
  "c": "Violet Cortinarius and Laccaria. Contains muscarine."
 },
 "bbo": {
  "y": "Rounded brown cap on a stout stem, pores pale.",
  "m": "Dull brown cap, off-white pores, tall white stem rough with dark scabers.",
  "o": "Pores turn grey-brown and spongy, cap softens.",
  "c": "Alaskan scaber stalk and other Leccinum."
 },
 "ass": {
  "y": "Rounded orange-brown cap, stem with dark scabers even when young.",
  "m": "Orange-brown cap and a stem with dark scabers; pale flesh greys with lilac tones when cut.",
  "o": "Cap fades, pores become dingy, flesh softens.",
  "c": "Red-capped scaber stalk and other Leccinum."
 },
 "vfs": {
  "y": "Small rounded tawny caps in dense tufts on dead hardwood.",
  "m": "Dense tufts of small, glossy tawny caps above dark velvety stems.",
  "o": "Caps flatten and fade, stems stay dark and velvety at the base.",
  "c": "Deadly: deadly galerina and sheathed woodtuft. Check spores (white here, rusty in Galerina)."
 },
 "hfi": {
  "y": "Small cylindrical cap wrapped in silvery-white wool like a hare’s foot.",
  "m": "Cap expands, splits and the wool breaks into patches.",
  "o": "Within hours it curls back, turns black and dissolves into ink.",
  "c": "Other ink caps; the young woolly stage is the easiest to recognize."
 },
 "wch2": {
  "y": "Soft white cushions on dead hardwood.",
  "m": "Soft, moist, pure white bracket with a finely downy cap and minute white pores.",
  "o": "Dries to a light chalky-white, brittle shelf.",
  "c": "Other white polypores."
 },
 "sef": {
  "y": "Small dark upright branches.",
  "m": "Upright, tough, coral-like fans in purple-brown to black with pale tips and a strong foul smell.",
  "o": "Darkens and dries.",
  "c": "Earthfan and dark corals."
 },
 "vrd": {
  "y": "Rounded blue-green slimy cap flecked with white scales.",
  "m": "Slimy verdigris blue-green cap flecked with white veil scales, purple-brown spores and a ring.",
  "o": "Fades to yellowish-green, scales and slime wash off.",
  "c": "Other green mushrooms; rain can wash off the scales and slime. Toxic."
 },
 "stg2": {
  "y": "Rounded cream cap.",
  "m": "Firm, long-stemmed mushroom with a cream cap and crowded pale gills.",
  "o": "Develops scattered rusty spots on the cap and gills.",
  "c": "Butter cap and other toughshanks."
 },
 "wtt": {
  "y": "Small cinnamon cushions in moss.",
  "m": "Thin, leathery, zoned cinnamon funnels that fuse into rosettes, with grey-brown spines underneath.",
  "o": "Darkens and dries, fusing into mats.",
  "c": "Hydnellum and other tooth fungi."
 },
 "egm": {
  "y": "Pale egg-shaped cap, veil closed, on dung.",
  "m": "Pale, egg-shaped cap with mottled grey-black gills and a ring on a long slender stem.",
  "o": "Gills blacken, the ring may collect black spores.",
  "c": "Other Panaeolus and Stropharia. Some lookalikes are toxic."
 },
 "cbn": {
  "y": "Small grey-brown bell caps in tufts on dead wood.",
  "m": "Tough-stemmed, grey-brown bonnet with a grooved, bell-shaped cap and pink-tinged gills.",
  "o": "Caps fade to pale grey and flatten.",
  "c": "Deadly galerina and other small brown wood mushrooms."
 },
 "chg": {
  "y": "Starts as a small black cracked swelling on a birch trunk.",
  "m": "Black, deeply cracked mass erupting from a living birch trunk, like burnt charcoal outside with rusty-orange flesh inside.",
  "o": "Persists for years, slowly growing.",
  "c": "Burls and old conks. Only on birch."
 },
 "glc": {
  "y": "Small closed brown hairy cups.",
  "m": "Small deep cup, glazed white inside and coarse brown bristles outside.",
  "o": "Cups flatten and darken.",
  "c": "Eyelash cup and other small cups."
 },
 "fbn": {
  "y": "Small shaggy brown closed cups on woody debris.",
  "m": "Tiny vase-shaped cup, shaggy brown outside and grooved silvery-grey inside, holding dark eggs.",
  "o": "Eggs are splashed out by rain and the cup weathers empty.",
  "c": "Bird’s nest and white-egg bird’s nest."
 },
 "tge": {
  "y": "Small brown fuzzy knobs on sandy soil.",
  "m": "Small, thin, leathery funnel-shaped polypore on a slender stalk, with concentric silky bands.",
  "o": "Dries, darkens and persists.",
  "c": "Other stalked polypores and woolly tooth."
 },
 "dry": {
  "y": "Small rounded scaly knobs on hardwood in spring.",
  "m": "Large fan-shaped bracket with concentric brown scales and large pores, smelling like watermelon rind.",
  "o": "Fades to pale tan, becomes dry and brittle.",
  "c": "Other brackets; harmless."
 },
 "smb": {
  "y": "Small pale shelves on dead hardwood.",
  "m": "Thin, flexible shelf with a pale buff cap and a sharply contrasting smoky-grey pore surface.",
  "o": "Darkens and dries but persists.",
  "c": "Turkey tail (white pores) and ochre bracket."
 },
 "hfm": {
  "y": "Small brown folded knob on rotting conifer wood.",
  "m": "Tan to reddish-brown cap folded into 2–3 lobes like a saddle; chambered stem.",
  "o": "Darkens and shrivels.",
  "c": "False morel and true morels. Toxic like false morels."
 },
 "scb": {
  "y": "Small coral-pink to scarlet conical caps.",
  "m": "Small coral-pink to scarlet conical cap, white stem.",
  "o": "Fades to orange-pink.",
  "c": "Tangerine bonnet and small waxcaps."
 },
 "bmr": {
  "y": "Small brown bell on a pale stem in spring.",
  "m": "Smooth to faintly wrinkled brown bell-shaped cap attached only at the top of a cottony stem.",
  "o": "Cap shrivels and droops.",
  "c": "Morels (honeycomb, attached at the bottom) and early false morel. Toxic."
 },
 "gpp": {
  "y": "Small hairy whitish brackets on hardwood.",
  "m": "Tough, zoned, hairy bracket with thick radiating gill-like plates instead of pores.",
  "o": "Fades to grey and dries, persisting all year.",
  "c": "Conifer mazegill (on conifer, brown) and turkey tail."
 },
 "lbl": {
  "y": "Rounded golden-brown slimy cap with a veil.",
  "m": "Glossy golden-brown slimy cap, yellow pores bruising brownish, and a ring. Only with larch.",
  "o": "Cap fades, slime dries, pores turn dingy.",
  "c": "Slippery jack and other Suillus."
 },
 "art2": {
  "y": "Pinhead-sized pale to orange closed balls on mulch.",
  "m": "Pinhead-sized orange star that fires a dark spore ball.",
  "o": "Empty star-shaped cups remain.",
  "c": "Tiny bird’s nest fungi."
 },
 "gbg": {
  "y": "Rounded purple-wine cap.",
  "m": "Slender purple-wine cap, purple-flushed stem, cream gills and a fruity gooseberry smell.",
  "o": "Fades to pale purple-pink.",
  "c": "Sickener and other purple Russulas."
 },
 "fbg": {
  "y": "Small rounded purple, wine or olive cap.",
  "m": "Small, very fragile purple, wine or olive-centered cap with white gills.",
  "o": "Fades and crumbles easily.",
  "c": "Other purple Russulas."
 },
 "ggr": {
  "y": "Rounded grass-green cap.",
  "m": "Evenly grass-green cap with no patches, cream gills, cream-ochre spore print.",
  "o": "Gills spot rusty, cap fades.",
  "c": "Deadly: green-tinted Amanitas (free gills, ring, sac); dig out the base and check."
 },
 "omc2": {
  "y": "Tiny orange knobs in moss.",
  "m": "Minute orange navel-capped mushroom with deeply decurrent white gills and a hair-thin stem.",
  "o": "Fades to pale orange.",
  "c": "Fuzzy foot and tangerine bonnet. Deadly galerina is browner with a ring zone."
 },
 "btc": {
  "y": "Rounded greasy brown cap.",
  "m": "Greasy-feeling brown cap, crowded white gills, a club-shaped stem base and a pale pinkish spore print.",
  "o": "Cap fades to pale tan as it dries.",
  "c": "Spotted toughshank and other small brown mushrooms."
 },
 "brr": {
  "y": "Rounded ochre-brown cap with a strongly inrolled felty margin.",
  "m": "Ochre-brown cap with a persistently inrolled, felty margin; decurrent gills that bruise dark brown and peel from the cap.",
  "o": "Cap flattens, margin unrolls somewhat, gills turn darker brown.",
  "c": "Often confused with milk-caps and chanterelles; scrape the underside (gills come off) and look for brown bruising. Deadly over time with repeated eating."
 },
 "mow": {
  "y": "Small rounded brown cap on lawns.",
  "m": "Small brown lawn mushroom whose cap dries in pale bands; mottled brown gills.",
  "o": "Cap dries pale and the bands fade.",
  "c": "Other small lawn mushrooms, including Psilocybe and Conocybe (some toxic)."
 },
 "geb": {
  "y": "Small olive-brown bells.",
  "m": "Small olive-brown bonnet whose gills are bordered with brilliant orange edges.",
  "o": "Fades, orange edges may dull.",
  "c": "Other small Mycena."
 },
 "ubp": {
  "y": "Small white to brown pear-shaped puffball, white inside.",
  "m": "Small pear-shaped puffball covered in slender dark brown spines, white and firm inside.",
  "o": "Inside turns olive and powdery, opening by a small pore at the top.",
  "c": "Deadly: Amanita buttons. Slice every puffball."
 },
 "rcs": {
  "y": "Rounded orange-red cap with the skin overhanging the rim.",
  "m": "Robust scaber stalk with a vivid orange-red cap; white flesh that darkens through wine-red to grey-black when cut.",
  "o": "Cap fades, pores turn dingy, flesh softens.",
  "c": "Aspen scaber stalk and Alaskan scaber stalk."
 },
 "gwx": {
  "y": "Small scarlet knobs in moss.",
  "m": "Small scarlet funnel-shaped cap, deeply decurrent yellow gills and a long slender red stem.",
  "o": "Fades to orange.",
  "c": "Other red waxcaps and small orange mushrooms."
 },
 "bep": {
  "y": "Small dark blue-black caps.",
  "m": "Small dark blue-black cap and pale gills with a finely serrated blue-black edge.",
  "o": "Fades to grey-blue.",
  "c": "Other Entoloma; many are toxic."
 },
 "wmt": {
  "y": "Firm white button with the cottony veil still closed, often pushing up a mound of needles.",
  "m": "Firm white cap with brownish fibers, a cottony ring that flares out, attached notched gills and a strong spicy-cinnamon smell.",
  "o": "Cap and stem stain pale cinnamon to pinkish-brown, and the ring collapses against the stem.",
  "c": "Young buttons can be confused with Amanita eggs; slice lengthwise: matsutake has attached gills and no sack, an Amanita has free gills and a volva. Old stained ones can look like old Smith’s amanita. Deadly white Amanitas are the classic confusion."
 }
};
S.forEach(s=>{if(!s.g&&GROWTH[s.id])s.g=GROWTH[s.id]});

/* field clues on the species card */
const ROWS=[["smell","Smell"],["spore","Spore print"],["host","Host / where"],["test","Quick field test"],["rain","Rain check"]];
function cluesHtml(s){const f=D.F[s.id];if(!f)return '';const rows=ROWS.filter(([k])=>f[k]).map(([k,l])=>'<dt>'+l+'</dt><dd>'+E(f[k])+'</dd>').join('');if(!rows)return '';
return '<div class="sec fid" id="fidsec"><h4>Field ID clues</h4><dl>'+rows+'</dl><p class="mute fidn">Quick checks narrow the choices. They never prove an ID or that a mushroom is safe to eat.</p></div>'}
const _detail=detail;
detail=function(s){_detail(s);try{const card=document.querySelector('#ovl .card');if(!card||card.querySelector('#fidsec'))return;const html=cluesHtml(s);if(!html)return;
const gs=card.querySelector('.sec.gs');const anchor=gs||card.querySelector('.sec.la')||card.querySelector('.sec');
if(gs)gs.insertAdjacentHTML('afterend',html);else if(anchor)anchor.insertAdjacentHTML('afterend',html);else card.insertAdjacentHTML('beforeend',html);
card.querySelectorAll('.fkm').forEach(()=>{});}catch(e){}};

/* ---------- Quick Key ---------- */
const Q=[
 {k:'u',t:'Underside',o:[['g','Gills'],['r','False ridges (chanterelle)'],['p','Pores / sponge'],['t','Teeth / spines'],['o','Smooth, club, cup, jelly or puffball']]},
 {k:'st',t:'Stem features',o:[['r','Ring'],['v','Volva / sack at base'],['h','Hollow stem'],['k','Chalk-snap (brittle)'],['n','No stem (shelf / bracket)']]},
 {k:'sb',t:'Where it grows',o:[['cw','Conifer wood'],['hw','Hardwood (alder, birch, willow…)'],['g','Ground under spruce / hemlock'],['m','Moss / muskeg']]},
 {k:'sp',t:'Special test',o:[['m','Bleeds milk'],['b','Bruises blue'],['d','Bruises dark / red then black'],['s','Smells fruity, spicy or floury']]},
 {k:'c',t:'Cap color',o:[['w','White / cream'],['y','Yellow'],['o','Orange'],['r','Red / pink'],['n','Brown / tan'],['u','Purple / lilac'],['b','Blue'],['e','Green / olive'],['k','Black / dark grey']]}
];
let sel={};
const isDeadly=s=>s.h==='deadly';
const looksDeadly=s=>/deadly/i.test(s.x||'');
function matches(){return S.filter(s=>{const k=D.KEY[s.id];if(!k)return false;return Q.every(q=>{const v=sel[q.k];if(!v)return true;const have=k[q.k]||(q.k==='st'?[]:[]);if(q.k==='st'&&v==='n')return have.includes('n')||false;return have.includes(v)})})}
function badge(s){return '<span class="badge" style="--c:var('+H[s.h][1]+')">'+H[s.h][0]+'</span>'}
function keyHtml(){const M=matches();const dz=M.filter(isDeadly),lk=M.filter(s=>!isDeadly(s)&&looksDeadly(s));const anySel=Q.some(q=>sel[q.k]);
let h='<div class="fkq"><p class="mute" style="margin:0">Tap what you can see. Tap again to clear. Only the 181 ShroomDex species are listed.</p></div>';
Q.forEach(q=>{h+='<div class="fkq"><h4>'+q.t+'</h4>'+q.o.map(([v,l])=>'<button class="fkc" data-k="'+q.k+'" data-v="'+v+'" aria-pressed="'+(sel[q.k]===v)+'">'+l+'</button>').join('')+'</div>'});
h+='<div class="fkres"><p class="fkn">'+M.length+' of '+S.length+' species match'+(anySel?'':' (nothing picked yet)')+' · <button class="lnk" id="fkclr">Clear all</button></p>';
if(dz.length||lk.length){h+='<div class="fkdz" id="fkdz"><h4>⚠ Deadly look-alike warning</h4>';
if(dz.length)h+='<p><b>Deadly species still match:</b> '+dz.map(s=>E(s.n)).join(', ')+'.</p>';
if(lk.length)h+='<p><b>Matches with deadly look-alikes:</b> '+lk.map(s=>E(s.n)).join(', ')+'.</p>';
h+='<p>Field checks narrow the choices but never prove a mushroom is safe. Check the underside, dig out the base, take a spore print, and read each card’s Lookalikes.</p></div>'}
if(!M.length)h+='<p class="mute">No dex species match all of these. Clear one choice, or it may be a species that is not in your dex.</p>';
h+=M.map(s=>'<button class="fkm" data-id="'+s.id+'">'+(typeof art==='function'?art(s,''):'')+'<span><b>'+E(s.n)+'</b><i>'+E(s.l)+'</i><br>'+badge(s)+(looksDeadly(s)&&!isDeadly(s)?' <span class="badge" style="--c:var(--deadly)">Deadly look-alike</span>':'')+'</span></button>').join('');
h+='</div>';return h}

/* ---------- Tricks & Rain Check ---------- */
const TRICKS=[
 ["Slice test","Slice a puffball, button or egg top to bottom. A true puffball is uniform white, marshmallow-like inside. An Amanita button shows the outline of a cap, gills and stem. Slice morels lengthwise too: a true morel is one hollow chamber with the honeycomb cap attached at the bottom; false morels are chambered or cottony inside, and Verpa caps hang free like a thimble. A matsutake button has attached notched gills and no sack."],
 ["Dig the base","Lift the whole mushroom, base included. Amanita sacks, bulbs and rims are key clues, and the grisette’s fragile sack often stays in the soil. Yellow veil bits of the yellow-veiled amanita can drop into the soil around the base."],
 ["Fingernail scrape","Scrape the underside. True chanterelle ridges are blunt and stay attached. False chanterelle and brown roll-rim have thin gills that scrape off easily; roll-rim gills also bruise dark brown. Hedgehogs have spines, not ridges."],
 ["Chalk snap","A fresh russula or milk-cap stem snaps cleanly like chalk, and the flesh is brittle and crumbly."],
 ["Milk test","Nick or break a gill of a suspected milk-cap and watch the drops. Orange milk-caps have orange milk and may stain greenish; red hot milk-cap has white milk; spotted milk-cap has white milk that quickly turns yellow; velvety milk-cap has white milk. Russulas give no milk."],
 ["Squeeze the stem","Yellowfoot stems are hollow, puckered tubes. Tear chanterelle flesh: it pulls apart in strings like string cheese."],
 ["Spore print and spore dust","Take a spore print on paper or foil. On wood, rusty-brown dust on a ring zone or on lower caps points to deadly galerina or webcaps; honey mushroom spores are white. Velvet shank has white spores."],
 ["Smell test","Apricot: chanterelles (stronger in drier, fresh specimens). Spicy cinnamon: western matsutake. Floury: deadly galerina. Radish: lilac bonnet. Mealy: sweetbread mushroom. Fishy or shrimp-like: older shrimp russula. Gooseberry: gooseberry brittlegill. Sweet anise: sweetgrass tooth. Foul: stinking earthfan."],
 ["Bruise and wait","Press and wait 1–2 minutes. Some boletes stain blue quickly; a blue stain means slow down and re-check. King bolete pores do not blue. Blackening brittlegill turns red then black. Shrimp russula stems brown when handled."],
 ["Buried wood","Deadly galerina and honey mushroom can grow from buried wood, so a mushroom that seems to come from moss or soil may be on wood. Always check the spore print on small brown wood mushrooms."],
 ["Ketchikan rain-washed traps","Amanita warts can wash off, so a smooth cap after rain does not rule out an Amanita: dig the base and look for free gills and a ring. The rainbow chanterelle’s pink bloom can wash off. Hygrophanous caps (deadly galerina, woodtuft, butter cap, mower’s mushroom) look darker and striped when wet and pale when they dry. Wet, waterlogged pores or flesh can look like bruising. Wet slippery jack and larch bolete caps get slimy. Rain washes the sparkles off mica caps and splashes eggs out of bird’s nests."]
];
function tricksHtml(){return '<p class="mute" style="margin:0 0 6px">Offline field tests for Southeast Alaska, based on the US Forest Service Alaska guide, PNW Key Council and E-Flora BC.</p><div class="fkdz"><h4>⚠ Safety</h4><p>These tricks narrow the choices. They never prove a mushroom is safe to eat. Never eat a mushroom based on this app.</p></div>'+TRICKS.map(([t,p])=>'<div class="sec fktrick"><h4>'+t+'</h4><p>'+E(p)+'</p></div>').join('')}

let tab='key',fromId=null;
function render(){const body=tab==='key'?keyHtml():tricksHtml();
$('#ovl').innerHTML='<div class="ov"><div class="card fkcard"><h2>Field ID Key &amp; Tricks</h2><div class="fktabs"><button id="fkt1" aria-pressed="'+(tab==='key')+'">Quick Key</button><button id="fkt2" aria-pressed="'+(tab==='tricks')+'">Rain Check &amp; Tricks</button></div><div id="fkbody">'+body+'</div><button class="btn alt fkback" id="fkx">Close</button></div></div>';
$('#fkt1').onclick=()=>{tab='key';render()};$('#fkt2').onclick=()=>{tab='tricks';render()};
$('#fkx').onclick=()=>{close();if(!$('#dex').hidden)drawDex()};
const clr=$('#fkclr');if(clr)clr.onclick=()=>{sel={};render()};
document.querySelectorAll('#ovl .fkc').forEach(b=>b.onclick=()=>{const k=b.dataset.k;sel[k]=sel[k]===b.dataset.v?null:b.dataset.v;render()});
document.querySelectorAll('#ovl .fkm').forEach(b=>b.onclick=()=>{const s=byId(b.dataset.id);if(!s)return;detail(s);const x=$('#x');if(x)x.onclick=()=>{render()}});
}
function openFieldKey(t){tab=t||'key';render()}
window.openFieldKey=openFieldKey;

/* entry point in the Mushroomdex */
const _drawDex=drawDex;
drawDex=function(){_drawDex();try{const d=$('#dex');if(!d||d.querySelector('#fkopen'))return;const b=document.createElement('button');b.id='fkopen';b.className='fkbtn';b.innerHTML='Field ID Key &amp; Tricks<small>Offline tap-through Quick Key · Southeast Alaska Rain Check &amp; field tests</small>';
const dq=d.querySelector('#dq');if(dq)dq.insertAdjacentElement('afterend',b);else d.insertAdjacentElement('afterbegin',b);b.onclick=()=>openFieldKey('key')}catch(e){}};
if(!$('#dex').hidden)drawDex();
})();
