const stage = new Konva.Stage({
container: "canvas-container",
width: 900,
height: 700
});

const layer = new Konva.Layer();
stage.add(layer);

let parts = {};
let historyStack = [];

let recognition = null;
let micOn = false;
let currentLang = "en-IN";


// ================= POSITIONS =================

const POS={

face:{x:300,y:80,w:300,h:350},

hair:{x:260,y:-40,w:380,h:220},

eyebrow:{x:360,y:180,w:160,h:60},

eyes:{x:365,y:220,w:160,h:80},

nose:{x:390,y:280,w:120,h:100},

mouth:{x:370,y:350,w:170,h:90},

beard:{x:350,y:420,w:200,h:140}

}


// ================= ADD PART =================

function addPart(type,file){

const img = new Image();

img.onload=function(){

if(parts[type]) parts[type].destroy();

const p = POS[type];

const node = new Konva.Image({
image: img,
x:p.x,
y:p.y,
width:p.w,
height:p.h,
draggable:true
});

// ⭐ shading enable
node.cache();
node.filters([Konva.Filters.Brighten]);
node.brightness(0);

parts[type]=node;

historyStack.push(type);

layer.add(node);
layer.draw();

}

img.src="/static/assets/"+type+"/"+file;

}


function resizeWidth(part, value) {
    let obj = parts[part];
    if (!obj) return;

    obj.width(obj.width() + value);
    obj.getLayer().batchDraw();   // 🔥 important
}

function resizeHeight(part, value) {
    let obj = parts[part];
    if (!obj) return;

    obj.height(obj.height() + value);
    obj.getLayer().batchDraw();   // 🔥 important
}


// ================= MOVE =================

function move(type,dx,dy){

if(parts[type]){

parts[type].x(parts[type].x()+dx);
parts[type].y(parts[type].y()+dy);

layer.draw();

}

}


// ================= RESIZE =================

function resize(type,val){

if(parts[type]){

parts[type].scaleX(parts[type].scaleX() + val/100);
parts[type].scaleY(parts[type].scaleY() + val/100);

layer.draw();

}

}


// ================= SHADE =================

function shade(type,val){

if(parts[type]){

parts[type].brightness(parts[type].brightness()+val);

layer.draw();

}

}


// ================= DELETE =================

function removePart(type){

if(parts[type]){

parts[type].destroy();
delete parts[type];

layer.draw();

}

}


// ================= UNDO =================

function undoLast(){

if(historyStack.length>0){

let last = historyStack.pop();

if(parts[last]){

parts[last].destroy();
delete parts[last];

}

layer.draw();

}

}


// ================= CLEAR =================

function clearCanvas(){

layer.destroyChildren();
parts={};
historyStack=[];

layer.draw();

}


// ================= ZOOM =================

function zoomIn(){

stage.scale({
x:stage.scaleX()*1.1,
y:stage.scaleY()*1.1
});

stage.draw();

}

function zoomOut(){

stage.scale({
x:stage.scaleX()*0.9,
y:stage.scaleY()*0.9
});

stage.draw();

}


// ================= DOWNLOAD =================

function downloadCanvas(){
const url = stage.toDataURL();
const a = document.createElement("a");
a.href=url;
a.download="sketch.png";
a.click();
}


// ================= AI SENTENCE PARSER =================

