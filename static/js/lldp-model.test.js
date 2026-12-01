const assert = require("node:assert/strict");
const model = require("./lldp-model.js");

const net = model.createNetwork();
assert.equal(net.links.length, 4);
assert.deepEqual(model.getNeighbors(net,"core"), []);
model.advertise(net,"admin");
model.advertise(net,"finance");
assert.deepEqual(model.getNeighbors(net,"core").map((row)=>[row.localPortId,row.systemName,row.remotePortId]),[
  ["Gi0/1","SW-ADM","Gi0/24"],["Gi0/2","SW-FIN","Gi0/24"],
]);
assert.equal(model.getNeighbors(net,"core").some((row)=>row.systemName==="AP-01"),false);
assert.equal(model.getNeighbors(net,"core").some((row)=>row.systemName==="TEL-01"),false);
assert.equal(model.discoveredLinks(net).filter((link)=>link.discoveredFromA||link.discoveredFromB).length,4);

const expiry = model.createNetwork();
for (const item of expiry.devices) if (item.protocols.cdp?.supported) model.setProtocol(expiry,item.id,"cdp",{tx:false});
model.advertise(expiry,"admin");
model.setProtocol(expiry,"admin","lldp",{tx:false});
model.advanceTime(expiry,5); assert.equal(model.getNeighbors(expiry,"core")[0].ttlRemaining,10);
model.advanceTime(expiry,5); assert.equal(model.getNeighbors(expiry,"core")[0].ttlRemaining,5);
const expired = model.advanceTime(expiry,5);
assert.equal(expired.some((event)=>event.type==="neighbor-expired"&&event.destinationDeviceId==="core"),true);
assert.equal(model.getNeighbors(expiry,"core").some((row)=>row.remoteDeviceId==="admin"),false);

const direction = model.createNetwork();
model.setProtocol(direction,"finance","lldp",{tx:false,rx:true});
model.advertise(direction,"core");
assert.equal(model.getNeighbors(direction,"finance").length,1);
assert.equal(model.getNeighbors(direction,"core").length,0);
assert.equal(direction.links[1].status,"up");

const mix = model.createNetwork({devices:[
  {id:"cisco",name:"Cisco",type:"switch",systemName:"Cisco",chassisId:"x",ports:["Gi0/1"],capabilities:["Bridge"],protocols:{lldp:{supported:true,tx:true,rx:true},cdp:{supported:true,tx:true,rx:true}}},
  {id:"other",name:"Outro",type:"switch",systemName:"Outro",chassisId:"y",ports:["p1"],capabilities:["Bridge"],protocols:{lldp:{supported:true,tx:true,rx:true},cdp:{supported:false,tx:false,rx:false}}},
],links:[{id:"c-o",a:{deviceId:"cisco",portId:"Gi0/1"},b:{deviceId:"other",portId:"p1"},status:"up"}]});
model.advertise(mix,"cisco","cdp"); assert.equal(model.getNeighbors(mix,"other","cdp").length,0);
model.advertise(mix,"cisco","lldp"); assert.equal(model.getNeighbors(mix,"other","lldp").length,1);
model.setProtocol(mix,"cisco","lldp",{tx:false});
model.setProtocol(mix,"other","lldp",{tx:false,rx:true});
model.advertise(mix,"other","lldp"); assert.equal(model.getNeighbors(mix,"cisco","lldp").length,0);

const moved = model.createNetwork();
model.advertise(moved,"ap");
assert.equal(model.getNeighbors(moved,"admin").length,1);
model.disconnect(moved,"admin-ap");
assert.equal(model.getNeighbors(moved,"admin").length,0);
model.connect(moved,"finance-ap",{deviceId:"finance",portId:"Gi0/10"},{deviceId:"ap",portId:"Eth0"});
model.advertise(moved,"ap");
assert.equal(model.getNeighbors(moved,"finance")[0].remotePortId,"Eth0");
assert.equal(moved.links.length,4);
assert.throws(()=>model.advanceTime(moved,301),/invalid-or-excessive-time-step/);
assert.throws(()=>model.connect(moved,"bad",{deviceId:"finance",portId:"Gi0/24"},{deviceId:"ap",portId:"Eth0"}),/already-connected/);
console.log("LLDP/CDP model: vizinhança imediata, direção, compatibilidade, TTL, reconexão e limites aprovados.");
