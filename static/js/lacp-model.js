(() => {
  "use strict";

  const LINK_CAPACITY_MBPS = 1000;
  const clone = (value) => JSON.parse(JSON.stringify(value));

  function createGroup(config = {}) {
    const modes = {a: config.modeA || "active", b: config.modeB || "active"};
    const members = (config.members || [{id:"member-1"},{id:"member-2"}]).slice(0, 2).map((member, index) => ({
      id: String(member.id || `member-${index + 1}`),
      available: member.available !== false,
      local: {...{speed:1000, duplex:"full", key:1}, ...(member.local || {})},
      remote: {...{speed:1000, duplex:"full", key:1}, ...(member.remote || {})},
    }));
    const negotiationStarted = modes.a === "active" || modes.b === "active";
    const evaluated = members.map((member) => {
      const compatible = member.local.speed === member.remote.speed
        && member.local.duplex === member.remote.duplex
        && member.local.key === member.remote.key;
      return {...member, compatible, selected: negotiationStarted && member.available && compatible};
    });
    const selected = evaluated.filter((member) => member.selected);
    return {
      protocol: "LACP",
      modeA: modes.a,
      modeB: modes.b,
      negotiationStarted,
      members: evaluated,
      selectedMemberIds: selected.map((member) => member.id),
      state: selected.length ? "up" : "down",
      nominalCapacityMbpsPerDirection: selected.length * LINK_CAPACITY_MBPS,
      stpView: selected.length ? "one-logical-link" : "no-link",
      reason: !negotiationStarted ? "passive-passive" : !selected.length ? "no-compatible-members" : "formed",
    };
  }

  function distribute(group, flows, strategy = "balanced") {
    const available = group.members.filter((member) => member.selected && member.available);
    const validFlows = Array.isArray(flows) ? flows.slice(0, 16) : [];
    if (!available.length) return {state: group.state, flows: validFlows.map((flow) => ({...flow, memberId:null, delivered:false})), nominalCapacityMbpsPerDirection:0};
    const mapped = validFlows.map((flow, index) => {
      let memberIndex;
      if (strategy === "single" || strategy === "collision") memberIndex = 0;
      else memberIndex = index % available.length;
      const member = available[memberIndex];
      return {...flow, memberId:member.id, delivered:true};
    });
    return {state:"up", flows:mapped, nominalCapacityMbpsPerDirection:available.length * LINK_CAPACITY_MBPS};
  }

  function failMember(group, memberId) {
    const config = clone(group);
    config.members = config.members.map((member) => member.id === memberId ? {...member, available:false} : member);
    const selectedBefore = new Set(config.selectedMemberIds);
    config.members = config.members.map((member) => ({...member, selected:selectedBefore.has(member.id) && member.available}));
    config.selectedMemberIds = config.members.filter((member) => member.selected).map((member) => member.id);
    config.state = config.selectedMemberIds.length ? "up" : "down";
    config.nominalCapacityMbpsPerDirection = config.selectedMemberIds.length * LINK_CAPACITY_MBPS;
    config.stpView = config.state === "up" ? "one-logical-link" : "no-link";
    config.reason = config.state === "up" ? "member-failed" : "all-members-failed";
    return config;
  }

  function restore(group) {
    const config = clone(group);
    config.members = config.members.map((member) => ({...member, available:true}));
    const negotiationStarted = config.modeA === "active" || config.modeB === "active";
    config.negotiationStarted = negotiationStarted;
    config.members = config.members.map((member) => {
      const compatible = member.local.speed === member.remote.speed && member.local.duplex === member.remote.duplex && member.local.key === member.remote.key;
      return {...member, compatible, selected:negotiationStarted && compatible};
    });
    config.selectedMemberIds = config.members.filter((member) => member.selected).map((member) => member.id);
    config.state = config.selectedMemberIds.length ? "up" : "down";
    config.nominalCapacityMbpsPerDirection = config.selectedMemberIds.length * LINK_CAPACITY_MBPS;
    config.stpView = config.state === "up" ? "one-logical-link" : "no-link";
    config.reason = !negotiationStarted ? "passive-passive" : config.state === "up" ? "formed" : "no-compatible-members";
    return config;
  }

  const api = Object.freeze({LINK_CAPACITY_MBPS, createGroup, distribute, failMember, restore});
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window !== "undefined") window.NetStudyLacpModel = api;
})();
