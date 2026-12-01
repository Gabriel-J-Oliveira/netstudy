(() => {
  "use strict";
  const PROTOCOLS = ["lldp", "cdp"];
  const ADVERTISEMENT_INTERVAL_SECONDS = 5;
  const DEFAULT_TTL_SECONDS = 15;
  const MAX_SIMULATION_SECONDS = 300;

  const DEFAULT_DEVICES = [
    {id:"core", name:"SW-CORE", type:"switch", vendor:"Cisco", systemName:"SW-CORE", chassisId:"mac:00:00:00:00:00:01", capabilities:["Bridge","Switch"], managementAddress:"192.168.10.2", ports:["Gi0/1","Gi0/2"], protocols:{lldp:{supported:true,tx:true,rx:true},cdp:{supported:true,tx:true,rx:true}}},
    {id:"admin", name:"SW-ADM", type:"switch", vendor:"Cisco", systemName:"SW-ADM", chassisId:"mac:00:00:00:00:00:02", capabilities:["Bridge","Switch"], managementAddress:"192.168.10.3", ports:["Gi0/24","Gi0/5"], protocols:{lldp:{supported:true,tx:true,rx:true},cdp:{supported:true,tx:true,rx:true}}},
    {id:"finance", name:"SW-FIN", type:"switch", vendor:"Other", systemName:"SW-FIN", chassisId:"mac:00:00:00:00:00:03", capabilities:["Bridge","Switch"], managementAddress:"192.168.10.4", ports:["Gi0/24","Gi0/8","Gi0/10"], protocols:{lldp:{supported:true,tx:true,rx:true},cdp:{supported:false,tx:false,rx:false}}},
    {id:"ap", name:"AP-01", type:"access-point", vendor:"Other", systemName:"AP-01", chassisId:"mac:00:00:00:00:00:04", capabilities:["WLAN","Bridge"], managementAddress:"192.168.10.5", ports:["Eth0"], protocols:{lldp:{supported:true,tx:true,rx:true},cdp:{supported:false,tx:false,rx:false}}},
    {id:"phone", name:"TEL-01", type:"phone", vendor:"Other", systemName:"TEL-01", chassisId:"mac:00:00:00:00:00:05", capabilities:["Telephone"], managementAddress:"192.168.10.6", ports:["Eth0"], protocols:{lldp:{supported:true,tx:true,rx:true},cdp:{supported:false,tx:false,rx:false}}},
  ];
  const DEFAULT_LINKS = [
    {id:"core-admin", a:{deviceId:"core",portId:"Gi0/1"}, b:{deviceId:"admin",portId:"Gi0/24"}, status:"up"},
    {id:"core-finance", a:{deviceId:"core",portId:"Gi0/2"}, b:{deviceId:"finance",portId:"Gi0/24"}, status:"up"},
    {id:"admin-ap", a:{deviceId:"admin",portId:"Gi0/5"}, b:{deviceId:"ap",portId:"Eth0"}, status:"up"},
    {id:"finance-phone", a:{deviceId:"finance",portId:"Gi0/8"}, b:{deviceId:"phone",portId:"Eth0"}, status:"up"},
  ];

  const copy = (value) => JSON.parse(JSON.stringify(value));
  function createNetwork({devices = DEFAULT_DEVICES, links = DEFAULT_LINKS, ttlSeconds = DEFAULT_TTL_SECONDS} = {}) {
    return {version:1, timeSeconds:0, ttlSeconds, devices:copy(devices), links:copy(links), neighbors:[]};
  }
  const device = (network, id) => network.devices.find((item) => item.id === id);
  const portExists = (network, endpoint) => Boolean(device(network, endpoint.deviceId)?.ports.includes(endpoint.portId));
  function linkEndpoints(link, endpoint) {
    if (link.a.deviceId === endpoint.deviceId && link.a.portId === endpoint.portId) return link.b;
    if (link.b.deviceId === endpoint.deviceId && link.b.portId === endpoint.portId) return link.a;
    return null;
  }
  function setProtocol(network, deviceId, protocol, config) {
    if (!PROTOCOLS.includes(protocol) || !device(network, deviceId)) throw new Error("unknown-device-or-protocol");
    const current = device(network, deviceId).protocols[protocol];
    if (!current?.supported) throw new Error("protocol-not-supported");
    for (const key of ["tx","rx"]) if (key in config && typeof config[key] !== "boolean") throw new Error("invalid-protocol-setting");
    Object.assign(current, config);
    return network;
  }
  function upsertNeighbor(network, receiver, receiverPort, remote, remotePort, protocol) {
    const key = (entry) => entry.localDeviceId === receiver.id && entry.localPortId === receiverPort && entry.protocol === protocol && entry.remoteDeviceId === remote.id;
    const existing = network.neighbors.find(key);
    const row = {
      localDeviceId:receiver.id, localPortId:receiverPort, remoteDeviceId:remote.id, remotePortId:remotePort,
      protocol, chassisId:remote.chassisId, systemName:remote.systemName || "Não anunciado",
      capabilities:[...(remote.capabilities || [])], managementAddress:remote.managementAddress || null,
      lastSeenAt:network.timeSeconds, expiresAt:network.timeSeconds + network.ttlSeconds,
    };
    if (existing) Object.assign(existing, row); else network.neighbors.push(row);
    return row;
  }
  function advertise(network, sourceId, protocol = "lldp") {
    const source = device(network, sourceId);
    if (!source || !PROTOCOLS.includes(protocol)) throw new Error("unknown-device-or-protocol");
    const localProtocol = source.protocols[protocol];
    if (!localProtocol?.supported || !localProtocol.tx) return [];
    const events = [];
    for (const link of network.links) {
      if (link.status !== "up") continue;
      const endpoint = link.a.deviceId === sourceId ? link.a : link.b.deviceId === sourceId ? link.b : null;
      if (!endpoint) continue;
      const peerEndpoint = linkEndpoints(link, endpoint);
      const peer = device(network, peerEndpoint?.deviceId);
      const remoteProtocol = peer?.protocols[protocol];
      if (!peer || !remoteProtocol?.supported || !remoteProtocol.rx) continue;
      const row = upsertNeighbor(network, peer, peerEndpoint.portId, source, endpoint.portId, protocol);
      events.push({type:"advertisement-received", protocol, sourceDeviceId:source.id, sourcePortId:endpoint.portId,
        destinationDeviceId:peer.id, destinationPortId:peerEndpoint.portId, linkId:link.id, neighbor:copy(row)});
    }
    return events;
  }
  function purgeExpired(network) {
    const expired = network.neighbors.filter((entry) => entry.expiresAt <= network.timeSeconds);
    network.neighbors = network.neighbors.filter((entry) => entry.expiresAt > network.timeSeconds);
    return expired.map((entry) => ({type:"neighbor-expired", protocol:entry.protocol, sourceDeviceId:entry.remoteDeviceId,
      destinationDeviceId:entry.localDeviceId, destinationPortId:entry.localPortId, linkId:network.links.find((link) => linkEndpoints(link,{deviceId:entry.localDeviceId,portId:entry.localPortId})?.deviceId === entry.remoteDeviceId)?.id || null,
      neighbor:copy(entry)}));
  }
  function advanceTime(network, seconds = ADVERTISEMENT_INTERVAL_SECONDS) {
    if (!Number.isInteger(seconds) || seconds < 1 || seconds % ADVERTISEMENT_INTERVAL_SECONDS !== 0 || network.timeSeconds + seconds > MAX_SIMULATION_SECONDS) {
      throw new Error("invalid-or-excessive-time-step");
    }
    const events = [];
    for (let elapsed = 0; elapsed < seconds; elapsed += ADVERTISEMENT_INTERVAL_SECONDS) {
      network.timeSeconds += ADVERTISEMENT_INTERVAL_SECONDS;
      for (const item of network.devices) {
        for (const protocol of PROTOCOLS) events.push(...advertise(network, item.id, protocol));
      }
      events.push(...purgeExpired(network));
    }
    return events;
  }
  function disconnect(network, linkId) {
    const index = network.links.findIndex((link) => link.id === linkId);
    if (index < 0) throw new Error("link-not-found");
    const [link] = network.links.splice(index, 1);
    const removed = network.neighbors.filter((entry) =>
      (entry.localDeviceId === link.a.deviceId && entry.localPortId === link.a.portId && entry.remoteDeviceId === link.b.deviceId) ||
      (entry.localDeviceId === link.b.deviceId && entry.localPortId === link.b.portId && entry.remoteDeviceId === link.a.deviceId));
    network.neighbors = network.neighbors.filter((entry) => !removed.includes(entry));
    return {link:copy(link), removed:removed.map(copy)};
  }
  function connect(network, id, a, b) {
    if (!id || !portExists(network,a) || !portExists(network,b) || a.deviceId === b.deviceId || network.links.some((link) => link.id === id)) throw new Error("invalid-connection");
    const occupied = (endpoint) => network.links.some((link) => link.a.deviceId === endpoint.deviceId && link.a.portId === endpoint.portId || link.b.deviceId === endpoint.deviceId && link.b.portId === endpoint.portId);
    if (occupied(a) || occupied(b)) throw new Error("interface-already-connected");
    const link = {id,a:copy(a),b:copy(b),status:"up"}; network.links.push(link); return copy(link);
  }
  function getNeighbors(network, localDeviceId, protocol = null) {
    return network.neighbors.filter((entry) => entry.localDeviceId === localDeviceId && (!protocol || entry.protocol === protocol) && entry.expiresAt > network.timeSeconds)
      .map((entry) => ({...copy(entry), ttlRemaining:entry.expiresAt - network.timeSeconds}))
      .sort((a,b) => a.localPortId.localeCompare(b.localPortId) || a.protocol.localeCompare(b.protocol));
  }
  function discoveredLinks(network) {
    return network.links.map((link) => ({...copy(link), discoveredFromA:network.neighbors.some((entry)=>entry.localDeviceId===link.a.deviceId&&entry.localPortId===link.a.portId&&entry.remoteDeviceId===link.b.deviceId),
      discoveredFromB:network.neighbors.some((entry)=>entry.localDeviceId===link.b.deviceId&&entry.localPortId===link.b.portId&&entry.remoteDeviceId===link.a.deviceId)}));
  }

  const api = {PROTOCOLS, ADVERTISEMENT_INTERVAL_SECONDS, DEFAULT_TTL_SECONDS, MAX_SIMULATION_SECONDS, DEFAULT_DEVICES, DEFAULT_LINKS,
    createNetwork, setProtocol, advertise, advanceTime, disconnect, connect, getNeighbors, discoveredLinks};
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window !== "undefined") window.NetStudyLldpModel = api;
})();
