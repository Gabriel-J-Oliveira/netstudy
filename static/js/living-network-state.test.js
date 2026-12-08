const assert = require("node:assert/strict");
const State = require("./living-network-state.js");

class MemoryStorage {
  constructor() { this.values = new Map(); }
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  setItem(key, value) { this.values.set(key, value); }
}

const storage = new MemoryStorage();
storage.setItem("netstudy:attempts:v1", "tentativa intocada");
let state = State.createDefaultState();
assert.equal(state.schemaVersion, 1);
assert.equal(State.save(storage, state).ok, true);
assert.deepEqual(State.load(storage).state, state);
assert.equal(storage.getItem("netstudy:attempts:v1"), "tentativa intocada");

state = State.reduce(state, {type: "ART", value: "digital-frontier"});
state = State.reduce(state, {type: "INFRA", value: "expanding-office"});
state = State.reduce(state, {type: "SCREEN", value: "journey"});
assert.equal(State.save(storage, state).ok, true);
assert.deepEqual(State.load(storage).state, state, "navegação e seletor preservam estado ao recarregar");

const invalid = {...state, campaignProgress: 99};
assert.equal(State.valid(invalid), false);
assert.equal(State.valid({...state,mission:{...state.mission,responses:[{values:{responder:"host-inexistente"}},null,null]}}),false,"referência de resposta restaurada inexistente é recusada");
assert.equal(State.valid({...state,practical:{...state.practical,stage:"interpret",ran:false}}),false,"evento não pode aparecer antes da simulação");
assert.throws(() => State.reduce(state, {type: "SCREEN", value: "missing"}), TypeError);

const resetMission = State.reduce(state, {type: "RESET_MISSION"});
assert.equal(resetMission.mission.sceneStep, 0);
assert.equal(resetMission.campaignProgress, state.campaignProgress);
assert.equal(resetMission.artStyle, state.artStyle);

storage.setItem(State.STORAGE_KEY, "{");
const beforeCorruptRead = storage.getItem(State.STORAGE_KEY);
const corrupt = State.load(storage);
assert.equal(corrupt.ok, false);
assert.equal(storage.getItem(State.STORAGE_KEY), beforeCorruptRead, "leitura corrompida não é sobrescrita silenciosamente");

const failingStorage = {getItem(){return null;},setItem(){throw new Error("quota");}};
assert.equal(State.save(failingStorage, State.createDefaultState()).ok, false);
assert.equal(State.STORAGE_KEY, "netstudy:living-network:prototype:v1");

let practice = State.createDefaultState();
for(let i=0;i<6;i++) practice=State.reduce(practice,{type:"SCENE_STEP",delta:1});
assert.equal(practice.mission.sceneStep,6);
practice=State.reduce(practice,{type:"PRACTICE_RESPONSE",index:0,response:{values:{responder:"pc-b"}}});
practice=State.reduce(practice,{type:"PRACTICE_RESULT",index:0,correct:true,feedback:"Evidência lida."});
practice=State.reduce(practice,{type:"PRACTICE_NEXT"});
assert.equal(practice.mission.practiceIndex,1);
practice=State.reduce(practice,{type:"RESET_DEMO"});
assert.equal(practice.mission.complete,false);
assert.equal(practice.practical.ran,false);

console.log("Living Network state: schema, armazenamento isolado, recuperação, corrupção, falha e transições aprovados.");
