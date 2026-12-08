(function(root,factory){
  const model=typeof module==="object"&&module.exports?require("./integrated-lab-model.js"):root.NetStudyLabModel;
  const simulator=typeof module==="object"&&module.exports?require("./integrated-lab-simulator.js"):root.NetStudyLabSimulator;
  const concepts=typeof module==="object"&&module.exports?require("./exercise-list-concept-engine.js"):root.NetStudyExerciseListConceptEngine;
  const api=factory(model,simulator,concepts);
  if(typeof module==="object"&&module.exports)module.exports=api;else root.NetStudyLivingNetworkAdapter=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(model,simulator,concepts){
  "use strict";
  const TASKS=Object.freeze([
    Object.freeze({id:"responder",patternId:"concept.arp.responder",difficulty:"foundations",seed:"living-network-arp-responder-v1"}),
    Object.freeze({id:"lookup",patternId:"concept.arp.table-lookup",difficulty:"foundations",seed:"living-network-arp-lookup-v1"}),
    Object.freeze({id:"sequence",patternId:"concept.arp.sequence",difficulty:"foundations",seed:"living-network-arp-sequence-v1"})
  ]);
  function practiceDefinitions(){return TASKS.map(task=>Object.freeze({...task,definition:concepts.generateVersion(concepts.VERSION,task.patternId,task.seed,task.difficulty)}));}
  function evaluatePractice(id,response){
    const task=TASKS.find(item=>item.id===id);if(!task)throw new TypeError("Prática ARP experimental desconhecida.");
    return concepts.evaluateVersion(concepts.VERSION,task.patternId,task.seed,task.difficulty,response);
  }
  function resultOf(result){if(result.error)throw new TypeError(result.error);if(!result.state)throw new TypeError("A montagem da micromissão ARP não pôde ser criada.");return result.state;}
  function createFirstNetwork(){
    let bench=model.create();
    bench=resultOf(model.position(bench,"pc-a",.13,.52));
    bench=resultOf(model.position(bench,"sw1",.50,.52));
    bench=resultOf(model.position(bench,"pc-b",.87,.52));
    bench=resultOf(model.connect(bench,"pc-a:eth0","sw1:gi0/1"));
    bench=resultOf(model.connect(bench,"pc-b:eth0","sw1:gi0/2"));
    const adapted=model.adapt(bench,"pc-a","pc-b");if(adapted.error)throw new TypeError(adapted.error);
    return Object.freeze({bench,input:adapted.input});
  }
  function simulateFirstNetwork(setup=createFirstNetwork()){
    const result=simulator.simulate(setup.input);
    if(result.status==="interrupted")return Object.freeze({...setup,result,interrupted:true});
    return Object.freeze({...setup,result,interrupted:false});
  }
  function targets(event){return model.eventTargets(event);}
  return Object.freeze({VERSION:"1",TASKS,practiceDefinitions,evaluatePractice,createFirstNetwork,simulateFirstNetwork,targets});
});
