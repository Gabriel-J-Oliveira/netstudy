(function(root,factory){
  const data=typeof module==="object"&&module.exports?require("./living-network-data.js"):root.NetStudyLivingNetworkData;
  const api=factory(data);
  if(typeof module==="object"&&module.exports)module.exports=api;else root.NetStudyLivingNetworkState=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(data){
  "use strict";
  const SCHEMA_VERSION=1,STORAGE_KEY="netstudy:living-network:prototype:v1";
  const values=items=>items.map(item=>item.id);
  const freshMission=()=>({sceneStep:0,practiceIndex:0,responses:[null,null,null],answers:[false,false,false],attempts:[0,0,0],feedback:null,complete:false});
  const freshPractical=()=>({stage:"inspect",selectedDevice:null,prediction:null,ran:false,eventIndex:0});
  function createDefaultState(){return{schemaVersion:SCHEMA_VERSION,screen:"universe",artStyle:"living-world",infrastructure:"switch-network",campaignProgress:6,animationIntensity:1,tutorState:"discovery",mission:freshMission(),practical:freshPractical()};}
  const object=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
  const only=(value,allowed)=>Object.keys(value).every(key=>allowed.includes(key));
  function validResponse(response,index){
    if(response===null)return true;
    if(!object(response))return false;
    if(index===0)return only(response,["values"])&&object(response.values)&&only(response.values,["responder"])&&["pc-a","pc-b","pc-c"].includes(response.values.responder);
    if(index===1)return only(response,["values"])&&object(response.values)&&only(response.values,["entry"])&&["r1","r2","r3"].includes(response.values.entry);
    return only(response,["order"])&&Array.isArray(response.order)&&response.order.length===4&&new Set(response.order).size===4&&response.order.every(id=>["inspect","request","reply","frame"].includes(id));
  }
  function valid(raw){
    if(!object(raw)||raw.schemaVersion!==SCHEMA_VERSION||!only(raw,["schemaVersion","screen","artStyle","infrastructure","campaignProgress","animationIntensity","tutorState","mission","practical"]))return false;
    if(!data.screens.includes(raw.screen)||!data.artStyles.includes(raw.artStyle)||!data.infrastructureStates.includes(raw.infrastructure)||!Number.isInteger(raw.campaignProgress)||raw.campaignProgress<0||raw.campaignProgress>8||!Number.isInteger(raw.animationIntensity)||raw.animationIntensity<0||raw.animationIntensity>2||!Object.hasOwn(data.tutorMessages,raw.tutorState))return false;
    const mission=raw.mission,practical=raw.practical;
    if(!object(mission)||!only(mission,["sceneStep","practiceIndex","responses","answers","attempts","feedback","complete"])||!Number.isInteger(mission.sceneStep)||mission.sceneStep<0||mission.sceneStep>6||!Number.isInteger(mission.practiceIndex)||mission.practiceIndex<0||mission.practiceIndex>3||!Array.isArray(mission.responses)||mission.responses.length!==3||!mission.responses.every(validResponse)||!Array.isArray(mission.answers)||mission.answers.length!==3||!mission.answers.every(answer=>typeof answer==="boolean")||!Array.isArray(mission.attempts)||mission.attempts.length!==3||!mission.attempts.every(value=>Number.isInteger(value)&&value>=0&&value<=100)||!(mission.feedback===null||typeof mission.feedback==="string"&&mission.feedback.length<=600)||typeof mission.complete!=="boolean")return false;
    if(mission.answers.some((answer,index)=>answer&&mission.responses[index]===null)||mission.complete!==mission.answers.every(Boolean))return false;
    if(mission.answers.some((answer,index)=>answer&&index>mission.practiceIndex)||mission.answers.some((answer,index)=>index<mission.practiceIndex&&!answer))return false;
    if(!object(practical)||!only(practical,["stage","selectedDevice","prediction","ran","eventIndex"])||!["inspect","predict","run","interpret","done"].includes(practical.stage)||!(practical.selectedDevice===null||["pc-a","sw1","pc-b"].includes(practical.selectedDevice))||!(practical.prediction===null||["arp-request","ipv4-frame"].includes(practical.prediction))||typeof practical.ran!=="boolean"||!Number.isInteger(practical.eventIndex)||practical.eventIndex<0||practical.eventIndex>64)return false;
    if(practical.ran&&practical.stage!=="interpret"&&practical.stage!=="done")return false;
    if((practical.stage==="interpret"||practical.stage==="done")&&!practical.ran)return false;
    if((practical.stage==="predict"||practical.stage==="interpret"||practical.stage==="done")&&!practical.selectedDevice)return false;
    return true;
  }
  function copy(value){return JSON.parse(JSON.stringify(value));}
  function load(storage){
    try{const raw=storage.getItem(STORAGE_KEY);if(raw===null)return{state:createDefaultState(),ok:true,issue:null};const parsed=JSON.parse(raw);if(!valid(parsed))return{state:createDefaultState(),ok:false,issue:"O estado salvo do Game Design Lab está inválido. Ele foi mantido sem sobrescrita; reinicie pelo painel se quiser criar uma nova demonstração."};return{state:copy(parsed),ok:true,issue:null};}
    catch(_){return{state:createDefaultState(),ok:false,issue:"O armazenamento do protótipo está indisponível ou corrompido. Nenhum dado anterior foi apagado."};}
  }
  function save(storage,state){if(!valid(state))return{ok:false,issue:"Estado demonstrativo inválido; nada foi salvo."};try{storage.setItem(STORAGE_KEY,JSON.stringify(state));return{ok:true,issue:null};}catch(_){return{ok:false,issue:"Não foi possível salvar o protótipo localmente. A tela continua nesta sessão; dados anteriores foram preservados."};}}
  function clamp(value,min,max){return Math.max(min,Math.min(max,value));}
  function reduce(state,action){
    if(!valid(state)||!object(action)||typeof action.type!=="string")throw new TypeError("Ação ou estado do protótipo inválido.");
    let next=copy(state);
    switch(action.type){
      case"SCREEN":if(!data.screens.includes(action.value))throw new TypeError("Tela experimental desconhecida.");next.screen=action.value;break;
      case"ART":if(!data.artStyles.includes(action.value))throw new TypeError("Direção artística desconhecida.");next.artStyle=action.value;break;
      case"INFRA":if(!data.infrastructureStates.includes(action.value))throw new TypeError("Estado de infraestrutura desconhecido.");next.infrastructure=action.value;break;
      case"PROGRESS":if(!Number.isInteger(action.value))throw new TypeError("Progresso demonstrativo inválido.");next.campaignProgress=clamp(action.value,0,8);break;
      case"INTENSITY":if(!Number.isInteger(action.value))throw new TypeError("Intensidade demonstrativa inválida.");next.animationIntensity=clamp(action.value,0,2);break;
      case"TUTOR":if(!Object.hasOwn(data.tutorMessages,action.value))throw new TypeError("Estado do tutor demonstrativo inválido.");next.tutorState=action.value;break;
      case"SCENE_STEP":next.mission.sceneStep=clamp(next.mission.sceneStep+action.delta,0,6);if(next.mission.sceneStep>=6)next.campaignProgress=Math.max(next.campaignProgress,7);break;
      case"PRACTICE_RESPONSE":{const index=action.index;if(!Number.isInteger(index)||index<0||index>2||next.mission.answers[index])throw new TypeError("Atividade demonstrativa não disponível.");next.mission.responses[index]=copy(action.response);break;}
      case"PRACTICE_RESULT":{const index=action.index;if(!Number.isInteger(index)||index<0||index>2||index!==next.mission.practiceIndex||next.mission.answers[index]||typeof action.correct!=="boolean"||typeof action.feedback!=="string"||action.feedback.length>600)throw new TypeError("Resultado da atividade inválido.");next.mission.attempts[index]=clamp(next.mission.attempts[index]+1,0,100);next.mission.feedback=action.feedback;if(action.correct){next.mission.answers[index]=true;if(next.mission.answers.every(Boolean)){next.mission.complete=true;next.mission.practiceIndex=3;next.campaignProgress=Math.max(next.campaignProgress,7);next.tutorState="success";}else next.tutorState="guide";}else next.tutorState="error";break;}
      case"PRACTICE_NEXT":if(next.mission.practiceIndex>2||!next.mission.answers[next.mission.practiceIndex])throw new TypeError("Conclua a atividade atual antes de avançar.");next.mission.practiceIndex++;next.mission.feedback=null;break;
      case"RESET_MISSION":next.mission=freshMission();next.tutorState="discovery";break;
      case"PRACTICAL_STAGE":if(!["inspect","predict","run","interpret","done"].includes(action.value))throw new TypeError("Etapa prática desconhecida.");if(action.value==="run"&&!next.practical.prediction)throw new TypeError("Faça uma previsão antes de executar.");next.practical.stage=action.value;if(action.value==="run"){next.practical.ran=true;next.practical.stage="interpret";}if(action.value==="done")next.campaignProgress=8;break;
      case"PRACTICAL_SELECT":if(action.value!==null&&!["pc-a","sw1","pc-b"].includes(action.value))throw new TypeError("Equipamento demonstrativo desconhecido.");next.practical.selectedDevice=action.value;break;
      case"PRACTICAL_PREDICTION":if(!["arp-request","ipv4-frame"].includes(action.value))throw new TypeError("Previsão demonstrativa inválida.");next.practical.prediction=action.value;next.practical.stage="predict";break;
      case"PRACTICAL_EVENT":if(!Number.isInteger(action.value)||action.value<0||action.value>64||!next.practical.ran)throw new TypeError("Evento prático fora do percurso calculado.");next.practical.eventIndex=action.value;break;
      case"RESET_DEMO":next=createDefaultState();break;
      default:throw new TypeError("Ação do protótipo não suportada.");
    }
    if(!valid(next))throw new TypeError("A transição produziu um estado inválido.");return next;
  }
  return Object.freeze({SCHEMA_VERSION,STORAGE_KEY,createDefaultState,valid,load,save,reduce,freshMission,freshPractical});
});
