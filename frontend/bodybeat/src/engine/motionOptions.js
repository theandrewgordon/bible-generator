// Local experiments. No saved profile changes or network telemetry.
const query=new URLSearchParams(globalThis.location?.search);
export const baseline=query.get("motion")==="baseline";
export const soloTest=!baseline&&query.get("solo")==="1";
export const euroTest=!baseline&&query.get("filter")==="euro";
export const fixedSize=[640,960,1280].find(n=>n===Number(query.get("poseSize")));
export const labEnabled=query.get("motion")!=="off";
