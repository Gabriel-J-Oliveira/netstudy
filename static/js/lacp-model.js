(() => {
  "use strict";

  const LINK_CAPACITY_MBPS = 1000;
  const MAX_MEMBERS = 2;
  const MAX_FLOWS = 16;
  const clone = (value) => JSON.parse(JSON.stringify(value));

  function normalizeEndpoint(input, defaults) {
    return {...defaults, ...(input || {})};
  }

  function createGroup(config = {}) {
    const modeA = config.modeA === "passive" ? "passive" : "active";
    const modeB = config.modeB === "passive" ? "passive" : "active";
    const systemA = {id:"SW1", key:10, ...(config.systemA || {})};
    const systemB = {id:"SW2", key:20, ...(config.systemB || {})};
    const inputs = (config.members || [{id:"member-1"},{id:"member-2"}]).slice(0, MAX_MEMBERS);
    const members = inputs.map((member, index) => {
      const localInput = member.local || {};
      const remoteInput = member.remote || {};
      const localKey = localInput.key ?? systemA.key;
      const remoteKey = remoteInput.key ?? systemB.key;
      const localPort = localInput.portId || `Gi0/${index + 1}`;
      const remotePort = remoteInput.portId || `Gi0/${index + 1}`;
      const local = normalizeEndpoint(localInput, {
        systemId:systemA.id, portId:localPort, key:localKey,
        partnerSystemId:systemB.id, partnerPortId:remotePort, partnerKey:remoteKey,
        speed:1000, duplex:"full",
      });
      const remote = normalizeEndpoint(remoteInput, {
        systemId:systemB.id, portId:remotePort, key:remoteKey,
        partnerSystemId:systemA.id, partnerPortId:localPort, partnerKey:localKey,
        speed:1000, duplex:"full",
      });
      return {id:String(member.id || `member-${index + 1}`), available:member.available !== false, local, remote};
    });

    const first = members[0];
    const negotiationStarted = modeA === "active" || modeB === "active";
    const evaluated = members.map((member) => {
      const reasons = [];
      if (!first || member.local.systemId !== first.local.systemId || member.local.key !== first.local.key) reasons.push("local-group-key-mismatch");
      if (!first || member.remote.systemId !== first.remote.systemId || member.remote.key !== first.remote.key) reasons.push("remote-group-key-mismatch");
      if (!first || member.local.partnerSystemId !== first.local.partnerSystemId || member.local.partnerKey !== first.local.partnerKey) reasons.push("local-partner-association-mismatch");
      if (!first || member.remote.partnerSystemId !== first.remote.partnerSystemId || member.remote.partnerKey !== first.remote.partnerKey) reasons.push("remote-partner-association-mismatch");
      if (member.local.partnerSystemId !== member.remote.systemId || member.remote.partnerSystemId !== member.local.systemId) reasons.push("partner-system-mismatch");
      if (member.local.partnerPortId !== member.remote.portId || member.remote.partnerPortId !== member.local.portId) reasons.push("partner-port-mismatch");
      if (member.local.partnerKey !== member.remote.key || member.remote.partnerKey !== member.local.key) reasons.push("partner-key-mismatch");
      if (member.local.speed !== member.remote.speed) reasons.push("speed-mismatch");
      if (member.local.duplex !== member.remote.duplex) reasons.push("duplex-mismatch");
      const compatible = reasons.length === 0;
      return {...member, compatible, compatibilityReasons:reasons, selected:negotiationStarted && member.available && compatible};
    });
    const selectedMemberIds = evaluated.filter((member) => member.selected).map((member) => member.id);
    const state = selectedMemberIds.length ? "up" : "down";
    return {
      protocol:"LACP", modeA, modeB, systems:{a:systemA,b:systemB}, negotiationStarted,
      members:evaluated, selectedMemberIds, state,
      nominalCapacityMbpsPerDirection:selectedMemberIds.length * LINK_CAPACITY_MBPS,
      stpView:state === "up" ? "one-logical-link" : "no-link",
      reason:!negotiationStarted ? "passive-passive" : !selectedMemberIds.length ? "no-compatible-members" : "formed",
    };
  }

  function distribute(group, flows, strategy = "balanced") {
    const available = group.members.filter((member) => member.selected && member.available);
    const validFlows = Array.isArray(flows) ? flows.slice(0, MAX_FLOWS) : [];
    if (!available.length) {
      return {state:"down", flows:validFlows.map((flow) => ({...flow, memberId:null, delivered:false})), nominalCapacityMbpsPerDirection:0};
    }
    const mapped = validFlows.map((flow, index) => {
      const memberIndex = strategy === "single" || strategy === "collision" ? 0 : index % available.length;
      const member = available[memberIndex];
      return {...flow, memberId:member.id, delivered:true};
    });
    return {state:"up", flows:mapped, nominalCapacityMbpsPerDirection:available.length * LINK_CAPACITY_MBPS};
  }

  function failMember(group, memberId) {
    const result = clone(group);
    result.members = result.members.map((member) => member.id === memberId
      ? {...member, available:false, selected:false}
      : member);
    result.selectedMemberIds = result.members.filter((member) => member.selected && member.available).map((member) => member.id);
    result.state = result.selectedMemberIds.length ? "up" : "down";
    result.nominalCapacityMbpsPerDirection = result.selectedMemberIds.length * LINK_CAPACITY_MBPS;
    result.stpView = result.state === "up" ? "one-logical-link" : "no-link";
    result.reason = result.state === "up" ? "member-failed" : "all-members-failed";
    return result;
  }

  function restore(group) {
    const result = clone(group);
    result.members = result.members.map((member) => ({...member, available:true}));
    result.selectedMemberIds = result.members.filter((member) => member.compatible && result.negotiationStarted).map((member) => member.id);
    result.members = result.members.map((member) => ({...member, selected:result.selectedMemberIds.includes(member.id)}));
    result.state = result.selectedMemberIds.length ? "up" : "down";
    result.nominalCapacityMbpsPerDirection = result.selectedMemberIds.length * LINK_CAPACITY_MBPS;
    result.stpView = result.state === "up" ? "one-logical-link" : "no-link";
    result.reason = !result.negotiationStarted ? "passive-passive" : result.state === "up" ? "formed" : "no-compatible-members";
    return result;
  }

  const api = Object.freeze({LINK_CAPACITY_MBPS, MAX_MEMBERS, MAX_FLOWS, createGroup, distribute, failMember, restore});
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window !== "undefined") window.NetStudyLacpModel = api;
})();