function parseSentence(txt){

// ✅ ADD THIS BLOCK HERE 👇 (TOP OF FUNCTION)

txt = txt.toLowerCase().trim();

txt = txt
.replace(/கண்/g,"eye")
.replace(/மூக்கு/g,"nose")
.replace(/முடி/g,"hair")
.replace(/வாய்/g,"mouth")
.replace(/புருவம்/g,"eyebrow")

.replace(/आंख/g,"eye")
.replace(/नाक/g,"nose")
.replace(/बाल/g,"hair")
.replace(/मुंह/g,"mouth")
.replace(/भौं/g,"eyebrow");

txt = txt
.replace(/பெரிய/g,"big")
.replace(/சின்ன/g,"small")
.replace(/நீள/g,"long")
.replace(/குறுகிய/g,"short")

.replace(/बड़ा/g,"big")
.replace(/छोटा/g,"small")
.replace(/लंबा/g,"long");

txt = txt
.replace(/மேலே/g,"up")
.replace(/கீழே/g,"down")
.replace(/இடது/g,"left")
.replace(/வலது/g,"right")

.replace(/ऊपर/g,"up")
.replace(/नीचे/g,"down")
.replace(/बायाँ/g,"left")
.replace(/दायाँ/g,"right");

console.log("FINAL COMMAND:", txt);


// ---------- FACE ----------


if(txt.includes("round face")) addPart("face","face_round.png");
if(txt.includes("square face")) addPart("face","face_square.png");
if(txt.includes("long face")) addPart("face","face_long.png");
if(txt.includes("narrow face")) addPart("face","face_narrow.png");
if(txt.includes("oval face")) addPart("face","face_oval_soft.png");


if(txt.includes("wide face")) addPart("face","face_wide.png");
if(txt.includes("broad face"))addPart("face","face_broad.png");
if(txt.includes("test face")) addPart("face","face_test.png");

// ---------- EYES ----------

if(
    txt.includes("eye") || txt.split(" ").includes("i") || txt.includes("eyes")
){

    // TYPES
    if(txt.includes("big") || txt.includes("wide"))
    addPart("eyes","eye_big.png");

    if(txt.includes("small") || txt.includes("narrow"))
    addPart("eyes","eye_narrow.png");

    if(txt.includes("almond"))
    addPart("eyes","eye_almond.png");

    if(txt.includes("classic"))
    addPart("eyes","eye_classic.png");
      
    if(txt.includes("dark"))
    addPart("eyes","eye_dark.png");

    if(txt.includes("wide"))
    addPart("eyes","eye_wide.png");

    if(txt.includes("deep"))    
    addPart("eyes","eye_deep.png");

    if(txt.includes("natural"))
    addPart("eyes","eye_natural.png");
    
    if(txt.includes("test"))
    addPart("eyes","eye_test.png");

    if(txt.includes("small"))
    addPart("eyes","eye_small.png");

    // MOVE
    if(txt.includes("right")) move("eyes",10,0);
    if(txt.includes("left")) move("eyes",-10,0);
    if(txt.includes("up")) move("eyes",0,-10);
    if(txt.includes("down")) move("eyes",0,10);

    // 👁️ CUSTOM EYE SHAPE (FIRST PRIORITY)

if(txt.includes("long eye") || txt.includes("wide eye")){
    resizeWidth("eyes", 15);   // side length increase
    resizeHeight("eyes", -5);  // height reduce
}

else if(txt.includes("short eye")){
    resizeWidth("eyes", 10);   // width konjam increase
    resizeHeight("eyes", -10); // height strong reduce 🔥
}


// NORMAL RESIZE (SECOND PRIORITY)

if(txt.includes("increase eye"))
    resize("eyes", 10);

if(txt.includes("reduce eye"))
    resize("eyes", -10);


    // SHADE
    if(txt.includes("dark"))
    shade("eyes",-0.3);

    if(txt.includes("light"))
    shade("eyes",0.3);
}



// ---------- EYEBROW ----------

if(txt.includes("normal eyebrow"))
addPart("eyebrow","eyebrow.png");

if(txt.includes("arched eyebrow"))
addPart("eyebrow","eyebrow_arched.png");

if(txt.includes("curved eyebrow"))
addPart("eyebrow","eyebrow_curved.png");

if(txt.includes("light eyebrow"))
addPart("eyebrow","eyebrow_light.png");

if(txt.includes("soft eyebrow"))
addPart("eyebrow","eyebrow_soft_curve.png");

if(txt.includes("straight eyebrow"))
addPart("eyebrow","eyebrow_straight.png");

if(txt.includes("thick eyebrow"))
addPart("eyebrow","eyebrow_thick.png");

if(txt.includes("thin eyebrow"))
addPart("eyebrow","eyebrow_thin.png");

if(txt.includes("test eyebrow"))
addPart("eyebrow","eyebrow_test.png");



if(txt.includes("classic eyebrow") || txt.includes("classic eyebrow"))
addPart("eyebrow","eyebrow_classic.png");

// ---------- EYEBROW SHADE ----------
if(txt.includes("eyebrow")){

   if(txt.includes("dark")) shade("eyebrow",-0.4);

   else if(txt.includes("light")) shade("eyebrow",0.4);

   else if(txt.includes("medium")) shade("eyebrow",0);

}



// ---------- NOSE ----------


if(txt.includes("long nose")) addPart("nose","nose_long.png");
if(txt.includes("flat nose")) addPart("nose","nose_flat.png");
if(txt.includes("wide nose")) addPart("nose","nose_wide.png");
if(txt.includes("long round nose")) addPart("nose","nose_long_round.png");


if(txt.includes("sharp nose")) addPart("nose","nose_sharp.png");
if(txt.includes("test nose")) addPart("nose","nose_test.png");
if(txt.includes("small nose")) addPart("nose","nose_small.png");
if(txt.includes("nose_straight")) addPart("nose","nose_straight.png");

if(
        txt.includes("straight") ||
        txt.includes("straight") ||
        txt.includes("trite") ||
        txt.includes("tried")
    ){
        addPart("nose","nose_straight.png");
    

}


if(txt.includes("nose right")) move("nose",10,0);
if(txt.includes("nose left")) move("nose",-10,0);
if(txt.includes("nose up")) move("nose",0,-10);
if(txt.includes("nose down")) move("nose",0,10);

if(txt.includes("increase nose")) resize("nose",10);
if(txt.includes("reduce nose")) resize("nose",-10);


// ---------- NOSE SHADE ----------
if(txt.includes("nose")){

   if(txt.includes("dark")) shade("nose",-0.4);

   else if(txt.includes("light")) shade("nose",0.4);

   else if(txt.includes("medium")) shade("nose",0);

}



// ---------- MOUTH ----------

if(txt.includes("small mouth")) addPart("mouth","mouth_small.png");
if(txt.includes("wide mouth")) addPart("mouth","mouth_wide.png");
if(txt.includes("thin mouth")) addPart("mouth","mouth_thin.png");
if(txt.includes("thick mouth")) addPart("mouth","mouth_thick.png");
if(txt.includes("medium mouth"))addPart("mouth","mouth_medium.png");



if(txt.includes("test mouth")) addPart("mouth","mouth_test.png");
if(txt.includes("light mouth")) addPart("mouth","mouth_light.png");
if(txt.includes("thin mouth")) addPart("mouth","mouth_thin.png");
if(txt.includes("normal mouth"))addPart("mouth","mouth_normal.png");


if(txt.includes("mouth right")) move("mouth",10,0);
if(txt.includes("mouth left")) move("mouth",-10,0);
if(txt.includes("mouth up")) move("mouth",0,-10);
if(txt.includes("mouth down")) move("mouth",0,10);

if(txt.includes("increase mouth")) resize("mouth",10);
if(txt.includes("reduce mouth")) resize("mouth",-10);


// ---------- MOUTH SHADE ----------
if(txt.includes("mouth")){

   if(txt.includes("dark")) shade("mouth",-0.4);

   else if(txt.includes("light")) shade("mouth",0.4);

   else if(txt.includes("medium")) shade("mouth",0);


}


// ---------- HAIR ----------

// support hair, air, year
if(
    (txt.includes("hair") || txt.includes("air") || txt.includes("year"))
){

    if(txt.includes("short"))
    addPart("hair","hair_short.png");

    if(txt.includes("spiky") || txt.includes("spike"))
    addPart("hair","hair_spiky.png");

    if(txt.includes("messy"))
    addPart("hair","hair_messy_short.png");

    if(txt.includes("long"))
    addPart("hair","longhair.png");

    if(txt.includes("bald"))
    addPart("hair","hair_bald.png");


    
    if(txt.includes("test"))
    addPart("hair","hair_test.png");

    if(txt.includes("light"))
    addPart("hair","hair_light.png");

    if(txt.includes("natural"))
    addPart("hair","hair_short_natural.png");

    if(txt.includes("classic"))
    addPart("hair","hair_classic.png");


    
    
}


// RESIZE HAIR (supports hair, air, year)

if(
    txt.includes("increase hair") ||
    txt.includes("increase air") ||
    txt.includes("increase year")
){
    resize("hair",10);
}

if(
    txt.includes("reduce hair") ||
    txt.includes("reduce air") ||
    txt.includes("reduce year")
){
    resize("hair",-10);
}


// ---------- HAIR MOVE + RESIZE ----------

// MOVE
if(txt.includes("hair right")) move("hair",10,0);
if(txt.includes("hair left")) move("hair",-10,0);
if(txt.includes("hair up")) move("hair",0,-10);
if(txt.includes("hair down")) move("hair",0,10);


// RESIZE
if(txt.includes("increase hair")) resize("hair",4);
if(txt.includes("reduce hair")) resize("hair",-4);


// ---------- BEARD ----------


if(txt.includes("full beard"))
addPart("beard","full_beard.png");

if(txt.includes("short beard"))
addPart("beard","short_beard.png");

if(txt.includes("long beard"))
addPart("beard","long_beard.png");

if(txt.includes("light beard"))
addPart("beard","light_beard.png");

if(txt.includes("no beard") || txt.includes("remove beard"))
removePart("beard");


// MOVE
if(txt.includes("beard right")) move("beard",10,0);
if(txt.includes("beard left")) move("beard",-10,0);
if(txt.includes("beard up")) move("beard",0,-10);
if(txt.includes("beard down")) move("beard",0,10);


// RESIZE
if(txt.includes("increase beard")) resize("beard",10);
if(txt.includes("reduce beard")) resize("beard",-10);



// ---------- SHADE ----------

if(txt.includes("dark eye")) shade("eyes",-0.3);
if(txt.includes("light eye")) shade("eyes",0.3);

if(txt.includes("dark nose")) shade("nose",-0.3);
if(txt.includes("light nose")) shade("nose",0.3);

if(txt.includes("dark mouth")) shade("mouth",-0.3);
if(txt.includes("light mouth")) shade("mouth",0.3);



// ---------- FACE RESIZE (FIXED) ----------

if(txt.includes("face") && txt.includes("increase")){
resize("face",20);
}

if(txt.includes("face") && txt.includes("reduce")){
resize("face",-20);
}

// ---------- EYE RESIZE FIX ----------

if(txt.includes("eye")){

if(txt.includes("increase") || txt.includes("big")){
resize("eyes",10);
}

if(txt.includes("reduce") || txt.includes("small")){
resize("eyes",-10);
}

}

// NOSE
if(txt.includes("nose") && txt.includes("increase")){
resize("nose",10);
}

if(txt.includes("nose") && txt.includes("reduce")){
resize("nose",-10);
}

// MOUTH
if(txt.includes("mouth") && txt.includes("increase")){
resize("mouth",10);
}

if(txt.includes("mouth") && txt.includes("reduce")){
resize("mouth",-10);
}


// ---------- DELETE ----------

if(txt.includes("delete mouth")) removePart("mouth");
if(txt.includes("delete nose")) removePart("nose");
if(txt.includes("delete eyes")) removePart("eyes");


// ---------- UNDO ----------

if(txt.includes("undo")) undoLast();

}


// ================= VOICE =================

function startVoice(){

if(!recognition){

recognition=new webkitSpeechRecognition();
recognition.continuous=true;
recognition.lang=currentLang;

recognition.onresult=function(e){

let txt=e.results[e.results.length-1][0].transcript.toLowerCase();

console.log("Heard:",txt);

parseSentence(txt);

};

}

if(!micOn){

recognition.start();
micOn=true;

document.getElementById("voiceBtn").innerText="🔴 Stop Voice";

}else{

recognition.stop();
micOn=false;

document.getElementById("voiceBtn").innerText="🎤 Start Voice";

}

}

document.getElementById("voiceBtn").onclick=startVoice;


// ================= LANGUAGE =================

function setLanguage(lang){

currentLang=lang;

if(recognition){
recognition.lang=lang;
}

alert("Language switched");

}